CREATE TABLE trades (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    bot_id UUID,

    symbol TEXT NOT NULL,
    side TEXT NOT NULL,

    quantity NUMERIC NOT NULL,
    price NUMERIC NOT NULL,

    fee NUMERIC DEFAULT 0,

    realized_pnl NUMERIC DEFAULT 0,

    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE portfolio_snapshots (
    id UUID PRIMARY KEY,

    user_id UUID NOT NULL,

    equity NUMERIC NOT NULL,
    balance NUMERIC NOT NULL,
    unrealized_pnl NUMERIC DEFAULT 0,

    created_at TIMESTAMP DEFAULT NOW()
);