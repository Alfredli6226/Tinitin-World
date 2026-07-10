-- TiniTin White-Label Platform
-- Migration: Core schema with tenant isolation
-- Apply: supabase db push or manual SQL editor

-- ============================================================
-- TENANTS
-- ============================================================
CREATE TABLE tt_tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  domain TEXT,
  logo_url TEXT,
  primary_color TEXT DEFAULT '#FF6B00',
  secondary_color TEXT DEFAULT '#333',
  feature_flags JSONB DEFAULT '{}',
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- ADMIN USERS (shared across tenants, with role per tenant)
-- ============================================================
CREATE TABLE tt_admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  password_hash TEXT NOT NULL,
  role TEXT DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin', 'staff')),
  tenant_ids UUID[] DEFAULT '{}',
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- CONFIG (per-tenant settings)
-- ============================================================
CREATE TABLE tt_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tt_tenants(id) ON DELETE CASCADE,
  key TEXT NOT NULL,
  value JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(tenant_id, key)
);

-- ============================================================
-- TICKET TYPES
-- ============================================================
CREATE TABLE tt_ticket_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tt_tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT,
  min_age INTEGER,
  max_age INTEGER,
  base_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  peak_price DECIMAL(10,2),
  duration_minutes INTEGER DEFAULT 60,
  category TEXT DEFAULT 'general' CHECK (category IN ('toddler', 'kid', 'teen', 'adult', 'senior', 'infant', 'bulk', 'general')),
  requires_guardian BOOLEAN DEFAULT false,
  guardian_free BOOLEAN DEFAULT false,
  max_per_order INTEGER DEFAULT 10,
  active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(tenant_id, slug)
);

-- ============================================================
-- CUSTOMERS
-- ============================================================
CREATE TABLE tt_customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tt_tenants(id) ON DELETE CASCADE,
  email TEXT,
  phone TEXT,
  name TEXT NOT NULL,
  child_name TEXT,
  child_dob DATE,
  notes TEXT,
  tags TEXT[] DEFAULT '{}',
  total_visits INTEGER DEFAULT 0,
  last_visit_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- ORDERS
-- ============================================================
CREATE TABLE tt_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tt_tenants(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES tt_customers(id),
  order_number TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled', 'refunded')),
  subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
  discount_amount DECIMAL(10,2) DEFAULT 0,
  tax_amount DECIMAL(10,2) DEFAULT 0,
  total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  payment_method TEXT,
  payment_status TEXT DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid', 'refunded', 'partial')),
  visit_date DATE,
  visit_time TIME,
  notes TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(tenant_id, order_number)
);

-- ============================================================
-- ORDER ITEMS
-- ============================================================
CREATE TABLE tt_order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES tt_orders(id) ON DELETE CASCADE,
  ticket_type_id UUID REFERENCES tt_ticket_types(id),
  package_id UUID,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  item_type TEXT DEFAULT 'ticket' CHECK (item_type IN ('ticket', 'package', 'addon')),
  item_name TEXT,
  metadata JSONB DEFAULT '{}'
);

-- ============================================================
-- QR ADMISSIONS
-- ============================================================
CREATE TABLE tt_qr_admissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tt_tenants(id) ON DELETE CASCADE,
  order_id UUID REFERENCES tt_orders(id),
  order_item_id UUID REFERENCES tt_order_items(id),
  qr_code TEXT NOT NULL UNIQUE,
  visitor_name TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'used', 'expired', 'cancelled')),
  used_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  max_uses INTEGER DEFAULT 1,
  use_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- PROMOTIONS
-- ============================================================
CREATE TABLE tt_promotions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tt_tenants(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  description TEXT,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed', 'bogo')),
  discount_value DECIMAL(10,2) NOT NULL DEFAULT 0,
  min_purchase DECIMAL(10,2) DEFAULT 0,
  max_discount DECIMAL(10,2),
  usage_limit INTEGER,
  used_count INTEGER DEFAULT 0,
  valid_from TIMESTAMPTZ NOT NULL,
  valid_until TIMESTAMPTZ NOT NULL,
  applicable_ticket_types UUID[] DEFAULT '{}',
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(tenant_id, code)
);

