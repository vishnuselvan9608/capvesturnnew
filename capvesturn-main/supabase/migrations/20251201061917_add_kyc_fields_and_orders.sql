/*
  # Add KYC and Trading Tables

  ## Overview
  This migration adds missing tables for orders, trades, holdings, and payment transactions.
  It also adds functions for automatic profile and KYC creation on user signup.

  ## New Tables

  ### 1. `orders`
  Trading orders placed by users
  - `id` (uuid) - Primary key
  - `user_id` (uuid, FK to auth.users) - Order owner
  - `asset_id` (uuid, FK to assets) - Asset being traded
  - `order_type` (text) - market, limit, stop_loss
  - `side` (text) - buy, sell
  - `quantity` (integer) - Number of units
  - `price` (decimal) - Order price (for limit orders)
  - `trigger_price` (decimal) - Trigger price (for stop loss)
  - `status` (text) - pending, submitted, filled, partial, cancelled, rejected
  - `filled_quantity` (integer) - Units filled
  - `average_price` (decimal) - Average execution price
  - `created_at` (timestamptz) - Order creation
  - `updated_at` (timestamptz) - Last update

  ### 2. `trades`
  Executed trades
  - `id` (uuid) - Primary key
  - `order_id` (uuid, FK to orders) - Source order
  - `user_id` (uuid, FK to auth.users) - Trade owner
  - `asset_id` (uuid, FK to assets) - Traded asset
  - `side` (text) - buy, sell
  - `quantity` (integer) - Units traded
  - `price` (decimal) - Execution price
  - `total_amount` (decimal) - Total trade value
  - `brokerage` (decimal) - Brokerage charges
  - `taxes` (decimal) - Tax amount
  - `net_amount` (decimal) - Net amount (total + brokerage + taxes)
  - `executed_at` (timestamptz) - Execution timestamp

  ### 3. `holdings`
  User portfolio holdings
  - `id` (uuid) - Primary key
  - `user_id` (uuid, FK to auth.users) - Holding owner
  - `asset_id` (uuid, FK to assets) - Held asset
  - `quantity` (integer) - Current quantity
  - `average_price` (decimal) - Average buy price
  - `invested_amount` (decimal) - Total invested
  - `realized_pnl` (decimal) - Realized profit/loss
  - `created_at` (timestamptz) - First purchase
  - `last_updated_at` (timestamptz) - Last transaction

  ### 4. `payment_transactions`
  Payment gateway transactions
  - `id` (uuid) - Primary key
  - `user_id` (uuid, FK to auth.users) - User
  - `type` (text) - deposit, withdrawal
  - `amount` (decimal) - Transaction amount
  - `status` (text) - pending, completed, failed
  - `payment_method` (text) - upi, netbanking, card
  - `gateway_transaction_id` (text) - External reference
  - `gateway_response` (jsonb) - Gateway response
  - `created_at` (timestamptz) - Transaction timestamp
  - `completed_at` (timestamptz) - Completion timestamp

  ## Functions
  - `create_user_profile()` - Auto-create profile on signup
  - `create_user_kyc_record()` - Auto-create KYC record on signup

  ## Security
  - Enable RLS on all tables
  - Create policies for authenticated user access
*/

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  asset_id uuid NOT NULL REFERENCES assets(id) ON DELETE RESTRICT,
  order_type text NOT NULL CHECK (order_type IN ('market', 'limit', 'stop_loss')),
  side text NOT NULL CHECK (side IN ('buy', 'sell')),
  quantity integer NOT NULL CHECK (quantity > 0),
  price decimal(15,2),
  trigger_price decimal(15,2),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'submitted', 'filled', 'partial', 'cancelled', 'rejected')),
  filled_quantity integer DEFAULT 0 CHECK (filled_quantity >= 0),
  average_price decimal(15,2),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create trades table
CREATE TABLE IF NOT EXISTS trades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  asset_id uuid NOT NULL REFERENCES assets(id) ON DELETE RESTRICT,
  side text NOT NULL CHECK (side IN ('buy', 'sell')),
  quantity integer NOT NULL CHECK (quantity > 0),
  price decimal(15,2) NOT NULL CHECK (price > 0),
  total_amount decimal(15,2) NOT NULL,
  brokerage decimal(15,2) DEFAULT 0,
  taxes decimal(15,2) DEFAULT 0,
  net_amount decimal(15,2) NOT NULL,
  executed_at timestamptz DEFAULT now()
);

-- Create holdings table
CREATE TABLE IF NOT EXISTS holdings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  asset_id uuid NOT NULL REFERENCES assets(id) ON DELETE RESTRICT,
  quantity integer NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  average_price decimal(15,2) NOT NULL CHECK (average_price >= 0),
  invested_amount decimal(15,2) NOT NULL DEFAULT 0 CHECK (invested_amount >= 0),
  realized_pnl decimal(15,2) DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  last_updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, asset_id)
);

-- Create payment transactions table
CREATE TABLE IF NOT EXISTS payment_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('deposit', 'withdrawal')),
  amount decimal(15,2) NOT NULL CHECK (amount > 0),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  payment_method text,
  gateway_transaction_id text,
  gateway_response jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_asset_id ON orders(asset_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_trades_user_id ON trades(user_id);
CREATE INDEX IF NOT EXISTS idx_trades_asset_id ON trades(asset_id);
CREATE INDEX IF NOT EXISTS idx_trades_order_id ON trades(order_id);
CREATE INDEX IF NOT EXISTS idx_holdings_user_id ON holdings(user_id);
CREATE INDEX IF NOT EXISTS idx_holdings_asset_id ON holdings(asset_id);
CREATE INDEX IF NOT EXISTS idx_payment_transactions_user_id ON payment_transactions(user_id);

-- Enable Row Level Security
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE holdings ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_transactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for orders
CREATE POLICY "Users can view own orders"
  ON orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own orders"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for trades
CREATE POLICY "Users can view own trades"
  ON trades FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for holdings
CREATE POLICY "Users can view own holdings"
  ON holdings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own holdings"
  ON holdings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own holdings"
  ON holdings FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for payment transactions
CREATE POLICY "Users can view own payment transactions"
  ON payment_transactions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own payment transactions"
  ON payment_transactions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION create_user_profile()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, full_name, preferred_language)
  VALUES (NEW.id, '', 'en')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to automatically create KYC record on user signup
CREATE OR REPLACE FUNCTION create_user_kyc_record()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO kyc_verifications (user_id, status)
  VALUES (NEW.id, 'pending')
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for automatic profile creation (if not exists)
DROP TRIGGER IF EXISTS on_auth_user_created_profile ON auth.users;
CREATE TRIGGER on_auth_user_created_profile
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_user_profile();

-- Create trigger for automatic KYC record creation
DROP TRIGGER IF EXISTS on_auth_user_created_kyc ON auth.users;
CREATE TRIGGER on_auth_user_created_kyc
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_user_kyc_record();
