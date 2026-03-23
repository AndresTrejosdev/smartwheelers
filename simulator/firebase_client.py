"""
SmartWheelers — Cliente Firebase Firestore.
Maneja conexión bidireccional con Firestore:
- ENVÍO: datos del dispositivo (GPS, batería, estado)
- ESCUCHA: comandos remotos (bloqueo, geovalla)
"""

import logging
import time
from typing import Callable

import firebase_admin
from firebase_admin import credentials, firestore

from config import (
    FIREBASE_CREDENTIALS_PATH,
    FIRESTORE_COLLECTION_DEVICES,
    FIRESTORE_COLLECTION_COMMANDS,
    FIRESTORE_COLLECTION_ALERTS,
    DEVICE_ID,
    OWNER_UID,
)

logger = logging.getLogger("smartwheelers.firebase")


class FirebaseClient:
    """Cliente Firestore para el simulador SmartWheelers."""

    def __init__(self):
        self._db = None
        self._command_listener = None
        self._is_connected = False

    def connect(self) -> bool:
        try:
            if not firebase_admin._apps:
                cred = credentials.Certificate(FIREBASE_CREDENTIALS_PATH)
                firebase_admin.initialize_app(cred)
                logger.info("Firebase Admin SDK inicializado")
            else:
                logger.info("Firebase Admin SDK ya inicializado")

            self._db = firestore.client()
            self._is_connected = True
            self._ensure_device_document()
            logger.info("Conectado a Firestore — device_id=%s", DEVICE_ID)
            return True

        except FileNotFoundError:
            logger.error(
                "Credenciales no encontradas: %s\n"
                "Descarga service-account.json desde Firebase Console:\n"
                "Project Settings → Service Accounts → Generate New Private Key",
                FIREBASE_CREDENTIALS_PATH,
            )
            return False
        except Exception as e:
            logger.error("Error conectando a Firebase: %s", e)
            return False

    def disconnect(self):
        if self._command_listener:
            self._command_listener.unsubscribe()
            logger.info("Listener de comandos desuscrito")
        self._is_connected = False
        logger.info("Desconectado de Firestore")

    @property
    def is_connected(self) -> bool:
        return self._is_connected

    def send_device_status(self, data: dict) -> bool:
        if not self._is_connected:
            logger.warning("No conectado — datos no enviados")
            return False

        try:
            doc_ref = (
                self._db
                .collection(FIRESTORE_COLLECTION_DEVICES)
                .document(DEVICE_ID)
            )
            payload = {
                **data,
                "device_id": DEVICE_ID,
                "owner_uid": OWNER_UID,
                "updated_at": firestore.SERVER_TIMESTAMP,
            }
            doc_ref.set(payload, merge=True)

            # Agregar al historial
            doc_ref.collection("history").document().set({
                **data,
                "recorded_at": firestore.SERVER_TIMESTAMP,
            })

            logger.info(
                "Datos enviados — lat=%.6f lng=%.6f",
                data.get("gps", {}).get("latitude", 0),
                data.get("gps", {}).get("longitude", 0),
            )
            return True

        except Exception as e:
            logger.error("Error enviando datos: %s", e)
            return False

    def send_alert(self, alert_type: str, details: dict) -> bool:
        if not self._is_connected:
            return False

        try:
            self._db.collection(FIRESTORE_COLLECTION_ALERTS).add({
                "device_id": DEVICE_ID,
                "owner_uid": OWNER_UID,
                "alert_type": alert_type,
                "details": details,
                "acknowledged": False,
                "created_at": firestore.SERVER_TIMESTAMP,
            })
            logger.warning(
                "Alerta enviada — tipo=%s", alert_type
            )
            return True

        except Exception as e:
            logger.error("Error enviando alerta: %s", e)
            return False

    def listen_for_commands(self, callback: Callable[[dict], None]):
        if not self._is_connected:
            logger.error("No conectado — no se puede escuchar comandos")
            return

        doc_ref = (
            self._db
            .collection(FIRESTORE_COLLECTION_COMMANDS)
            .document(DEVICE_ID)
        )

        def _on_snapshot(doc_snapshot, changes, read_time):
            for doc in doc_snapshot:
                if doc.exists:
                    try:
                        callback(doc.to_dict())
                    except Exception as e:
                        logger.error("Error procesando comando: %s", e)

        self._command_listener = doc_ref.on_snapshot(_on_snapshot)
        logger.info("Escuchando comandos para device_id=%s", DEVICE_ID)

    def acknowledge_command(self, command_type: str):
        if not self._is_connected:
            return
        try:
            self._db.collection(FIRESTORE_COLLECTION_COMMANDS)\
                .document(DEVICE_ID)\
                .update({
                    f"{command_type}_ack": True,
                    f"{command_type}_ack_at": firestore.SERVER_TIMESTAMP,
                })
            logger.info("Comando '%s' confirmado", command_type)
        except Exception as e:
            logger.error("Error confirmando comando: %s", e)

    def get_geofence_config(self) -> dict:
        if not self._is_connected:
            return None
        try:
            doc = (
                self._db
                .collection(FIRESTORE_COLLECTION_DEVICES)
                .document(DEVICE_ID)
                .get()
            )
            if doc.exists:
                return doc.to_dict().get("geofence", None)
            return None
        except Exception as e:
            logger.error("Error leyendo geovalla: %s", e)
            return None

    def _ensure_device_document(self):
        doc_ref = (
            self._db
            .collection(FIRESTORE_COLLECTION_DEVICES)
            .document(DEVICE_ID)
        )
        if not doc_ref.get().exists:
            doc_ref.set({
                "device_id": DEVICE_ID,
                "owner_uid": OWNER_UID,
                "status": "online",
                "is_locked": False,
                "battery_percent": 100.0,
                "created_at": firestore.SERVER_TIMESTAMP,
                "updated_at": firestore.SERVER_TIMESTAMP,
            })
            logger.info("Documento del dispositivo creado")

        cmd_ref = (
            self._db
            .collection(FIRESTORE_COLLECTION_COMMANDS)
            .document(DEVICE_ID)
        )
        if not cmd_ref.get().exists:
            cmd_ref.set({
                "lock": False,
                "unlock": False,
                "geofence_update": False,
                "updated_at": firestore.SERVER_TIMESTAMP,
            })
            logger.info("Documento de comandos creado")