-- ============================================================
-- PACKAGES
-- ============================================================
CREATE TABLE tt_packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tt_tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  duration_days INTEGER,
  max_visits INTEGER,
  includes_guardian BOOLEAN DEFAULT false,
  ticket_types_included UUID[] DEFAULT '{}',
  active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(tenant_id, slug)
);

-- ============================================================
-- PAYMENT TRANSACTIONS
-- ============================================================
CREATE TABLE tt_payment_txns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tt_tenants(id) ON DELETE CASCADE,
  order_id UUID REFERENCES tt_orders(id),
  gateway TEXT NOT NULL DEFAULT 'cash',
  gateway_txn_id TEXT,
  amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  currency TEXT DEFAULT 'MYR',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'success', 'failed', 'refunded')),
  gateway_response JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- CONTENT BLOCKS (CMS)
-- ============================================================
CREATE TABLE tt_content_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tt_tenants(id) ON DELETE CASCADE,
  block_key TEXT NOT NULL,
  title TEXT,
  content TEXT,
  content_type TEXT DEFAULT 'html' CHECK (content_type IN ('html', 'markdown', 'text', 'json')),
  image_url TEXT,
  sort_order INTEGER DEFAULT 0,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(tenant_id, block_key)
);

-- ============================================================
-- MEMBERSHIPS
-- ============================================================
CREATE TABLE tt_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tt_tenants(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES tt_customers(id),
  package_id UUID REFERENCES tt_packages(id),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  visits_remaining INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled', 'paused')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- VOUCHERS
-- ============================================================
CREATE TABLE tt_vouchers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tt_tenants(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  value DECIMAL(10,2) NOT NULL DEFAULT 0,
  voucher_type TEXT DEFAULT 'amount' CHECK (voucher_type IN ('amount', 'percentage', 'free_item')),
  customer_id UUID REFERENCES tt_customers(id),
  order_id UUID REFERENCES tt_orders(id),
  expires_at TIMESTAMPTZ,
  used_at TIMESTAMPTZ,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'used', 'expired')),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(tenant_id, code)
);

