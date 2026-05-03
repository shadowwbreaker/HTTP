import asyncio
import json
from app.api.v1.ws import manager
from datetime import datetime

async def broadcast_bot_state(user_id: str, bot_state):
    """
    Публикуем состояние бота пользователю через WebSocket
    """
    update = {
        "bot_id": str(bot_state.bot.id),
        "status": bot_state.bot.status.value,
        "position": bot_state.state.position,
        "entry_price": bot_state.state.entry_price,
        "daily_pnl": bot_state.state.daily_pnl,
        "trades_today": bot_state.state.trades_today,
        "timestamp": datetime.utcnow().isoformat()
    }
    await manager.send_personal_message(user_id, update)
