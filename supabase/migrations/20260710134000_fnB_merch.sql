-- TiniTin White-Label Platform
-- Migration: F&B Menu & Merchandise system
-- Apply: supabase db push or manual SQL editor

-- ============================================================
-- MENU ITEMS (F&B)
-- ============================================================
CREATE TABLE IF NOT EXISTS tt_menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tt_tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  category TEXT NOT NULL CHECK (category IN ('food','beverages','snacks','combos')),
  image_url TEXT,
  active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- MERCH ITEMS
-- ============================================================
CREATE TABLE IF NOT EXISTS tt_merch_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tt_tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  category TEXT NOT NULL,
  image_url TEXT,
  stock INTEGER DEFAULT 0,
  active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- ALTER ORDER ITEMS to support F&B and merch references
-- ============================================================
ALTER TABLE tt_order_items ADD COLUMN IF NOT EXISTS menu_item_id UUID REFERENCES tt_menu_items(id) ON DELETE SET NULL;
ALTER TABLE tt_order_items ADD COLUMN IF NOT EXISTS merch_item_id UUID REFERENCES tt_merch_items(id) ON DELETE SET NULL;

-- Update item_type check constraint to include new types
ALTER TABLE tt_order_items DROP CONSTRAINT IF EXISTS tt_order_items_item_type_check;
ALTER TABLE tt_order_items ADD CONSTRAINT tt_order_items_item_type_check
  CHECK (item_type IN ('ticket', 'package', 'addon', 'food', 'beverage', 'snack', 'combo', 'merch'));

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_tt_menu_items_tenant ON tt_menu_items(tenant_id);
CREATE INDEX IF NOT EXISTS tt_menu_items_category_idx ON tt_menu_items(category);
CREATE INDEX IF NOT EXISTS idx_tt_merch_items_tenant ON tt_merch_items(tenant_id);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE tt_menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE tt_merch_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read active menu items" ON tt_menu_items
  FOR SELECT USING (active = true);
CREATE POLICY "Allow public read active merch items" ON tt_merch_items
  FOR SELECT USING (active = true);

-- ============================================================
-- SEED DATA: Menu items for TiniTin Town
-- ============================================================
WITH t AS (SELECT id FROM tt_tenants WHERE slug = 'tinitin-town')
INSERT INTO tt_menu_items (tenant_id, name, description, price, category, image_url, sort_order)
SELECT t.id, 'Chicken Nuggets & Chips', 'Crispy chicken nuggets served with golden fries and ketchup', 8.90, 'food', NULL, 1 FROM t
UNION ALL
SELECT t.id, 'Mini Pizza', 'Mini cheese pizza with tomato sauce — perfect for little ones', 9.90, 'food', NULL, 2 FROM t
UNION ALL
SELECT t.id, 'Nasi Lemak Junior', 'Mini portion of fragrant coconut rice with sambal, egg, and anchovies', 7.90, 'food', NULL, 3 FROM t
UNION ALL
SELECT t.id, 'Spaghetti Bolognese', 'Classic spaghetti with minced beef bolognese sauce and parmesan', 10.90, 'food', NULL, 4 FROM t
UNION ALL
SELECT t.id, 'Fish & Chips', 'Beer-battered fish fillet with thick-cut chips and tartar sauce', 11.90, 'food', NULL, 5 FROM t
UNION ALL
SELECT t.id, 'Fresh Orange Juice', 'Freshly squeezed orange juice — no added sugar', 5.90, 'beverages', NULL, 1 FROM t
UNION ALL
SELECT t.id, 'Mango Smoothie', 'Creamy mango smoothie made with real mango and yogurt', 7.90, 'beverages', NULL, 2 FROM t
UNION ALL
SELECT t.id, 'Chocolate Milkshake', 'Rich and creamy chocolate milkshake topped with whipped cream', 8.90, 'beverages', NULL, 3 FROM t
UNION ALL
SELECT t.id, 'Mineral Water', 'Pure drinking water 500ml', 2.50, 'beverages', NULL, 4 FROM t
UNION ALL
SELECT t.id, 'Iced Lemon Tea', 'Refreshing homemade iced lemon tea', 4.50, 'beverages', NULL, 5 FROM t
UNION ALL
SELECT t.id, 'French Fries', 'Golden crispy french fries with choice of ketchup or mayo', 5.90, 'snacks', NULL, 1 FROM t
UNION ALL
SELECT t.id, 'Chicken Popcorn', 'Bite-sized crispy chicken popcorn', 6.90, 'snacks', NULL, 2 FROM t
UNION ALL
SELECT t.id, 'Ice Cream Cup', 'Creamy vanilla ice cream cup with chocolate drizzle', 4.50, 'snacks', NULL, 3 FROM t
UNION ALL
SELECT t.id, 'Fruit Platter', 'Assorted fresh seasonal fruits', 7.50, 'snacks', NULL, 4 FROM t
UNION ALL
SELECT t.id, 'Fun Pack Combo', 'Chicken nuggets + fries + juice + ice cream — great value!', 18.90, 'combos', NULL, 1 FROM t
UNION ALL
SELECT t.id, 'Family Feast', '2 pizzas + 4 nuggets + 4 fries + 4 drinks — feeds a family of 4', 49.90, 'combos', NULL, 2 FROM t
UNION ALL
SELECT t.id, 'Play & Eat Bundle', '1 kid ticket + 1 kids meal + 1 juice', 35.00, 'combos', NULL, 3 FROM t;

-- ============================================================
-- SEED DATA: Merch items for TiniTin Town
-- ============================================================
WITH t AS (SELECT id FROM tt_tenants WHERE slug = 'tinitin-town')
INSERT INTO tt_merch_items (tenant_id, name, description, price, category, image_url, stock, sort_order)
SELECT t.id, 'TiniTin T-Shirt', 'Official TiniTin cotton t-shirt (Blue)', 29.90, 'apparel', NULL, 50, 1 FROM t
UNION ALL
SELECT t.id, 'TiniTin Cap', 'Adjustable baseball cap with TiniTin logo', 19.90, 'apparel', NULL, 30, 2 FROM t
UNION ALL
SELECT t.id, 'TiniTin Water Bottle', 'BPA-free 500ml water bottle with sippy lid', 15.90, 'accessories', NULL, 40, 3 FROM t
UNION ALL
SELECT t.id, 'TiniTin Sticker Pack', 'Set of 10 colourful TiniTin stickers', 4.90, 'toys', NULL, 100, 4 FROM t
UNION ALL
SELECT t.id, 'TiniTin Plush Toy', 'Soft and huggable TiniTin mascot plush', 34.90, 'toys', NULL, 20, 5 FROM t
UNION ALL
SELECT t.id, 'TiniTin Socks (Pair)', 'Fun TiniTin printed crew socks', 9.90, 'apparel', NULL, 60, 6 FROM t;
