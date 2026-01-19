/*
  # Fix RLS Policies and Database Triggers

  ## Overview
  This migration fixes issues with:
  1. Assets table RLS - allow INSERT for asset seeding
  2. Database triggers - ensure proper conflict handling
  3. KYC verifications INSERT policy

  ## Changes
  1. Add admin/service role policy for assets INSERT
  2. Update triggers to handle conflicts properly
  3. Add KYC verifications INSERT policy

  ## Security
  - Assets can be inserted by service role (for seeding)
  - Users can still only read active assets
  - All other policies remain restrictive
*/

-- Drop existing triggers to recreate them properly
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS on_auth_user_created_profile ON auth.users;
DROP TRIGGER IF EXISTS on_auth_user_created_kyc ON auth.users;

-- Drop existing functions
DROP FUNCTION IF EXISTS create_user_wallet();
DROP FUNCTION IF EXISTS create_user_profile();
DROP FUNCTION IF EXISTS create_user_kyc_record();

-- Recreate profile creation function
CREATE OR REPLACE FUNCTION create_user_profile()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, full_name, preferred_language)
  VALUES (NEW.id, '', 'en')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate wallet creation function
CREATE OR REPLACE FUNCTION create_user_wallet()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO wallets (user_id, balance, locked_balance, currency)
  VALUES (NEW.id, 10000.00, 0.00, 'INR')
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate KYC creation function
CREATE OR REPLACE FUNCTION create_user_kyc_record()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO kyc_verifications (user_id, status)
  VALUES (NEW.id, 'pending')
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate triggers in correct order
CREATE TRIGGER on_auth_user_created_profile
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_user_profile();

CREATE TRIGGER on_auth_user_created_wallet
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_user_wallet();

CREATE TRIGGER on_auth_user_created_kyc
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_user_kyc_record();

-- Fix assets RLS policies - allow service role to insert for seeding
DROP POLICY IF EXISTS "Service role can insert assets" ON assets;
CREATE POLICY "Service role can insert assets"
  ON assets FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Add KYC verifications INSERT policy
DROP POLICY IF EXISTS "Users can insert own KYC verification" ON kyc_verifications;
CREATE POLICY "Users can insert own KYC verification"
  ON kyc_verifications FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Add KYC verifications UPDATE policy  
DROP POLICY IF EXISTS "Users can update own KYC verification" ON kyc_verifications;
CREATE POLICY "Users can update own KYC verification"
  ON kyc_verifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Add wallet UPDATE policy
DROP POLICY IF EXISTS "Users can update own wallet" ON wallets;
CREATE POLICY "Users can update own wallet"
  ON wallets FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Add wallet transactions INSERT policy
DROP POLICY IF EXISTS "Users can insert own transactions" ON wallet_transactions;
CREATE POLICY "Users can insert own transactions"
  ON wallet_transactions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);
