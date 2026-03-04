-- ═══════════════════════════════════════════════════════
-- Lever Checkout — Migrations 002
-- Merchant Integrations (Shopify + CartPanda)
-- ═══════════════════════════════════════════════════════

-- 1. Create timestamp function if it doesn't exist
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 2. Create the integrations table
CREATE TABLE IF NOT EXISTS public.merchant_integrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Shopify Credentials
  shopify_store_url TEXT,
  shopify_access_token TEXT,
  
  -- CartPanda Credentials
  cartpanda_public_key TEXT,
  cartpanda_secret_key TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT merchant_integrations_user_id_key UNIQUE (user_id)
);

-- 3. Enable RLS
ALTER TABLE public.merchant_integrations ENABLE ROW LEVEL SECURITY;

-- 4. Create Policies for the authenticated merchant
CREATE POLICY "Merchants can view their own integrations"
  ON public.merchant_integrations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Merchants can insert their own integrations"
  ON public.merchant_integrations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Merchants can update their own integrations"
  ON public.merchant_integrations FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Merchants can delete their own integrations"
  ON public.merchant_integrations FOR DELETE
  USING (auth.uid() = user_id);

-- 5. Attach the updated_at trigger
DROP TRIGGER IF EXISTS set_updated_at ON public.merchant_integrations;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.merchant_integrations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
