"""
SmartWheelers — Simulador del sensor MPU-6050.
Detecta movimiento no autorizado cuando el scooter está bloqueado.
"""

import math
import random
import logging
import time
from dataclasses import dataclass, field
from enum import Enum

logger = logging.getLogger("smartwheelers.motion")


class ScooterState(str, Enum):
    PARKED = "parked"
    RIDING = "riding"
    TAMPERED = "tampered"


@dataclass
class MPUReading:
    accel_x: float
    accel_y: float
    accel_z: float
    gyro_x: float
    gyro_y: float
    gyro_z: float
    temperature: float
    magnitude: float
    timestamp: float = field(default_factory=time.time)

    def to_dict(self) -> dict:
        return {
            "accel_x": round(self.accel_x, 4),
            "accel_y": round(self.accel_y, 4),
            "accel_z": round(self.accel_z, 4),
            "gyro_x": round(self.gyro_x, 4),
            "gyro_y": round(self.gyro_y, 4),
            "gyro_z": round(self.gyro_z, 4),
            "temperature": round(self.temperature, 1),
            "magnitude": round(self.magnitude, 4),
            "timestamp": self.timestamp,
        }


class MotionSensor:
    """Simula un MPU-6050 montado en el scooter."""

    TAMPER_THRESHOLD = 2.5
    TAMPER_GYRO_THRESHOLD = 50.0
    CONSECUTIVE_HITS = 2

    def __init__(self):
        self._is_locked = False
        self._tamper_counter = 0
        self._state = ScooterState.PARKED
        self._ambient_temp = random.uniform(18.0, 26.0)
        self._tick_count = 0
        self._tamper_simulation_active = False
        logger.info("Motion Sensor (MPU-6050) inicializado")

    @property
    def is_locked(self) -> bool:
        return self._is_locked

    @property
    def state(self) -> ScooterState:
        return self._state

    def set_locked(self, locked: bool):
        self._is_locked = locked
        self._tamper_counter = 0
        if locked:
            self._state = ScooterState.PARKED
            logger.info("MPU-6050: Scooter BLOQUEADO")
        else:
            self._state = ScooterState.RIDING
            logger.info("MPU-6050: Scooter DESBLOQUEADO")

    def simulate_tamper(self, active: bool = True):
        self._tamper_simulation_active = active
        logger.warning(
            "MPU-6050: Simulación de manipulación %s",
            "ACTIVADA" if active else "DESACTIVADA",
        )

    def tick(self, is_moving: bool = False):
        self._tick_count += 1
        tamper_detected = False

        if self._tamper_simulation_active and self._is_locked:
            reading = self._generate_tamper_reading()
        elif self._is_locked:
            if random.random() < 0.05:
                reading = self._generate_tamper_reading()
            else:
                reading = self._generate_parked_reading()
        elif is_moving:
            reading = self._generate_riding_reading()
        else:
            reading = self._generate_parked_reading()

        if self._is_locked:
            lateral_accel = math.sqrt(
                reading.accel_x**2 + reading.accel_y**2
            )
            gyro_total = math.sqrt(
                reading.gyro_x**2 + reading.gyro_y**2 + reading.gyro_z**2
            )

            if (lateral_accel > self.TAMPER_THRESHOLD
                    or gyro_total > self.TAMPER_GYRO_THRESHOLD):
                self._tamper_counter += 1
                logger.warning(
                    "MPU-6050: Vibración sospechosa #%d",
                    self._tamper_counter,
                )
            else:
                self._tamper_counter = max(0, self._tamper_counter - 1)

            if self._tamper_counter >= self.CONSECUTIVE_HITS:
                tamper_detected = True
                self._state = ScooterState.TAMPERED
                logger.critical("ALERTA: Movimiento no autorizado detectado")

        return reading, tamper_detected

    def _generate_parked_reading(self) -> MPUReading:
        return MPUReading(
            accel_x=random.gauss(0, 0.05),
            accel_y=random.gauss(0, 0.05),
            accel_z=random.gauss(9.81, 0.08),
            gyro_x=random.gauss(0, 0.5),
            gyro_y=random.gauss(0, 0.5),
            gyro_z=random.gauss(0, 0.5),
            temperature=self._ambient_temp + random.gauss(0, 0.3),
            magnitude=random.gauss(9.81, 0.1),
        )

    def _generate_riding_reading(self) -> MPUReading:
        return MPUReading(
            accel_x=random.gauss(0, 0.8),
            accel_y=random.gauss(0.3, 0.5),
            accel_z=random.gauss(9.81, 0.4),
            gyro_x=random.gauss(0, 8.0),
            gyro_y=random.gauss(0, 5.0),
            gyro_z=random.gauss(0, 12.0),
            temperature=self._ambient_temp + random.gauss(2, 0.5),
            magnitude=random.gauss(9.85, 0.5),
        )

    def _generate_tamper_reading(self) -> MPUReading:
        return MPUReading(
            accel_x=random.gauss(0, 4.0),
            accel_y=random.gauss(0, 4.0),
            accel_z=random.gauss(9.81, 2.5),
            gyro_x=random.gauss(0, 80.0),
            gyro_y=random.gauss(0, 60.0),
            gyro_z=random.gauss(0, 90.0),
            temperature=self._ambient_temp + random.gauss(3, 1),
            magnitude=random.gauss(11.0, 3.0),
        )