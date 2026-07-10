-- TiniTin White-Label Platform
-- Migration: White-label features — tenant settings, branding, feature flags

-- ============================================================
-- ADD COLUMNS TO tt_tenants
-- ============================================================
ALTER TABLE tt_tenants ADD COLUMN IF NOT EXISTS favicon_url TEXT;
ALTER TABLE tt_tenants ADD COLUMN IF NOT EXISTS domain_verified BOOLEAN DEFAULT false;
ALTER TABLE tt_tenants ADD COLUMN IF NOT EXISTS contact_phone TEXT;
ALTER TABLE tt_tenants ADD COLUMN IF NOT EXISTS contact_email TEXT;
ALTER TABLE tt_tenants ADD COLUMN IF NOT EXISTS contact_address TEXT;
ALTER TABLE tt_tenants ADD COLUMN IF NOT EXISTS social_links JSONB DEFAULT '{}';
ALTER TABLE tt_tenants ADD COLUMN IF NOT EXISTS hours_of_operation JSONB DEFAULT '{}';

-- ============================================================
-- SEED DEFAULT CONFIG (added via migration SQL above)
-- ============================================================
