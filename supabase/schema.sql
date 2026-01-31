-- Trading Journal Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension (usually already enabled)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom enums
CREATE TYPE trade_type AS ENUM ('long', 'short');
CREATE TYPE trade_status AS ENUM ('open', 'closed', 'partial');

-- Create trades table with computed P&L columns
CREATE TABLE trades (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    trade_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    symbol VARCHAR(20) NOT NULL,
    trade_type trade_type NOT NULL,
    entry_price DECIMAL(18, 8) NOT NULL,
    exit_price DECIMAL(18, 8),
    quantity DECIMAL(18, 8) NOT NULL,
    status trade_status NOT NULL DEFAULT 'open',
    commission DECIMAL(18, 8) DEFAULT 0,

    -- Computed P&L columns
    pnl DECIMAL(18, 8) GENERATED ALWAYS AS (
        CASE
            WHEN exit_price IS NOT NULL AND trade_type = 'long' THEN
                (exit_price - entry_price) * quantity
            WHEN exit_price IS NOT NULL AND trade_type = 'short' THEN
                (entry_price - exit_price) * quantity
            ELSE NULL
        END
    ) STORED,

    pnl_percentage DECIMAL(10, 4) GENERATED ALWAYS AS (
        CASE
            WHEN exit_price IS NOT NULL AND entry_price > 0 AND trade_type = 'long' THEN
                ((exit_price - entry_price) / entry_price) * 100
            WHEN exit_price IS NOT NULL AND entry_price > 0 AND trade_type = 'short' THEN
                ((entry_price - exit_price) / entry_price) * 100
            ELSE NULL
        END
    ) STORED,

    net_pnl DECIMAL(18, 8) GENERATED ALWAYS AS (
        CASE
            WHEN exit_price IS NOT NULL AND trade_type = 'long' THEN
                ((exit_price - entry_price) * quantity) - COALESCE(commission, 0)
            WHEN exit_price IS NOT NULL AND trade_type = 'short' THEN
                ((entry_price - exit_price) * quantity) - COALESCE(commission, 0)
            ELSE NULL
        END
    ) STORED,

    -- Notes and reflection fields
    notes TEXT,
    entry_reason TEXT,
    exit_reason TEXT,
    emotions TEXT,
    lessons_learned TEXT,
    tags TEXT[],

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create trade_screenshots table
CREATE TABLE trade_screenshots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    trade_id UUID NOT NULL REFERENCES trades(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    caption TEXT,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX idx_trades_user_id ON trades(user_id);
CREATE INDEX idx_trades_trade_date ON trades(trade_date DESC);
CREATE INDEX idx_trades_symbol ON trades(symbol);
CREATE INDEX idx_trades_status ON trades(status);
CREATE INDEX idx_trades_user_date ON trades(user_id, trade_date DESC);
CREATE INDEX idx_trade_screenshots_trade_id ON trade_screenshots(trade_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to trades table
CREATE TRIGGER update_trades_updated_at
    BEFORE UPDATE ON trades
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE trade_screenshots ENABLE ROW LEVEL SECURITY;

-- RLS Policies for trades table
CREATE POLICY "Users can view their own trades"
    ON trades FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own trades"
    ON trades FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own trades"
    ON trades FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own trades"
    ON trades FOR DELETE
    USING (auth.uid() = user_id);

-- RLS Policies for trade_screenshots table
CREATE POLICY "Users can view screenshots of their trades"
    ON trade_screenshots FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM trades
        WHERE trades.id = trade_screenshots.trade_id
        AND trades.user_id = auth.uid()
    ));

CREATE POLICY "Users can insert screenshots for their trades"
    ON trade_screenshots FOR INSERT
    WITH CHECK (EXISTS (
        SELECT 1 FROM trades
        WHERE trades.id = trade_screenshots.trade_id
        AND trades.user_id = auth.uid()
    ));

CREATE POLICY "Users can update screenshots of their trades"
    ON trade_screenshots FOR UPDATE
    USING (EXISTS (
        SELECT 1 FROM trades
        WHERE trades.id = trade_screenshots.trade_id
        AND trades.user_id = auth.uid()
    ));

CREATE POLICY "Users can delete screenshots of their trades"
    ON trade_screenshots FOR DELETE
    USING (EXISTS (
        SELECT 1 FROM trades
        WHERE trades.id = trade_screenshots.trade_id
        AND trades.user_id = auth.uid()
    ));

-- Create storage bucket for screenshots
-- Run this in the Supabase Dashboard > Storage > Create new bucket
-- Bucket name: trade-screenshots
-- Public: false
-- File size limit: 10MB
-- Allowed MIME types: image/jpeg, image/png, image/gif, image/webp

-- Storage RLS policies (run in SQL editor after creating bucket)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('trade-screenshots', 'trade-screenshots', false);

-- CREATE POLICY "Users can upload screenshots to their folder"
-- ON storage.objects FOR INSERT
-- WITH CHECK (
--     bucket_id = 'trade-screenshots'
--     AND auth.uid()::text = (storage.foldername(name))[1]
-- );

-- CREATE POLICY "Users can view their own screenshots"
-- ON storage.objects FOR SELECT
-- USING (
--     bucket_id = 'trade-screenshots'
--     AND auth.uid()::text = (storage.foldername(name))[1]
-- );

-- CREATE POLICY "Users can delete their own screenshots"
-- ON storage.objects FOR DELETE
-- USING (
--     bucket_id = 'trade-screenshots'
--     AND auth.uid()::text = (storage.foldername(name))[1]
-- );
