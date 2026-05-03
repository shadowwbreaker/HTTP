from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class BotStateUpdate(BaseModel):
    bot_id: str
    status: str
    position: Optional[str]
    entry_price: Optional[float]
    daily_pnl: float
    trades_today: int
    timestamp: datetime

class BotTradeUpdate(BaseModel):
    bot_id: str
    side: str
    price: float
    amount: float
    fee: float
    time: datetime
