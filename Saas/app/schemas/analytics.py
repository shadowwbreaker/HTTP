from pydantic import BaseModel
from typing import List
from datetime import datetime

class TradeItem(BaseModel):
    side: str
    price: float
    amount: float
    fee: float
    time: datetime

class BotStats(BaseModel):
    total_trades: int
    wins: int
    losses: int
    total_pnl: float

class BotTradeHistory(BaseModel):
    trades: List[TradeItem]
