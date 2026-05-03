from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal
from typing import List
from uuid import UUID

from app.db.models.position import Position
from app.db.models.balance import Balance
from app.core.positions.pnl_service import PnLService
from app.core.positions.liquidation import LiquidationService
from app.core.accounting.mark_price_service import MarkPriceService


@dataclass
class PositionRiskSnapshot:
    symbol: str
    size: Decimal
    entry_price: Decimal
    mark_price: Decimal
    unrealized_pnl: Decimal
    liquidation_price: Decimal
    notional_value: Decimal


@dataclass
class UserRiskProfile:
    user_id: UUID

    balance_usd: Decimal
    equity_usd: Decimal
    unrealized_pnl: Decimal

    total_exposure_usd: Decimal

    drawdown_percent: Decimal
    daily_loss_usd: Decimal

    open_positions: int
    positions: List[PositionRiskSnapshot]

    min_liquidation_distance_percent: Decimal


class UserRiskProfileService:

    def __init__(
        self,
        pnl_service: PnLService,
        liquidation_service: LiquidationService,
        mark_price_service: MarkPriceService,
    ):
        self.pnl_service = pnl_service
        self.liquidation_service = liquidation_service
        self.mark_price_service = mark_price_service

    async def build_profile(
        self,
        user_id: UUID,
        balances: List[Balance],
        positions: List[Position],
        daily_loss_usd: Decimal,
        peak_equity_usd: Decimal,
    ) -> UserRiskProfile:

        balance_usd = self._calculate_total_balance(balances)

        position_snapshots: List[PositionRiskSnapshot] = []

        total_exposure = Decimal("0")
        total_unrealized_pnl = Decimal("0")
        min_liq_distance = Decimal("999999")

        for position in positions:

            mark_price = await self.mark_price_service.get_mark_price(
                position.symbol
            )

            unrealized_pnl = self.pnl_service.calculate_unrealized_pnl(
                position=position,
                mark_price=mark_price,
            )

            liquidation_price = self.liquidation_service.calculate_liquidation_price(
                position
            )

            notional_value = abs(position.size * mark_price)

            liq_distance = self._liquidation_distance_percent(
                mark_price,
                liquidation_price,
            )

            if liq_distance < min_liq_distance:
                min_liq_distance = liq_distance

            snapshot = PositionRiskSnapshot(
                symbol=position.symbol,
                size=position.size,
                entry_price=position.entry_price,
                mark_price=mark_price,
                unrealized_pnl=unrealized_pnl,
                liquidation_price=liquidation_price,
                notional_value=notional_value,
            )

            position_snapshots.append(snapshot)

            total_exposure += notional_value
            total_unrealized_pnl += unrealized_pnl

        equity = balance_usd + total_unrealized_pnl

        drawdown = self._calculate_drawdown_percent(
            equity,
            peak_equity_usd,
        )

        if min_liq_distance == Decimal("999999"):
            min_liq_distance = Decimal("100")

        return UserRiskProfile(
            user_id=user_id,
            balance_usd=balance_usd,
            equity_usd=equity,
            unrealized_pnl=total_unrealized_pnl,
            total_exposure_usd=total_exposure,
            drawdown_percent=drawdown,
            daily_loss_usd=daily_loss_usd,
            open_positions=len(position_snapshots),
            positions=position_snapshots,
            min_liquidation_distance_percent=min_liq_distance,
        )

    def _calculate_total_balance(self, balances: List[Balance]) -> Decimal:

        total = Decimal("0")

        for balance in balances:
            total += balance.total_usd

        return total

    def _calculate_drawdown_percent(
        self,
        equity: Decimal,
        peak_equity: Decimal,
    ) -> Decimal:

        if peak_equity == 0:
            return Decimal("0")

        drawdown = (peak_equity - equity) / peak_equity * Decimal("100")

        if drawdown < 0:
            return Decimal("0")

        return drawdown

    def _liquidation_distance_percent(
        self,
        mark_price: Decimal,
        liquidation_price: Decimal,
    ) -> Decimal:

        if mark_price == 0:
            return Decimal("100")

        distance = abs(mark_price - liquidation_price) / mark_price * Decimal("100")

        return distance