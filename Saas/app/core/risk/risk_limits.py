from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal
from enum import Enum
from typing import Dict


class RiskLimitError(Exception):
    pass


class UserRiskTier(str, Enum):
    RETAIL = "retail"
    PRO = "pro"
    INSTITUTIONAL = "institutional"


@dataclass(frozen=True)
class RiskLimits:
    """
    Global risk limits per user.
    """

    max_total_exposure_usd: Decimal
    max_position_size_usd: Decimal
    max_daily_loss_usd: Decimal
    max_drawdown_percent: Decimal
    max_leverage: Decimal
    liquidation_buffer_percent: Decimal
    max_open_positions: int
    max_bots: int


DEFAULT_RISK_LIMITS: Dict[UserRiskTier, RiskLimits] = {
    UserRiskTier.RETAIL: RiskLimits(
        max_total_exposure_usd=Decimal("100000"),
        max_position_size_usd=Decimal("20000"),
        max_daily_loss_usd=Decimal("5000"),
        max_drawdown_percent=Decimal("25"),
        max_leverage=Decimal("10"),
        liquidation_buffer_percent=Decimal("5"),
        max_open_positions=10,
        max_bots=5,
    ),
    UserRiskTier.PRO: RiskLimits(
        max_total_exposure_usd=Decimal("1000000"),
        max_position_size_usd=Decimal("200000"),
        max_daily_loss_usd=Decimal("50000"),
        max_drawdown_percent=Decimal("35"),
        max_leverage=Decimal("25"),
        liquidation_buffer_percent=Decimal("3"),
        max_open_positions=25,
        max_bots=20,
    ),
    UserRiskTier.INSTITUTIONAL: RiskLimits(
        max_total_exposure_usd=Decimal("10000000"),
        max_position_size_usd=Decimal("2000000"),
        max_daily_loss_usd=Decimal("500000"),
        max_drawdown_percent=Decimal("50"),
        max_leverage=Decimal("50"),
        liquidation_buffer_percent=Decimal("2"),
        max_open_positions=100,
        max_bots=100,
    ),
}


class RiskLimitsService:
    """
    Central service that returns risk limits for users.
    """

    def __init__(self):
        self._limits = DEFAULT_RISK_LIMITS

    def get_limits(self, tier: UserRiskTier) -> RiskLimits:
        if tier not in self._limits:
            raise RiskLimitError(f"Risk limits not defined for tier {tier}")
        return self._limits[tier]

    def validate_position_size(
        self,
        tier: UserRiskTier,
        position_size_usd: Decimal,
    ) -> None:
        limits = self.get_limits(tier)

        if position_size_usd > limits.max_position_size_usd:
            raise RiskLimitError(
                f"Position size {position_size_usd} exceeds max "
                f"{limits.max_position_size_usd}"
            )

    def validate_total_exposure(
        self,
        tier: UserRiskTier,
        exposure_usd: Decimal,
    ) -> None:
        limits = self.get_limits(tier)

        if exposure_usd > limits.max_total_exposure_usd:
            raise RiskLimitError(
                f"Total exposure {exposure_usd} exceeds max "
                f"{limits.max_total_exposure_usd}"
            )

    def validate_leverage(
        self,
        tier: UserRiskTier,
        leverage: Decimal,
    ) -> None:
        limits = self.get_limits(tier)

        if leverage > limits.max_leverage:
            raise RiskLimitError(
                f"Leverage {leverage} exceeds max {limits.max_leverage}"
            )

    def validate_bot_count(
        self,
        tier: UserRiskTier,
        bots_running: int,
    ) -> None:
        limits = self.get_limits(tier)

        if bots_running > limits.max_bots:
            raise RiskLimitError(
                f"User exceeds allowed bot count ({limits.max_bots})"
            )

    def validate_open_positions(
        self,
        tier: UserRiskTier,
        open_positions: int,
    ) -> None:
        limits = self.get_limits(tier)

        if open_positions > limits.max_open_positions:
            raise RiskLimitError(
                f"Too many open positions ({limits.max_open_positions})"
            )


risk_limits_service = RiskLimitsService()