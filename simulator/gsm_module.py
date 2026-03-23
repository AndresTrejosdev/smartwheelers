"""
SmartWheelers — Simulador del módulo GSM SIM800L.
Simula conmutación entre WiFi (primario) y GSM/GPRS (fallback).
"""

import random
import logging
import time
from dataclasses import dataclass, field
from enum import Enum

logger = logging.getLogger("smartwheelers.gsm")


class ConnectionMode(str, Enum):
    WIFI = "wifi"
    GSM = "gsm"
    OFFLINE = "offline"


@dataclass
class ConnectionStatus:
    mode: ConnectionMode
    wifi_rssi: int
    gsm_signal: int
    gsm_registered: bool
    operator: str
    ip_address: str
    latency_ms: int
    data_sent_bytes: int
    data_received_bytes: int
    timestamp: float = field(default_factory=time.time)

    def to_dict(self) -> dict:
        return {
            "mode": self.mode.value,
            "wifi_rssi": self.wifi_rssi,
            "gsm_signal": self.gsm_signal,
            "gsm_registered": self.gsm_registered,
            "operator": self.operator,
            "ip_address": self.ip_address,
            "latency_ms": self.latency_ms,
            "data_sent_bytes": self.data_sent_bytes,
            "data_received_bytes": self.data_received_bytes,
            "timestamp": self.timestamp,
        }


class GSMModule:
    """Simula conectividad dual WiFi + GSM del SIM800L."""

    OPERATORS = ["Claro CO", "Movistar CO", "Tigo CO"]

    def __init__(
        self,
        wifi_available: bool = True,
        gsm_signal_strength: int = 75,
    ):
        self._wifi_base_available = wifi_available
        self._wifi_available = wifi_available
        self._gsm_signal_base = gsm_signal_strength
        self._current_mode = (
            ConnectionMode.WIFI if wifi_available else ConnectionMode.GSM
        )
        self._operator = random.choice(self.OPERATORS)
        self._total_sent = 0
        self._total_received = 0
        self._offline_buffer = []
        self._tick_count = 0
        logger.info(
            "GSM Module (SIM800L) inicializado — modo=%s operator=%s",
            self._current_mode.value,
            self._operator,
        )

    @property
    def current_mode(self) -> ConnectionMode:
        return self._current_mode

    @property
    def is_connected(self) -> bool:
        return self._current_mode != ConnectionMode.OFFLINE

    @property
    def offline_buffer_size(self) -> int:
        return len(self._offline_buffer)

    def tick(self) -> ConnectionStatus:
        self._tick_count += 1
        self._update_connectivity()

        wifi_rssi = None
        gsm_signal = None
        ip_addr = None

        if self._current_mode == ConnectionMode.WIFI:
            wifi_rssi = random.randint(-65, -30)
            latency = random.randint(5, 50)
            ip_addr = "192.168.1." + str(random.randint(100, 200))
        elif self._current_mode == ConnectionMode.GSM:
            gsm_signal = self._get_gsm_csq()
            latency = random.randint(150, 800)
            ip_addr = (
                "10.0."
                + str(random.randint(0, 255))
                + "."
                + str(random.randint(1, 254))
            )
        else:
            latency = 0

        status = ConnectionStatus(
            mode=self._current_mode,
            wifi_rssi=wifi_rssi,
            gsm_signal=gsm_signal,
            gsm_registered=self._current_mode != ConnectionMode.OFFLINE,
            operator=(
                self._operator
                if self._current_mode == ConnectionMode.GSM
                else None
            ),
            ip_address=ip_addr,
            latency_ms=latency,
            data_sent_bytes=self._total_sent,
            data_received_bytes=self._total_received,
        )

        logger.info(
            "GSM tick #%d — modo=%s latencia=%dms",
            self._tick_count,
            self._current_mode.value,
            latency,
        )
        return status

    def record_data_transfer(self, sent: int = 0, received: int = 0):
        self._total_sent += sent
        self._total_received += received

    def buffer_offline_data(self, data: dict):
        self._offline_buffer.append({**data, "buffered_at": time.time()})
        logger.warning(
            "Sin conexión — buffer: %d registros",
            len(self._offline_buffer),
        )

    def flush_offline_buffer(self) -> list:
        if self._offline_buffer:
            data = list(self._offline_buffer)
            self._offline_buffer.clear()
            logger.info("Buffer offline vaciado: %d registros", len(data))
            return data
        return []

    def force_wifi(self, available: bool):
        self._wifi_available = available
        self._wifi_base_available = available

    def _update_connectivity(self):
        if self._wifi_base_available:
            self._wifi_available = random.random() < 0.85
        else:
            self._wifi_available = False

        gsm_available = random.random() < 0.95
        old_mode = self._current_mode

        if self._wifi_available:
            self._current_mode = ConnectionMode.WIFI
        elif gsm_available:
            self._current_mode = ConnectionMode.GSM
        else:
            self._current_mode = ConnectionMode.OFFLINE

        if old_mode != self._current_mode:
            logger.warning(
                "Cambio de conexión: %s → %s",
                old_mode.value,
                self._current_mode.value,
            )

    def _get_gsm_csq(self) -> int:
        base = int(self._gsm_signal_base * 31 / 100)
        return max(0, min(31, base + random.randint(-3, 3)))