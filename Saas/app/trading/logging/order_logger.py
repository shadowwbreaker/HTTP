import logging

logger = logging.getLogger("order_flow")


class OrderLogger:

    @staticmethod
    def log_event(event: dict):
        logger.info(f"ORDER EVENT: {event}")