-- ============================================================
-- CLASSES (scheduled events/sessions)
-- ============================================================
CREATE TABLE tt_classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tt_tenants(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  instructor TEXT,
  capacity INTEGER DEFAULT 20,
  enrolled INTEGER DEFAULT 0,
  price DECIMAL(10,2) DEFAULT 0,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  recurrence TEXT CHECK (recurrence IN ('none', 'daily', 'weekly', 'monthly')),
  location TEXT,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_tt_ticket_types_tenant ON tt_ticket_types(tenant_id);
CREATE INDEX idx_tt_customers_tenant ON tt_customers(tenant_id);
CREATE INDEX idx_tt_orders_tenant ON tt_orders(tenant_id);
CREATE INDEX idx_tt_orders_customer ON tt_orders(customer_id);
CREATE INDEX idx_tt_orders_date ON tt_orders(visit_date);
CREATE INDEX idx_tt_order_items_order ON tt_order_items(order_id);
CREATE INDEX idx_tt_qr_admissions_tenant ON tt_qr_admissions(tenant_id);
CREATE INDEX idx_tt_qr_admissions_order ON tt_qr_admissions(order_id);
CREATE INDEX idx_tt_promotions_tenant ON tt_promotions(tenant_id);
CREATE INDEX idx_tt_promotions_code ON tt_promotions(code);
CREATE INDEX idx_tt_packages_tenant ON tt_packages(tenant_id);
CREATE INDEX idx_tt_payment_txns_tenant ON tt_payment_txns(tenant_id);
CREATE INDEX idx_tt_payment_txns_order ON tt_payment_txns(order_id);
CREATE INDEX idx_tt_content_blocks_tenant ON tt_content_blocks(tenant_id);
CREATE INDEX idx_tt_memberships_tenant ON tt_memberships(tenant_id);
CREATE INDEX idx_tt_memberships_customer ON tt_memberships(customer_id);
CREATE INDEX idx_tt_vouchers_tenant ON tt_vouchers(tenant_id);
CREATE INDEX idx_tt_vouchers_code ON tt_vouchers(code);
CREATE INDEX idx_tt_classes_tenant ON tt_classes(tenant_id);
CREATE INDEX idx_tt_classes_time ON tt_classes(start_time);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE tt_tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE tt_admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE tt_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE tt_ticket_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE tt_customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE tt_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE tt_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE tt_qr_admissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE tt_promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE tt_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE tt_payment_txns ENABLE ROW LEVEL SECURITY;
ALTER TABLE tt_content_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE tt_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE tt_vouchers ENABLE ROW LEVEL SECURITY;
ALTER TABLE tt_classes ENABLE ROW LEVEL SECURITY;

-- Public read policies (anonymous can read active data)
CREATE POLICY "Allow public read active tenants" ON tt_tenants FOR SELECT USING (active = true);
CREATE POLICY "Allow public read active ticket types" ON tt_ticket_types FOR SELECT USING (active = true);
CREATE POLICY "Allow public read active packages" ON tt_packages FOR SELECT USING (active = true);
CREATE POLICY "Allow public read active promotions" ON tt_promotions FOR SELECT USING (active = true);
CREATE POLICY "Allow public read active content blocks" ON tt_content_blocks FOR SELECT USING (active = true);
CREATE POLICY "Allow public read active classes" ON tt_classes FOR SELECT USING (active = true);

-- Service role policies (full access)
-- These are implicit via service_role/supabase_admin bypassing RLS, but adding explicit policies
-- for documentation and future use with custom claims.

-- ============================================================
-- SEED DATA
-- ============================================================

-- Tenant: TiniTin Town
INSERT INTO tt_tenants (id, name, slug, domain, logo_url, primary_color, secondary_color, feature_flags)
VALUES (
  gen_random_uuid(),
  'TiniTin Town',
  'tinitin-town',
  NULL,
  NULL,
  '#FF6B00',
  '#333',
  '{"membership": true, "vouchers": false, "classes": false}'::jsonb
);

-- Admin user: alfredli@hmadigital.asia / 123456
-- Password hash generated with bcryptjs (cost 12): $2b$12$9PytofeNZR5IYCCQ0z6lpOBh91Lm4cvEbBaQSx4lALAKnpQe5tdQm
INSERT INTO tt_admin_users (email, name, password_hash, role, tenant_ids)
VALUES (
  'alfredli@hmadigital.asia',
  'Alfred Li',
  '$2b$12$9PytofeNZR5IYCCQ0z6lpOBh91Lm4cvEbBaQSx4lALAKnpQe5tdQm',
  'super_admin',
  ARRAY[(SELECT id FROM tt_tenants WHERE slug = 'tinitin-town')]
);

-- Sample ticket types
INSERT INTO tt_ticket_types (tenant_id, name, slug, description, min_age, max_age, base_price, category, sort_order)
SELECT id, 'Infant', 'infant', '0-1 years old, free entry', 0, 1, 0, 'infant', 0 FROM tt_tenants WHERE slug = 'tinitin-town'
UNION ALL
SELECT id, 'Toddler', 'toddler', '2-4 years old', 2, 4, 25, 'toddler', 1 FROM tt_tenants WHERE slug = 'tinitin-town'
UNION ALL
SELECT id, 'Kid', 'kid', '5-12 years old', 5, 12, 35, 'kid', 2 FROM tt_tenants WHERE slug = 'tinitin-town'
UNION ALL
SELECT id, 'Teen', 'teen', '13-17 years old', 13, 17, 30, 'teen', 3 FROM tt_tenants WHERE slug = 'tinitin-town'
UNION ALL
SELECT id, 'Adult', 'adult', '18-59 years old', 18, 59, 15, 'adult', 4 FROM tt_tenants WHERE slug = 'tinitin-town'
UNION ALL
SELECT id, 'Senior', 'senior', '60+ years old', 60, 120, 10, 'senior', 5 FROM tt_tenants WHERE slug = 'tinitin-town'
UNION ALL
SELECT id, 'Bulk (10 Sessions)', 'bulk-10', '10 sessions bulk package', NULL, NULL, 250, 'bulk', 6 FROM tt_tenants WHERE slug = 'tinitin-town';
