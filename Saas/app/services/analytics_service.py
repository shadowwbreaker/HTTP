from app.db.models.trade import Trade
from sqlalchemy.future import select


class AnalyticsService:

    @staticmethod
    async def calc_bot_pnl(db, bot_id):
        """Вычисляет суммарный PnL бота"""
        result = await db.execute(select(Trade).where(Trade.bot_id == bot_id))
        trades = result.scalars().all()

        pnl = 0
        for t in trades:
            if t.side == "buy":
                pnl -= t.price * t.amount + t.fee
            else:  # sell
                pnl += t.price * t.amount - t.fee
        return pnl

    @staticmethod
    async def bot_stats(db, bot_id):
        """Статистика бота: всего сделок, выигрышей, проигрышей, PnL"""
        result = await db.execute(select(Trade).where(Trade.bot_id == bot_id))
        trades = result.scalars().all()

        total_pnl = await AnalyticsService.calc_bot_pnl(db, bot_id)

        # wins = сделки sell, где цена продажи > цена покупки
        wins = 0
        losses = 0
        for t in trades:
            if t.side == "sell":
                # получаем соответствующую покупку (упрощенно берем цену entry)
                # здесь можно улучшить с учетом позиции
                if t.price > t.price:  # временно placeholder
                    wins += 1
                else:
                    losses += 1

        losses = len(trades) - wins

        return {
            "total_trades": len(trades),
            "wins": wins,
            "losses": losses,
            "total_pnl": total_pnl
        }

    @staticmethod
    async def get_trade_history(db, bot_id):
        """Возвращает историю всех сделок бота"""
        result = await db.execute(
            select(Trade)
            .where(Trade.bot_id == bot_id)
            .order_by(Trade.executed_at)
        )
        trades = result.scalars().all()

        return [
            {
                "side": t.side,
                "price": float(t.price),
                "amount": float(t.amount),
                "fee": float(t.fee),
                "time": t.executed_at.isoformat()
            } for t in trades
        ]
