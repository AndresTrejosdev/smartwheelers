"""
SmartWheelers — Simulador de GPS NEO-6M.
Genera coordenadas GPS realistas simulando movimiento
de un scooter eléctrico por Pereira, Colombia.
"""

import math
import random
import logging
import time
from dataclasses import dataclass, field
from typing import List, Tuple

logger = logging.getLogger("smartwheelers.gps")


@dataclass
class GPSReading:
    """Lectura individual del módulo GPS."""
    latitude: float
    longitude: float
    altitude: float
    speed_kmh: float
    heading: float
    satellites: int
    hdop: float
    fix_quality: int
    timestamp: float = field(default_factory=time.time)

    def to_dict(self) -> dict:
        return {
            "latitude": round(self.latitude, 7),
            "longitude": round(self.longitude, 7),
            "altitude": round(self.altitude, 1),
            "speed_kmh": round(self.speed_kmh, 2),
            "heading": round(self.heading, 1),
            "satellites": self.satellites,
            "hdop": round(self.hdop, 2),
            "fix_quality": self.fix_quality,
            "timestamp": self.timestamp,
        }


class GPSSimulator:
    """Simula un módulo GPS NEO-6M montado en un scooter eléctrico."""

    # Waypoints: ruta por Pereira, Eje Cafetero
    DEFAULT_WAYPOINTS: List[Tuple[float, float]] = [
        (4.8133, -75.6961),   # Centro Pereira
        (4.8150, -75.6940),   # Norte
        (4.8165, -75.6925),   # Giro
        (4.8155, -75.6950),   # Oeste
        (4.8140, -75.6970),   # Sur
        (4.8125, -75.6965),   # Suroeste
        (4.8133, -75.6961),   # Regreso al inicio
    ]

    def __init__(
        self,
        start_lat: float = 4.8133,
        start_lng: float = -75.6961,
        base_speed_kmh: float = 15.0,
        waypoints: List[Tuple[float, float]] = None,
    ):
        self.waypoints = waypoints or self.DEFAULT_WAYPOINTS
        self.current_waypoint_idx = 0
        self.latitude = start_lat
        self.longitude = start_lng
        self.altitude = 1411.0  # Pereira ~1411 m.s.n.m.
        self.base_speed_kmh = base_speed_kmh
        self.current_speed = 0.0
        self.heading = 0.0
        self.is_stopped = False
        self._stop_counter = 0
        self._total_ticks = 0
        logger.info(
            "GPS Simulator inicializado — lat=%.6f lng=%.6f speed=%.1f km/h",
            self.latitude, self.longitude, self.base_speed_kmh,
        )

    def tick(self) -> GPSReading:
        """Avanza un ciclo y devuelve la lectura GPS actual."""
        self._total_ticks += 1

        if self.is_stopped:
            self._stop_counter -= 1
            if self._stop_counter <= 0:
                self.is_stopped = False
        elif random.random() < 0.08:
            self.is_stopped = True
            self._stop_counter = random.randint(1, 4)

        if not self.is_stopped:
            self._move_towards_waypoint()
        else:
            self.current_speed = random.uniform(0, 0.5)

        reading = GPSReading(
            latitude=self.latitude + random.gauss(0, 0.000005),
            longitude=self.longitude + random.gauss(0, 0.000005),
            altitude=self.altitude + random.gauss(0, 0.3),
            speed_kmh=self.current_speed,
            heading=self.heading,
            satellites=random.randint(6, 12),
            hdop=round(random.uniform(0.8, 2.5), 2),
            fix_quality=1,
        )

        logger.info(
            "GPS tick #%d — lat=%.6f lng=%.6f speed=%.1f km/h",
            self._total_ticks,
            reading.latitude,
            reading.longitude,
            reading.speed_kmh,
        )
        return reading

    def get_position(self) -> Tuple[float, float]:
        return (self.latitude, self.longitude)

    def force_stop(self):
        self.is_stopped = True
        self._stop_counter = 999_999
        self.current_speed = 0.0
        logger.warning("GPS: Scooter forzado a detenerse")

    def force_resume(self):
        self.is_stopped = False
        self._stop_counter = 0
        logger.info("GPS: Scooter desbloqueado")

    def _move_towards_waypoint(self):
        target_lat, target_lng = self.waypoints[self.current_waypoint_idx]
        dlat = target_lat - self.latitude
        dlng = target_lng - self.longitude
        distance = math.sqrt(dlat ** 2 + dlng ** 2)

        if distance < 0.0002:
            self.current_waypoint_idx = (
                (self.current_waypoint_idx + 1) % len(self.waypoints)
            )
            return

        self.heading = math.degrees(math.atan2(dlng, dlat)) % 360
        speed_factor = random.uniform(0.7, 1.3)
        self.current_speed = self.base_speed_kmh * speed_factor
        self.current_speed = max(3.0, min(self.current_speed, 25.0))

        meters_per_tick = (self.current_speed * 1000 / 3600) * 30
        move_fraction = min(
            meters_per_tick / (distance * 111320), 0.5
        )

        self.latitude += dlat * move_fraction
        self.longitude += dlng * move_fraction
        self.altitude += random.gauss(0, 0.2)