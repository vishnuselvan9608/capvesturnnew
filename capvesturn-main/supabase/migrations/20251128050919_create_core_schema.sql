/*
  # Create Core Trading Platform Schema

  ## Overview
  This migration creates the foundational tables for the multi-asset trading platform,
  including user profiles, KYC management, wallets, and basic asset catalog.

  ## New Tables

  ### 1. `profiles`
  User profile information extending auth.users
  - `id` (uuid, FK to auth.users) - Primary key
  - `full_name` (text) - User's full name
  - `phone` (text) - Contact number
  - `pan` (text) - PAN card number
  - `date_of_birth` (date) - Date of birth
  - `address` (jsonb) - Address details
  - `risk_profile` (text) - Investment risk profile
  - `preferred_language` (text) - UI language preference
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. `kyc_documents`
  KYC document storage and verification tracking
  - `id` (uuid) - Primary key
  - `user_id` (uuid, FK to auth.users) - Document owner
  - `document_type` (text) - Type: pan, aadhaar, bank_proof, etc.
  - `document_url` (text) - Secure storage URL
  - `status` (text) - pending, submitted, verified, rejected
  - `submitted_at` (timestamptz) - Submission timestamp
  - `verified_at` (timestamptz) - Verification timestamp
  - `rejection_reason` (text) - Reason if rejected
  - `created_at` (timestamptz) - Record creation

  ### 3. `kyc_verifications`
  Overall KYC status per user
  - `id` (uuid) - Primary key
  - `user_id` (uuid, FK to auth.users) - User being verified
  - `status` (text) - pending, in_review, verified, rejected
  - `pan_verified` (boolean) - PAN verification status
  - `aadhaar_verified` (boolean) - Aadhaar verification status
  - `bank_verified` (boolean) - Bank account verification status
  - `selfie_verified` (boolean) - Selfie/face match status
  - `verified_by` (uuid, FK to auth.users) - Admin who verified
  - `verified_at` (timestamptz) - Verification timestamp
  - `notes` (text) - Internal notes
  - `created_at` (timestamptz) - Record creation
  - `updated_at` (timestamptz) - Last update

  ### 4. `wallets`
  User wallet for INR balance management
  - `id` (uuid) - Primary key
  - `user_id` (uuid, FK to auth.users) - Wallet owner
  - `balance` (decimal) - Available balance
  - `locked_balance` (decimal) - Balance locked in pending orders
  - `currency` (text) - Currency code (default: INR)
  - `created_at` (timestamptz) - Wallet creation
  - `updated_at` (timestamptz) - Last update

  ### 5. `wallet_transactions`
  All wallet transaction history
  - `id` (uuid) - Primary key
  - `wallet_id` (uuid, FK to wallets) - Associated wallet
  - `user_id` (uuid, FK to auth.users) - Transaction owner
  - `type` (text) - deposit, withdrawal, trade_buy, trade_sell, fee, tax
  - `amount` (decimal) - Transaction amount
  - `balance_after` (decimal) - Balance after transaction
  - `status` (text) - pending, completed, failed, cancelled
  - `description` (text) - Transaction description
  - `reference_id` (text) - External reference (order ID, payment ID)
  - `metadata` (jsonb) - Additional transaction data
  - `created_at` (timestamptz) - Transaction timestamp

  ### 6. `assets`
  Multi-asset catalog (stocks, ETFs, mutual funds, crypto)
  - `id` (uuid) - Primary key
  - `symbol` (text) - Trading symbol (unique)
  - `name` (text) - Full asset name
  - `asset_type` (text) - stock, etf, mutual_fund, crypto
  - `exchange` (text) - Exchange code (NSE, BSE, etc.)
  - `sector` (text) - Sector/category
  - `is_active` (boolean) - Trading enabled
  - `lot_size` (integer) - Minimum lot size
  - `metadata` (jsonb) - Additional asset info
  - `created_at` (timestamptz) - Record creation
  - `updated_at` (timestamptz) - Last update

  ### 7. `watchlists`
  User watchlist management
  - `id` (uuid) - Primary key
  - `user_id` (uuid, FK to auth.users) - Watchlist owner
  - `name` (text) - Watchlist name
  - `is_default` (boolean) - Default watchlist flag
  - `created_at` (timestamptz) - Creation timestamp

  ### 8. `watchlist_items`
  Individual assets in watchlists
  - `id` (uuid) - Primary key
  - `watchlist_id` (uuid, FK to watchlists) - Parent watchlist
  - `asset_id` (uuid, FK to assets) - Watched asset
  - `added_at` (timestamptz) - When added

  ## Security
  - Enable RLS on all tables
  - Create policies for authenticated user access
  - Restrict sensitive data access

  ## Indexes
  - Performance indexes on frequently queried columns
  - Foreign key indexes for joins
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  phone text,
  pan text,
  date_of_birth date,
  address jsonb DEFAULT '{}'::jsonb,
  risk_profile text DEFAULT 'moderate',
  preferred_language text DEFAULT 'en',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create KYC documents table
CREATE TABLE IF NOT EXISTS kyc_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  document_type text NOT NULL,
  document_url text NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'submitted', 'verified', 'rejected')),
  submitted_at timestamptz,
  verified_at timestamptz,
  rejection_reason text,
  created_at timestamptz DEFAULT now()
);

-- Create KYC verifications table
CREATE TABLE IF NOT EXISTS kyc_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'in_review', 'verified', 'rejected')),
  pan_verified boolean DEFAULT false,
  aadhaar_verified boolean DEFAULT false,
  bank_verified boolean DEFAULT false,
  selfie_verified boolean DEFAULT false,
  verified_by uuid REFERENCES auth.users(id),
  verified_at timestamptz,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create wallets table
CREATE TABLE IF NOT EXISTS wallets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  balance decimal(15,2) DEFAULT 0 CHECK (balance >= 0),
  locked_balance decimal(15,2) DEFAULT 0 CHECK (locked_balance >= 0),
  currency text DEFAULT 'INR',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create wallet transactions table
CREATE TABLE IF NOT EXISTS wallet_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id uuid NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('deposit', 'withdrawal', 'trade_buy', 'trade_sell', 'fee', 'tax')),
  amount decimal(15,2) NOT NULL,
  balance_after decimal(15,2) NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'cancelled')),
  description text NOT NULL,
  reference_id text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Create assets table
CREATE TABLE IF NOT EXISTS assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  symbol text UNIQUE NOT NULL,
  name text NOT NULL,
  asset_type text NOT NULL CHECK (asset_type IN ('stock', 'etf', 'mutual_fund', 'crypto')),
  exchange text,
  sector text,
  is_active boolean DEFAULT true,
  lot_size integer DEFAULT 1,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create watchlists table
CREATE TABLE IF NOT EXISTS watchlists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  is_default boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create watchlist items table
CREATE TABLE IF NOT EXISTS watchlist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  watchlist_id uuid NOT NULL REFERENCES watchlists(id) ON DELETE CASCADE,
  asset_id uuid NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  added_at timestamptz DEFAULT now(),
  UNIQUE(watchlist_id, asset_id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_kyc_documents_user_id ON kyc_documents(user_id);
CREATE INDEX IF NOT EXISTS idx_kyc_documents_status ON kyc_documents(status);
CREATE INDEX IF NOT EXISTS idx_kyc_verifications_user_id ON kyc_verifications(user_id);
CREATE INDEX IF NOT EXISTS idx_kyc_verifications_status ON kyc_verifications(status);
CREATE INDEX IF NOT EXISTS idx_wallets_user_id ON wallets(user_id);
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_wallet_id ON wallet_transactions(wallet_id);
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_user_id ON wallet_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_created_at ON wallet_transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_assets_symbol ON assets(symbol);
CREATE INDEX IF NOT EXISTS idx_assets_type ON assets(asset_type);
CREATE INDEX IF NOT EXISTS idx_watchlists_user_id ON watchlists(user_id);
CREATE INDEX IF NOT EXISTS idx_watchlist_items_watchlist_id ON watchlist_items(watchlist_id);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE kyc_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE kyc_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE watchlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE watchlist_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- RLS Policies for KYC documents
CREATE POLICY "Users can view own KYC documents"
  ON kyc_documents FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own KYC documents"
  ON kyc_documents FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for KYC verifications
CREATE POLICY "Users can view own KYC verification status"
  ON kyc_verifications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for wallets
CREATE POLICY "Users can view own wallet"
  ON wallets FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own wallet"
  ON wallets FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for wallet transactions
CREATE POLICY "Users can view own transactions"
  ON wallet_transactions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for assets (public read)
CREATE POLICY "Anyone can view active assets"
  ON assets FOR SELECT
  TO authenticated
  USING (is_active = true);

-- RLS Policies for watchlists
CREATE POLICY "Users can view own watchlists"
  ON watchlists FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own watchlists"
  ON watchlists FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own watchlists"
  ON watchlists FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own watchlists"
  ON watchlists FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for watchlist items
CREATE POLICY "Users can view own watchlist items"
  ON watchlist_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM watchlists
      WHERE watchlists.id = watchlist_items.watchlist_id
      AND watchlists.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own watchlist items"
  ON watchlist_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM watchlists
      WHERE watchlists.id = watchlist_items.watchlist_id
      AND watchlists.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own watchlist items"
  ON watchlist_items FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM watchlists
      WHERE watchlists.id = watchlist_items.watchlist_id
      AND watchlists.user_id = auth.uid()
    )
  );

-- Create function to automatically create wallet on user signup
CREATE OR REPLACE FUNCTION create_user_wallet()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO wallets (user_id, balance, locked_balance)
  VALUES (NEW.id, 10000, 0);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for automatic wallet creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_user_wallet();

-- Insert sample assets for testing
INSERT INTO assets (symbol, name, asset_type, exchange, sector, is_active, lot_size) VALUES
  ('RELIANCE', 'Reliance Industries Ltd', 'stock', 'NSE', 'Energy', true, 1),
  ('TCS', 'Tata Consultancy Services Ltd', 'stock', 'NSE', 'IT', true, 1),
  ('INFY', 'Infosys Ltd', 'stock', 'NSE', 'IT', true, 1),
  ('HDFCBANK', 'HDFC Bank Ltd', 'stock', 'NSE', 'Banking', true, 1),
  ('ICICIBANK', 'ICICI Bank Ltd', 'stock', 'NSE', 'Banking', true, 1),
  ('SBIN', 'State Bank of India', 'stock', 'NSE', 'Banking', true, 1),
  ('WIPRO', 'Wipro Ltd', 'stock', 'NSE', 'IT', true, 1),
  ('ITC', 'ITC Ltd', 'stock', 'NSE', 'FMCG', true, 1),
  ('BHARTIARTL', 'Bharti Airtel Ltd', 'stock', 'NSE', 'Telecom', true, 1),
  ('AXISBANK', 'Axis Bank Ltd', 'stock', 'NSE', 'Banking', true, 1)
ON CONFLICT (symbol) DO NOTHING;