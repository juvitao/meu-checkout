-- ═══════════════════════════════════════════════════════
-- Lever Checkout — Migration 003
-- Add Stripe fields to merchant_integrations
-- ═══════════════════════════════════════════════════════

ALTER TABLE public.merchant_integrations
ADD COLUMN IF NOT EXISTS stripe_secret_key TEXT,
ADD COLUMN IF NOT EXISTS stripe_webhook_secret TEXT,
ADD COLUMN IF NOT EXISTS preferred_gateway TEXT DEFAULT 'cartpanda';

-- preferred_gateway: 'cartpanda' | 'stripe'
