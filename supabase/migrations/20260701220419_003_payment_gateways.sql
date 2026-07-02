/*
# Payment Gateway Integration

This migration adds support for Pakistani payment gateways along with international payment options.

## Tables Created/Modified:

1. **payment_transactions** - Stores all payment transactions
   - id, order_id, user_id
   - payment_method (jazzcash, easypaisa, stripe, bank_transfer, cod)
   - transaction_id, reference_number
   - amount, currency, status
   - gateway_response (jsonb)
   - callback_verified, verified_at, verified_by
   - refund_status, refund_amount, refunded_at
   - metadata (jsonb for bank transfer details)

2. **payment_gateways** - Stores gateway configurations (admin use)
   - Pre-populated with JazzCash and EasyPaisa settings

3. **bank_accounts** - Bank account details for bank transfer payments
   - Bank details customers can use for manual transfers

## Payment Methods Supported:
- JazzCash (Pakistani mobile wallet)
- EasyPaisa (Pakistani mobile wallet)
- Stripe (International credit/debit cards)
- Bank Transfer (Manual verification)
- Cash on Delivery (COD)
*/

-- Create payment_transactions table
CREATE TABLE IF NOT EXISTS payment_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  
  -- Payment method identification
  payment_method text NOT NULL CHECK (payment_method IN ('jazzcash', 'easypaisa', 'stripe', 'bank_transfer', 'cod')),
  transaction_id text UNIQUE,
  reference_number text,
  pp_payment_id text,
  
  -- Amount details
  amount decimal(12,2) NOT NULL,
  currency text DEFAULT 'PKR',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'paid', 'failed', 'cancelled', 'refunded', 'expired')),
  
  -- Gateway response data
  gateway_response jsonb DEFAULT '{}',
  callback_data jsonb DEFAULT '{}',
  
  -- Verification tracking
  callback_verified boolean DEFAULT false,
  verified_at timestamptz,
  verified_by uuid REFERENCES auth.users(id),
  
  -- Refund tracking
  refund_status text CHECK (refund_status IN ('none', 'requested', 'processing', 'completed', 'rejected')),
  refund_amount decimal(12,2),
  refund_reason text,
  refunded_at timestamptz,
  
  -- Bank transfer specific fields
  bank_name text,
  account_title text,
  account_number text,
  transaction_date timestamptz,
  payment_screenshot_url text,
  
  -- Additional metadata
  customer_phone text,
  customer_email text,
  ip_address text,
  user_agent text,
  
  -- Timestamps
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  -- Expiry for pending payments
  expires_at timestamptz
);

ALTER TABLE payment_transactions ENABLE ROW LEVEL SECURITY;

-- Policies for payment_transactions
DROP POLICY IF EXISTS "transactions_select_own" ON payment_transactions;
CREATE POLICY "transactions_select_own" ON payment_transactions FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "transactions_insert_own" ON payment_transactions;
CREATE POLICY "transactions_insert_own" ON payment_transactions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- Create payment_gateways table for configuration
CREATE TABLE IF NOT EXISTS payment_gateways (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  display_name text NOT NULL,
  description text,
  is_active boolean DEFAULT true,
  is_sandbox boolean DEFAULT true,
  
  -- Gateway credentials
  api_key text,
  api_secret text,
  merchant_id text,
  store_id text,
  
  -- Callback URLs
  callback_url text,
  success_url text,
  failure_url text,
  
  -- Fees and limits
  min_amount decimal(12,2) DEFAULT 100,
  max_amount decimal(12,2) DEFAULT 500000,
  
  -- Display settings
  logo_url text,
  display_order int DEFAULT 0,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE payment_gateways ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "gateways_read_active" ON payment_gateways;
CREATE POLICY "gateways_read_active" ON payment_gateways FOR SELECT
  TO anon, authenticated USING (is_active = true);

-- Create bank_accounts table
CREATE TABLE IF NOT EXISTS bank_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bank_name text NOT NULL,
  bank_code text,
  account_title text NOT NULL,
  iban text NOT NULL,
  account_number text NOT NULL,
  branch_name text,
  branch_code text,
  is_active boolean DEFAULT true,
  display_order int DEFAULT 0,
  instructions text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE bank_accounts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "bank_accounts_read" ON bank_accounts;
CREATE POLICY "bank_accounts_read" ON bank_accounts FOR SELECT
  TO anon, authenticated USING (is_active = true);

-- Add payment fields to orders table
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_transaction_id uuid REFERENCES payment_transactions(id);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_method text CHECK (payment_method IN ('jazzcash', 'easypaisa', 'stripe', 'bank_transfer', 'cod'));

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_transactions_order ON payment_transactions(order_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user ON payment_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON payment_transactions(status);
CREATE INDEX IF NOT EXISTS idx_transactions_method ON payment_transactions(payment_method);
CREATE INDEX IF NOT EXISTS idx_transactions_reference ON payment_transactions(reference_number);
CREATE INDEX IF NOT EXISTS idx_pp_payment_id ON payment_transactions(pp_payment_id);

-- Insert default payment gateway configurations
INSERT INTO payment_gateways (name, display_name, description, is_active, is_sandbox, min_amount, max_amount, display_order, logo_url) VALUES
('jazzcash', 'JazzCash', 'Pay securely using JazzCash mobile wallet or account', true, true, 100, 500000, 1, 'https://www.jazzcash.com.pk/assets/images/logo.png'),
('easypaisa', 'EasyPaisa', 'Pay using your EasyPaisa mobile wallet', true, true, 100, 500000, 2, 'https://easypaisa.com.pk/assets/images/logo.png'),
('stripe', 'Credit/Debit Card', 'Pay securely with Visa, Mastercard via Stripe', true, true, 100, 1000000, 3, 'https://stripe.com/img/v3/home/twitter.png'),
('bank_transfer', 'Bank Transfer', 'Transfer payment directly to our bank account', true, true, 100, 10000000, 4, NULL),
('cod', 'Cash on Delivery', 'Pay when your order arrives at your doorstep', true, false, 100, 500000, 5, NULL)
ON CONFLICT (name) DO NOTHING;

-- Insert default bank accounts for transfers
INSERT INTO bank_accounts (bank_name, bank_code, account_title, iban, account_number, branch_name, branch_code, instructions, display_order) VALUES
('Habib Bank Limited', 'HBL', 'Comfort Craze Pvt Ltd', 'PK36HABB0000000000000000', '0000000000000', 'Main Branch, Karachi', '0001', 'Use your Order Number as payment reference.', 1),
('Bank Alfalah', 'BAFL', 'Comfort Craze Pvt Ltd', 'PK45ALFH0000000000000000', '0000000000000', 'DHA Branch, Lahore', '0042', 'Transfer exact order amount to avoid delays.', 2),
('United Bank Limited', 'UBL', 'Comfort Craze Pvt Ltd', 'PK58UNIL0000000000000000', '0000000000000', 'Blue Area Branch, Islamabad', '0198', 'Upload receipt screenshot for faster verification.', 3)
ON CONFLICT DO NOTHING;

-- Create trigger for updated_at
DROP TRIGGER IF EXISTS update_payment_transactions_updated_at ON payment_transactions;
CREATE TRIGGER update_payment_transactions_updated_at 
  BEFORE UPDATE ON payment_transactions 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_payment_gateways_updated_at ON payment_gateways;
CREATE TRIGGER update_payment_gateways_updated_at 
  BEFORE UPDATE ON payment_gateways 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_bank_accounts_updated_at ON bank_accounts;
CREATE TRIGGER update_bank_accounts_updated_at 
  BEFORE UPDATE ON bank_accounts 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
