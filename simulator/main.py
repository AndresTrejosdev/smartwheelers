#!/usr/bin/env python3
"""
SmartWheelers — Simulador principal del ESP32.

Uso:
    python main.py                  # Modo normal (con Firebase)
    python main.py --no-firebase    # Modo local (solo logs)
    python main.py --tamper-test    # Simula movimiento no autorizado
"""

import argparse
import logging
import math
import signal
import sys
import time

from config import (
    DEVICE_ID,
    GPS_START_LAT,
    GPS_START_LNG,
    GPS_SPEED_KMH,
    GPS_UPDATE_INTERVAL_S,
    GEOFENCE_CENTER_LAT,
    GEOFENCE_CENTER_LNG,
    GEOFENCE_RADIUS_M,
    BATTERY_INITIAL_PERCENT,
    BATTERY_DRAIN_PER_CYCLE,
    WIFI_AVAILABLE,
    GSM_SIGNAL_STRENGTH,
    LOG_LEVEL,
    LOG_FILE,
)
from gps_simulator import GPSSimulator
from motion_sensor import MotionSensor
from gsm_module import GSMModule, ConnectionMode
from relay_controller import RelayController
from firebase_client import FirebaseClient


def setup_logging(level: str = "INFO", log_file: str = "simulator.log"):
    log_format = "%(asctime)s | %(levelname)-8s | %(name)-25s | %(message)s"
    logging.basicConfig(
        level=getattr(logging, level.upper(), logging.INFO),
        format=log_format,
        datefmt="%Y-%m-%d %H:%M:%S",
        handlers=[
            logging.StreamHandler(sys.stdout),
            logging.FileHandler(log_file, encoding="utf-8"),
        ],
    )


logger = logging.getLogger("smartwheelers.main")


