from enum import Enum


class OrderState(str, Enum):
    NEW = "NEW"
    PARTIALLY_FILLED = "PARTIALLY_FILLED"
    FILLED = "FILLED"
    CANCELED = "CANCELED"
    REJECTED = "REJECTED"
    EXPIRED = "EXPIRED"


class OrderStateMachine:

    VALID_TRANSITIONS = {
        OrderState.NEW: [
            OrderState.PARTIALLY_FILLED,
            OrderState.FILLED,
            OrderState.CANCELED,
            OrderState.REJECTED,
            OrderState.EXPIRED,
        ],
        OrderState.PARTIALLY_FILLED: [
            OrderState.FILLED,
            OrderState.CANCELED,
        ],
        OrderState.FILLED: [],
        OrderState.CANCELED: [],
        OrderState.REJECTED: [],
        OrderState.EXPIRED: [],
    }

    def __init__(self):
        self._states = {}

    def set_initial(self, order_id: str):
        self._states[order_id] = OrderState.NEW

    def transition(self, order_id: str, new_state: OrderState):
        current_state = self._states.get(order_id)

        if current_state is None:
            raise Exception("Order not initialized in state machine")

        if new_state not in self.VALID_TRANSITIONS[current_state]:
            raise Exception(
                f"Invalid transition {current_state} → {new_state}"
            )

        self._states[order_id] = new_state

    def get_state(self, order_id: str) -> OrderState:
        return self._states.get(order_id)