-- ═══════════════════════════════════════════════════════
-- Lever Checkout — Database Schema (Supabase / PostgreSQL)
-- ═══════════════════════════════════════════════════════

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── Customers ─────────────────────────────────────────
CREATE TABLE customers (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email       TEXT NOT NULL,
  name        TEXT NOT NULL,
  phone       TEXT,
  cpf_cnpj    TEXT,
  
  -- Address (denormalized for simplicity)
  address_cep          TEXT,
  address_street       TEXT,
  address_number       TEXT,
  address_complement   TEXT,
  address_neighborhood TEXT,
  address_city         TEXT,
  address_state        TEXT,
  address_country      TEXT DEFAULT 'BR',
  
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_customers_cpf ON customers(cpf_cnpj);

-- ─── Products ──────────────────────────────────────────
CREATE TABLE products (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            TEXT NOT NULL,
  description     TEXT,
  sku             TEXT NOT NULL UNIQUE,
  price           DECIMAL(10,2) NOT NULL,
  original_price  DECIMAL(10,2),
  image_url       TEXT,
  stock           INT NOT NULL DEFAULT 0,
  active          BOOLEAN DEFAULT TRUE,
  
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_active ON products(active);

-- ─── Checkout Sessions ─────────────────────────────────
CREATE TABLE checkout_sessions (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  status            TEXT NOT NULL DEFAULT 'pending' 
                    CHECK (status IN ('pending','processing','completed','expired','abandoned')),
  customer_id       UUID REFERENCES customers(id),
  
  -- Cart data (JSONB for flexibility)
  items_data        JSONB NOT NULL DEFAULT '[]',
  bumps_data        JSONB DEFAULT '[]',
  
  -- Pricing snapshot
  subtotal          DECIMAL(10,2) NOT NULL DEFAULT 0,
  discount          DECIMAL(10,2) DEFAULT 0,
  shipping_cost     DECIMAL(10,2) DEFAULT 0,
  total             DECIMAL(10,2) NOT NULL DEFAULT 0,
  
  -- Payment selection
  payment_method    TEXT CHECK (payment_method IN ('credit_card','pix','boleto')),
  coupon_code       TEXT,
  
  -- Shipping
  shipping_method   TEXT,
  
  -- Source tracking
  source            TEXT CHECK (source IN ('cartpanda','stripe','hyperswitch','manual')),
  source_order_id   TEXT,
  
  -- Marketing / UTM
  utm_source        TEXT,
  utm_medium        TEXT,
  utm_campaign      TEXT,
  
  -- Request metadata
  ip_address        INET,
  user_agent        TEXT,
  
  -- Timestamps
  expires_at        TIMESTAMPTZ NOT NULL,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_sessions_status ON checkout_sessions(status);
CREATE INDEX idx_sessions_customer ON checkout_sessions(customer_id);
CREATE INDEX idx_sessions_source ON checkout_sessions(source, source_order_id);
CREATE INDEX idx_sessions_expires ON checkout_sessions(expires_at);

-- ─── Orders ────────────────────────────────────────────
CREATE TABLE orders (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id      UUID REFERENCES checkout_sessions(id),
  customer_id     UUID NOT NULL REFERENCES customers(id),
  
  status          TEXT NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending','confirmed','shipped','delivered','cancelled')),
  payment_method  TEXT NOT NULL CHECK (payment_method IN ('credit_card','pix','boleto')),
  
  subtotal        DECIMAL(10,2) NOT NULL,
  discount        DECIMAL(10,2) DEFAULT 0,
  shipping_cost   DECIMAL(10,2) DEFAULT 0,
  total           DECIMAL(10,2) NOT NULL,
  
  notes           TEXT,
  
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_session ON orders(session_id);
CREATE INDEX idx_orders_status ON orders(status);

-- ─── Order Items ───────────────────────────────────────
CREATE TABLE order_items (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id    UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id  UUID NOT NULL REFERENCES products(id),
  quantity    INT NOT NULL DEFAULT 1,
  unit_price  DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  is_bump     BOOLEAN DEFAULT FALSE,
  
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_order_items_order ON order_items(order_id);

-- ─── Payments ──────────────────────────────────────────
CREATE TABLE payments (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id            UUID NOT NULL REFERENCES orders(id),
  
  gateway             TEXT NOT NULL CHECK (gateway IN ('stripe','hyperswitch','manual')),
  gateway_payment_id  TEXT,
  method              TEXT NOT NULL CHECK (method IN ('credit_card','pix','boleto')),
  status              TEXT NOT NULL DEFAULT 'pending'
                      CHECK (status IN ('pending','processing','approved','declined','refunded','cancelled')),
  
  amount              DECIMAL(10,2) NOT NULL,
  currency            TEXT DEFAULT 'BRL',
  installments        INT DEFAULT 1,
  
  pix_qr_code         TEXT,
  pix_expiration      TIMESTAMPTZ,
  
  paid_at             TIMESTAMPTZ,
  metadata            JSONB DEFAULT '{}',
  
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_payments_order ON payments(order_id);
CREATE INDEX idx_payments_gateway ON payments(gateway, gateway_payment_id);
CREATE INDEX idx_payments_status ON payments(status);

-- ─── Webhook Events (Audit Trail) ─────────────────────
CREATE TABLE webhook_events (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  source        TEXT NOT NULL CHECK (source IN ('cartpanda','stripe','hyperswitch','manual')),
  event_type    TEXT NOT NULL,
  payload       JSONB NOT NULL,
  signature     TEXT,
  processed     BOOLEAN DEFAULT FALSE,
  error_message TEXT,
  processed_at  TIMESTAMPTZ,
  
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_webhook_source ON webhook_events(source, event_type);
CREATE INDEX idx_webhook_processed ON webhook_events(processed);

-- ─── Auto-update updated_at trigger ───────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_customers_updated_at
  BEFORE UPDATE ON customers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_sessions_updated_at
  BEFORE UPDATE ON checkout_sessions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_payments_updated_at
  BEFORE UPDATE ON payments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─── RLS Policies (basic — extend per tenant) ─────────
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE checkout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE webhook_events ENABLE ROW LEVEL SECURITY;

-- Allow service role full access (for API routes)
CREATE POLICY "Service role full access" ON customers FOR ALL USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Service role full access" ON products FOR ALL USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Service role full access" ON checkout_sessions FOR ALL USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Service role full access" ON orders FOR ALL USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Service role full access" ON order_items FOR ALL USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Service role full access" ON payments FOR ALL USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Service role full access" ON webhook_events FOR ALL USING (TRUE) WITH CHECK (TRUE);

-- ═══════════════════════════════════════════════════════
-- Seed: Sample products for development
-- ═══════════════════════════════════════════════════════
INSERT INTO products (name, description, sku, price, original_price, stock, active) VALUES
  ('Kit Skincare Premium', 'Kit completo com 5 itens para cuidados com a pele', 'SKC-PREM-001', 297.00, 449.90, 50, true),
  ('Sérum Vitamina C Concentrado', 'Fórmula exclusiva com 20% de Vitamina C pura', 'SER-VITC-001', 89.90, 89.90, 100, true);