class SmartWheelersSimulator:
    """Simulador completo del dispositivo SmartWheelers ESP32."""

    def __init__(self, use_firebase: bool = True, tamper_test: bool = False):
        self.use_firebase = use_firebase
        self.tamper_test = tamper_test
        self._running = False
        self._cycle_count = 0
        self._battery_percent = BATTERY_INITIAL_PERCENT
        self._is_locked = False
        self._geofence = {
            "center_lat": GEOFENCE_CENTER_LAT,
            "center_lng": GEOFENCE_CENTER_LNG,
            "radius_m": GEOFENCE_RADIUS_M,
            "enabled": True,
        }

        self.gps = GPSSimulator(
            start_lat=GPS_START_LAT,
            start_lng=GPS_START_LNG,
            base_speed_kmh=GPS_SPEED_KMH,
        )
        self.motion = MotionSensor()
        self.gsm = GSMModule(
            wifi_available=WIFI_AVAILABLE,
            gsm_signal_strength=GSM_SIGNAL_STRENGTH,
        )
        self.relay = RelayController()
        self.firebase = FirebaseClient() if use_firebase else None

        if tamper_test:
            self.motion.simulate_tamper(True)

        logger.info("=" * 55)
        logger.info("  SmartWheelers Simulator v1.0")
        logger.info("  Device ID    : %s", DEVICE_ID)
        logger.info("  Firebase     : %s", "Habilitado" if use_firebase else "Deshabilitado")
        logger.info("  Tamper test  : %s", "Activo" if tamper_test else "Inactivo")
        logger.info("  Intervalo    : %d segundos", GPS_UPDATE_INTERVAL_S)
        logger.info("=" * 55)

    def start(self):
        self._running = True

        if self.firebase:
            if not self.firebase.connect():
                logger.error(
                    "No se pudo conectar a Firebase.\n"
                    "Ejecuta con --no-firebase para modo local."
                )
                return
            self.firebase.listen_for_commands(self._handle_command)
            self._load_geofence_from_firebase()

        signal.signal(signal.SIGINT, self._shutdown)
        signal.signal(signal.SIGTERM, self._shutdown)

        logger.info("Simulador iniciado — presiona Ctrl+C para detener")

        try:
            while self._running:
                self._run_cycle()
                time.sleep(GPS_UPDATE_INTERVAL_S)
        except KeyboardInterrupt:
            pass
        finally:
            self._cleanup()

    def _run_cycle(self):
        self._cycle_count += 1
        logger.info("── Ciclo #%d ──────────────────────────────", self._cycle_count)

        gps_reading = self.gps.tick()
        is_moving = not self.gps.is_stopped
        mpu_reading, tamper_detected = self.motion.tick(is_moving=is_moving)
        conn_status = self.gsm.tick()
        self._update_battery()

        geofence_breach = self._check_geofence(
            gps_reading.latitude, gps_reading.longitude
        )

        if tamper_detected:
            self._handle_tamper_alert(gps_reading, mpu_reading)
        if geofence_breach:
            self._handle_geofence_alert(gps_reading)
        if self._battery_percent < 10.0:
            self._handle_low_battery_alert()

        payload = self._build_payload(
            gps_reading, mpu_reading, conn_status,
            tamper_detected, geofence_breach,
        )

        if self.firebase and self.gsm.is_connected:
            for item in self.gsm.flush_offline_buffer():
                self.firebase.send_device_status(item)
            success = self.firebase.send_device_status(payload)
            if success:
                self.gsm.record_data_transfer(sent=len(str(payload)))
        elif self.firebase and not self.gsm.is_connected:
            self.gsm.buffer_offline_data(payload)
        else:
            self._print_local_summary(payload)

    def _handle_command(self, command_data: dict):
        if command_data.get("lock") is True and not self._is_locked:
            self._is_locked = True
            self.relay.lock(source="remote")
            self.motion.set_locked(True)
            self.gps.force_stop()
            if self.firebase:
                self.firebase.acknowledge_command("lock")
            logger.warning("Scooter BLOQUEADO por comando remoto")

        if command_data.get("unlock") is True and self._is_locked:
            self._is_locked = False
            self.relay.unlock(source="remote")
            self.motion.set_locked(False)
            self.gps.force_resume()
            if self.firebase:
                self.firebase.acknowledge_command("unlock")
            logger.info("Scooter DESBLOQUEADO por comando remoto")

        if command_data.get("geofence_update") is True:
            self._load_geofence_from_firebase()
            if self.firebase:
                self.firebase.acknowledge_command("geofence_update")

        if "tamper_test" in command_data:
            self.motion.simulate_tamper(command_data["tamper_test"])

    def _check_geofence(self, lat: float, lng: float) -> bool:
        if not self._geofence.get("enabled"):
            return False
        distance = self._haversine_distance(
            lat, lng,
            self._geofence["center_lat"],
            self._geofence["center_lng"],
        )
        if distance > self._geofence["radius_m"]:
            logger.warning(
                "FUERA de geovalla — distancia=%.0fm radio=%.0fm",
                distance, self._geofence["radius_m"],
            )
            return True
        return False

    def _load_geofence_from_firebase(self):
        if not self.firebase:
            return
        config = self.firebase.get_geofence_config()
        if config:
            self._geofence.update(config)
            logger.info("Geovalla actualizada desde Firebase")

    @staticmethod
    def _haversine_distance(lat1, lon1, lat2, lon2) -> float:
        R = 6_371_000
        phi1, phi2 = math.radians(lat1), math.radians(lat2)
        dphi = math.radians(lat2 - lat1)
        dlambda = math.radians(lon2 - lon1)
        a = (
            math.sin(dphi / 2) ** 2
            + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
        )
        return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))

    def _handle_tamper_alert(self, gps_reading, mpu_reading):
        if not self._is_locked:
            self._is_locked = True
            self.relay.lock(source="auto_tamper")
            self.gps.force_stop()
        if self.firebase:
            self.firebase.send_alert("tamper", {
                "message": "Movimiento no autorizado detectado",
                "gps": gps_reading.to_dict(),
                "motion": mpu_reading.to_dict(),
            })

    def _handle_geofence_alert(self, gps_reading):
        if self.firebase:
            self.firebase.send_alert("geofence_exit", {
                "message": "Scooter fuera de la zona segura",
                "gps": gps_reading.to_dict(),
                "geofence": self._geofence,
            })

    def _handle_low_battery_alert(self):
        if self.firebase and self._cycle_count % 10 == 0:
            self.firebase.send_alert("low_battery", {
                "message": f"Batería baja: {self._battery_percent:.1f}%",
                "battery_percent": self._battery_percent,
            })

    def _update_battery(self):
        drain = BATTERY_DRAIN_PER_CYCLE
        if self.gsm.current_mode == ConnectionMode.GSM:
            drain *= 2.0
        if not self.gps.is_stopped:
            drain *= 1.5
        self._battery_percent = max(0.0, self._battery_percent - drain)
        if self._cycle_count % 20 == 0:
            logger.info("Batería: %.1f%%", self._battery_percent)

    def _build_payload(self, gps, mpu, conn, tamper, geofence_breach) -> dict:
        return {
            "gps": gps.to_dict(),
            "motion": mpu.to_dict(),
            "connectivity": conn.to_dict(),
            "relay": self.relay.get_status(),
            "battery_percent": round(self._battery_percent, 2),
            "is_locked": self._is_locked,
            "alerts": {
                "tamper_detected": tamper,
                "geofence_breach": geofence_breach,
                "low_battery": self._battery_percent < 10.0,
            },
            "geofence": self._geofence,
            "status": "online",
            "cycle": self._cycle_count,
        }

    def _print_local_summary(self, payload: dict):
        gps = payload["gps"]
        print(
            f"\n{'─' * 50}\n"
            f"  Ciclo #{payload['cycle']}\n"
            f"  GPS : ({gps['latitude']:.6f}, {gps['longitude']:.6f})"
            f" @ {gps['speed_kmh']:.1f} km/h\n"
            f"  Bat : {payload['battery_percent']:.1f}%\n"
            f"  Lock: {payload['is_locked']}\n"
            f"  Red : {payload['connectivity']['mode']}\n"
            f"  Alertas: tamper={payload['alerts']['tamper_detected']}"
            f" geofence={payload['alerts']['geofence_breach']}\n"
            f"{'─' * 50}"
        )

    def _shutdown(self, signum=None, frame=None):
        logger.info("Apagando simulador...")
        self._running = False

    def _cleanup(self):
        if self.firebase:
            self.firebase.disconnect()
        logger.info(
            "Simulador finalizado — %d ciclos ejecutados",
            self._cycle_count,
        )


def main():
    parser = argparse.ArgumentParser(
        description="SmartWheelers — Simulador ESP32",
    )
    parser.add_argument(
        "--no-firebase",
        action="store_true",
        help="Ejecutar sin Firebase (modo local)",
    )
    parser.add_argument(
        "--tamper-test",
        action="store_true",
        help="Activar simulación de movimiento no autorizado",
    )
    parser.add_argument(
        "--log-level",
        default=LOG_LEVEL,
        choices=["DEBUG", "INFO", "WARNING", "ERROR"],
    )

    args = parser.parse_args()
    setup_logging(args.log_level, LOG_FILE)

    simulator = SmartWheelersSimulator(
        use_firebase=not args.no_firebase,
        tamper_test=args.tamper_test,
    )
    simulator.start()


if __name__ == "__main__":
    main()