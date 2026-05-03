from enum import Enum


class BotState(str, Enum):

    CREATED = "CREATED"
    STARTING = "STARTING"
    RUNNING = "RUNNING"
    PAUSED = "PAUSED"
    STOPPING = "STOPPING"
    STOPPED = "STOPPED"
    ERROR = "ERROR"


VALID_TRANSITIONS = {

    BotState.CREATED: {BotState.STARTING},

    BotState.STARTING: {
        BotState.RUNNING,
        BotState.ERROR
    },

    BotState.RUNNING: {
        BotState.PAUSED,
        BotState.STOPPING,
        BotState.ERROR
    },

    BotState.PAUSED: {
        BotState.RUNNING,
        BotState.STOPPING
    },

    BotState.STOPPING: {
        BotState.STOPPED
    },

    BotState.STOPPED: set(),

    BotState.ERROR: {
        BotState.STARTING
    }
}


def validate_transition(current: BotState, new: BotState):

    allowed = VALID_TRANSITIONS.get(current, set())

    if new not in allowed:

        raise ValueError(
            f"Invalid bot state transition {current} -> {new}"
        )