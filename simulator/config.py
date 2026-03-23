"""
SmartWheelers — Configuración centralizada del simulador.
Carga variables de entorno desde .env y expone constantes globales.
"""
import os
from pathlib import Path
from dotenv import load_dotenv

_ENV_PATH = Path(__file__).resolve().parent / ".env"
load_dotenv(_ENV_PATH)

# ── Firebase ──────────────────────────────────────────────
FIREBASE_CREDENTIALS_PATH: str = os.getenv(
    "FIREBASE_CREDENTIALS_PATH", "service-account.json"
)
FIRESTORE_COLLECTION_DEVICES: str = os.getenv(
    "FIRESTORE_COLLECTION_DEVICES", "devices"
)
FIRESTORE_COLLECTION_COMMANDS: str = os.getenv(
    "FIRESTORE_COLLECTION_COMMANDS", "commands"
)
FIRESTORE_COLLECTION_ALERTS: str = os.getenv(
    "FIRESTORE_COLLECTION_ALERTS", "alerts"
)

# ── Dispositivo simulado ──────────────────────────────────
DEVICE_ID: str = os.getenv("DEVICE_ID", "scooter_001")
OWNER_UID: str = os.getenv("OWNER_UID", "demo_user_001")

# ── Simulación GPS ────────────────────────────────────────
GPS_START_LAT: float = float(os.getenv("GPS_START_LAT", "4.8133"))
GPS_START_LNG: float = float(os.getenv("GPS_START_LNG", "-75.6961"))
GPS_SPEED_KMH: float = float(os.getenv("GPS_SPEED_KMH", "15.0"))
GPS_UPDATE_INTERVAL_S: int = int(os.getenv("GPS_UPDATE_INTERVAL_S", "30"))

# ── Geovalla ──────────────────────────────────────────────
GEOFENCE_CENTER_LAT: float = float(os.getenv("GEOFENCE_CENTER_LAT", "4.8133"))
GEOFENCE_CENTER_LNG: float = float(os.getenv("GEOFENCE_CENTER_LNG", "-75.6961"))
GEOFENCE_RADIUS_M: float = float(os.getenv("GEOFENCE_RADIUS_M", "500.0"))

# ── Batería simulada ─────────────────────────────────────
BATTERY_INITIAL_PERCENT: float = float(os.getenv("BATTERY_INITIAL_PERCENT", "95.0"))
BATTERY_DRAIN_PER_CYCLE: float = float(os.getenv("BATTERY_DRAIN_PER_CYCLE", "0.05"))

# ── Conectividad ─────────────────────────────────────────
WIFI_AVAILABLE: bool = os.getenv("WIFI_AVAILABLE", "true").lower() == "true"
GSM_SIGNAL_STRENGTH: int = int(os.getenv("GSM_SIGNAL_STRENGTH", "75"))

# ── Logging ───────────────────────────────────────────────
LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")
LOG_FILE: str = os.getenv("LOG_FILE", "simulator.log")