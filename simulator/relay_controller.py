"""
SmartWheelers — Simulador del Relé 5V (corte de encendido).
Controla el bloqueo/desbloqueo remoto del motor del scooter.
"""

import logging
import time
from dataclasses import dataclass, field
from enum import Enum

logger = logging.getLogger("smartwheelers.relay")


class RelayState(str, Enum):
    OPEN = "open"       # Motor CORTADO — bloqueado
    CLOSED = "closed"   # Motor ACTIVO — desbloqueado


@dataclass
class RelayEvent:
    previous_state: str
    new_state: str
    command_source: str
    timestamp: float = field(default_factory=time.time)

    def to_dict(self) -> dict:
        return {
            "previous_state": self.previous_state,
            "new_state": self.new_state,
            "command_source": self.command_source,
            "timestamp": self.timestamp,
        }


class RelayController:
    """
    Simula un relé 5V conectado al circuito de encendido.
    OPEN  = Motor cortado = BLOQUEADO
    CLOSED = Motor activo = DESBLOQUEADO
    """

    def __init__(self):
        self._state = RelayState.CLOSED
        self._history = []
        self._lock_count = 0
        self._unlock_count = 0
        logger.info(
            "Relay Controller inicializado — estado=%s",
            self._state.value,
        )

    @property
    def state(self) -> RelayState:
        return self._state

    @property
    def is_locked(self) -> bool:
        return self._state == RelayState.OPEN

    @property
    def is_unlocked(self) -> bool:
        return self._state == RelayState.CLOSED

    @property
    def history(self) -> list:
        return [e.to_dict() for e in self._history[-20:]]

    def lock(self, source: str = "remote") -> RelayEvent:
        """Bloquea el scooter — abre el relé, corta el motor."""
        event = RelayEvent(
            previous_state=self._state.value,
            new_state=RelayState.OPEN.value,
            command_source=source,
        )
        if self._state == RelayState.OPEN:
            logger.info("Relé: Ya está bloqueado — comando ignorado")
        else:
            self._state = RelayState.OPEN
            self._lock_count += 1
            logger.warning(
                "Relé ABIERTO — Motor CORTADO (fuente: %s) [bloqueo #%d]",
                source,
                self._lock_count,
            )
        self._history.append(event)
        return event

    def unlock(self, source: str = "remote") -> RelayEvent:
        """Desbloquea el scooter — cierra el relé, permite encendido."""
        event = RelayEvent(
            previous_state=self._state.value,
            new_state=RelayState.CLOSED.value,
            command_source=source,
        )
        if self._state == RelayState.CLOSED:
            logger.info("Relé: Ya está desbloqueado — comando ignorado")
        else:
            self._state = RelayState.CLOSED
            self._unlock_count += 1
            logger.info(
                "Relé CERRADO — Motor ACTIVO (fuente: %s) [desbloqueo #%d]",
                source,
                self._unlock_count,
            )
        self._history.append(event)
        return event

    def get_status(self) -> dict:
        return {
            "state": self._state.value,
            "is_locked": self.is_locked,
            "lock_count": self._lock_count,
            "unlock_count": self._unlock_count,
            "last_event": (
                self._history[-1].to_dict() if self._history else None
            ),
        }