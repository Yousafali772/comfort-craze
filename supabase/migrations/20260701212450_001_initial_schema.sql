/*
# Comfort Craze E-commerce Schema

This migration creates the complete database schema for a luxury furniture e-commerce platform.

## Tables Created:

1. **profiles** - User profile data extending auth.users
   - id (uuid, primary key, references auth.users)
   - full_name, phone, avatar_url
   - role (customer/admin)
   - created_at, updated_at

2. **categories** - Product categories
   - id (uuid, primary key)
   - name, slug, description, image_url
   - parent_id (self-referencing for subcategories)
   - display_order, is_active

3. **products** - Main product catalog
   - id (uuid, primary key)
   - name, slug, sku, description
   - price, sale_price, cost_price
   - images (jsonb array), primary_image
   - category_id, featured, best_seller, new_arrival
   - stock_quantity, low_stock_threshold
   - specifications (jsonb), dimensions (jsonb)
   - material, fabric, foam_type, wood_type
   - warranty_years, delivery_days
   - is_active, is_customizable
   - avg_rating, review_count

4. **product_variants** - Size/color variants
   - id, product_id, name, sku
   - price_adjustment, stock_quantity
   - attributes (jsonb)

5. **orders** - Customer orders
   - id, user_id, order_number
   - status, payment_status, payment_method
   - subtotal, tax, shipping, discount, total
   - coupon_id
   - shipping_address, billing_address (jsonb)
   - notes, tracking_number
   - delivered_at

6. **order_items** - Items within orders
   - id, order_id, product_id, variant_id
   - quantity, unit_price, total_price
   - customization_details (jsonb)
   - is_custom_order

7. **customization_requests** - Custom sofa orders
   - id, user_id, product_id, order_id (nullable)
   - sofa_type, dimensions (jsonb)
   - fabric_type, fabric_color
   - foam_type, leg_type, stitching_style, cushion_style
   - extra_features (jsonb array)
   - special_instructions, reference_image_url
   - estimated_price, status
   - admin_notes

8. **reviews** - Product reviews
   - id, user_id, product_id, order_id
   - rating, title, content
   - images (jsonb array)
   - is_verified_purchase, is_approved

9. **wishlist** - User wishlists
   - id, user_id, product_id
   - created_at

10. **coupons** - Discount coupons
    - id, code, type (percentage/fixed)
    - value, min_order_amount, max_discount
    - usage_limit, used_count
    - valid_from, valid_until, is_active

11. **blogs** - Blog posts
    - id, title, slug, excerpt, content
    - featured_image, author_id
    - category, tags (jsonb array)
    - is_published, published_at
    - view_count, meta_title, meta_description

12. **contact_messages** - Contact form submissions
    - id, name, email, phone
    - subject, message
    - status, replied_at

13. **newsletter_subscribers** - Newsletter signups
    - id, email, is_active
    - subscribed_at, unsubscribed_at

14. **addresses** - Saved user addresses
    - id, user_id
    - type (home/work/other)
    - is_default_shipping, is_default_billing
    - full_name, phone
    - address_line1, address_line2
    - city, state, postal_code, country
    - landmark

15. **cart_items** - Shopping cart
    - id, user_id, product_id, variant_id
    - quantity, customization_details (jsonb)
    - is_custom_item

## Security:
- RLS enabled on all tables
- Owner-scoped policies for user data (profiles, orders, wishlist, cart, addresses, customization_requests)
- Public read for products, categories, blogs
- Admin full access on all tables via service role
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  phone text,
  avatar_url text,
  role text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
CREATE POLICY "profiles_select_own" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text,
  image_url text,
  parent_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  display_order int DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "categories_read_public" ON categories;
CREATE POLICY "categories_read_public" ON categories FOR SELECT
  TO anon, authenticated USING (true);

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  sku text UNIQUE,
  description text,
  short_description text,
  price decimal(12,2) NOT NULL,
  sale_price decimal(12,2),
  cost_price decimal(12,2),
  images jsonb DEFAULT '[]',
  primary_image text,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  featured boolean DEFAULT false,
  best_seller boolean DEFAULT false,
  new_arrival boolean DEFAULT false,
  stock_quantity int DEFAULT 0,
  low_stock_threshold int DEFAULT 5,
  specifications jsonb DEFAULT '{}',
  dimensions jsonb DEFAULT '{"width": 0, "height": 0, "depth": 0, "seat_height": 0, "unit": "cm"}',
  material text,
  fabric text,
  foam_type text,
  wood_type text,
  warranty_years int DEFAULT 10,
  delivery_days int DEFAULT 21,
  is_active boolean DEFAULT true,
  is_customizable boolean DEFAULT true,
  avg_rating decimal(3,2) DEFAULT 0,
  review_count int DEFAULT 0,
  seo_title text,
  seo_description text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "products_read_public" ON products;
CREATE POLICY "products_read_public" ON products FOR SELECT
  TO anon, authenticated USING (is_active = true);

-- Product variants table
CREATE TABLE IF NOT EXISTS product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name text NOT NULL,
  sku text UNIQUE,
  price_adjustment decimal(12,2) DEFAULT 0,
  stock_quantity int DEFAULT 0,
  attributes jsonb DEFAULT '{}',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "variants_read_public" ON product_variants;
CREATE POLICY "variants_read_public" ON product_variants FOR SELECT
  TO anon, authenticated USING (true);

-- Addresses table
CREATE TABLE IF NOT EXISTS addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  type text DEFAULT 'home' CHECK (type IN ('home', 'work', 'other')),
  is_default_shipping boolean DEFAULT false,
  is_default_billing boolean DEFAULT false,
  full_name text NOT NULL,
  phone text NOT NULL,
  address_line1 text NOT NULL,
  address_line2 text,
  city text NOT NULL,
  state text NOT NULL,
  postal_code text NOT NULL,
  country text DEFAULT 'India',
  landmark text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "addresses_select_own" ON addresses;
CREATE POLICY "addresses_select_own" ON addresses FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "addresses_insert_own" ON addresses;
CREATE POLICY "addresses_insert_own" ON addresses FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "addresses_update_own" ON addresses;
CREATE POLICY "addresses_update_own" ON addresses FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "addresses_delete_own" ON addresses;
CREATE POLICY "addresses_delete_own" ON addresses FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  order_number text UNIQUE NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')),
  payment_status text DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  payment_method text CHECK (payment_method IN ('stripe', 'cod', 'bank_transfer')),
  stripe_payment_intent_id text,
  subtotal decimal(12,2) NOT NULL,
  tax decimal(12,2) DEFAULT 0,
  shipping decimal(12,2) DEFAULT 0,
  discount decimal(12,2) DEFAULT 0,
  total decimal(12,2) NOT NULL,
  coupon_id uuid,
  shipping_address jsonb NOT NULL,
  billing_address jsonb,
  notes text,
  tracking_number text,
  delivered_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "orders_select_own" ON orders;
CREATE POLICY "orders_select_own" ON orders FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "orders_insert_own" ON orders;
CREATE POLICY "orders_insert_own" ON orders FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "orders_update_own" ON orders;
CREATE POLICY "orders_update_own" ON orders FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Order items table
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  variant_id uuid REFERENCES product_variants(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  product_image text,
  quantity int NOT NULL CHECK (quantity > 0),
  unit_price decimal(12,2) NOT NULL,
  total_price decimal(12,2) NOT NULL,
  customization_details jsonb,
  is_custom_order boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "order_items_select_own" ON order_items;
CREATE POLICY "order_items_select_own" ON order_items FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "order_items_insert_own" ON order_items;
CREATE POLICY "order_items_insert_own" ON order_items FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
  );

-- Customization requests table
CREATE TABLE IF NOT EXISTS customization_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  order_id uuid REFERENCES orders(id) ON DELETE SET NULL,
  sofa_type text,
  dimensions jsonb DEFAULT '{"width": 200, "height": 85, "depth": 90, "unit": "cm"}',
  fabric_type text,
  fabric_color text,
  foam_type text,
  leg_type text,
  stitching_style text,
  cushion_style text,
  extra_features jsonb DEFAULT '[]',
  special_instructions text,
  reference_image_url text,
  estimated_price decimal(12,2),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'quoted', 'confirmed', 'in_production', 'completed', 'cancelled')),
  admin_notes text,
  quoted_price decimal(12,2),
  lead_time_days int,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE customization_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "customization_select_own" ON customization_requests;
CREATE POLICY "customization_select_own" ON customization_requests FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "customization_insert_own" ON customization_requests;
CREATE POLICY "customization_insert_own" ON customization_requests FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "customization_update_own" ON customization_requests;
CREATE POLICY "customization_update_own" ON customization_requests FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  order_id uuid REFERENCES orders(id) ON DELETE SET NULL,
  rating int NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title text,
  content text,
  images jsonb DEFAULT '[]',
  is_verified_purchase boolean DEFAULT false,
  is_approved boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "reviews_read_approved" ON reviews;
CREATE POLICY "reviews_read_approved" ON reviews FOR SELECT
  TO anon, authenticated USING (is_approved = true OR auth.uid() = user_id);

DROP POLICY IF EXISTS "reviews_insert_own" ON reviews;
CREATE POLICY "reviews_insert_own" ON reviews FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "reviews_update_own" ON reviews;
CREATE POLICY "reviews_update_own" ON reviews FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Wishlist table
CREATE TABLE IF NOT EXISTS wishlist (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, product_id)
);

ALTER TABLE wishlist ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "wishlist_select_own" ON wishlist;
CREATE POLICY "wishlist_select_own" ON wishlist FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "wishlist_insert_own" ON wishlist;
CREATE POLICY "wishlist_insert_own" ON wishlist FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "wishlist_delete_own" ON wishlist;
CREATE POLICY "wishlist_delete_own" ON wishlist FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Cart items table
CREATE TABLE IF NOT EXISTS cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id uuid REFERENCES product_variants(id) ON DELETE SET NULL,
  quantity int NOT NULL DEFAULT 1 CHECK (quantity > 0),
  customization_details jsonb,
  is_custom_item boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, product_id, variant_id)
);

ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "cart_select_own" ON cart_items;
CREATE POLICY "cart_select_own" ON cart_items FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "cart_insert_own" ON cart_items;
CREATE POLICY "cart_insert_own" ON cart_items FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "cart_update_own" ON cart_items;
CREATE POLICY "cart_update_own" ON cart_items FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "cart_delete_own" ON cart_items;
CREATE POLICY "cart_delete_own" ON cart_items FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Coupons table
CREATE TABLE IF NOT EXISTS coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  type text NOT NULL CHECK (type IN ('percentage', 'fixed')),
  value decimal(12,2) NOT NULL,
  min_order_amount decimal(12,2) DEFAULT 0,
  max_discount decimal(12,2),
  usage_limit int,
  used_count int DEFAULT 0,
  valid_from timestamptz NOT NULL,
  valid_until timestamptz NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "coupons_read_active" ON coupons;
CREATE POLICY "coupons_read_active" ON coupons FOR SELECT
  TO anon, authenticated USING (is_active = true);

-- Blogs table
CREATE TABLE IF NOT EXISTS blogs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  excerpt text,
  content text,
  featured_image text,
  author_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  author_name text,
  category text,
  tags jsonb DEFAULT '[]',
  is_published boolean DEFAULT false,
  published_at timestamptz,
  view_count int DEFAULT 0,
  seo_title text,
  seo_description text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE blogs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "blogs_read_published" ON blogs;
CREATE POLICY "blogs_read_published" ON blogs FOR SELECT
  TO anon, authenticated USING (is_published = true);

-- Contact messages table
CREATE TABLE IF NOT EXISTS contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  subject text,
  message text NOT NULL,
  status text DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied', 'archived')),
  replied_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "contact_insert_public" ON contact_messages;
CREATE POLICY "contact_insert_public" ON contact_messages FOR INSERT
  TO anon, authenticated WITH CHECK (true);

-- Newsletter subscribers table
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  is_active boolean DEFAULT true,
  subscribed_at timestamptz DEFAULT now(),
  unsubscribed_at timestamptz
);

ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "newsletter_insert_public" ON newsletter_subscribers;
CREATE POLICY "newsletter_insert_public" ON newsletter_subscribers FOR INSERT
  TO anon, authenticated WITH CHECK (true);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_featured ON products(featured) WHERE featured = true;
CREATE INDEX IF NOT EXISTS idx_products_best_seller ON products(best_seller) WHERE best_seller = true;
CREATE INDEX IF NOT EXISTS idx_products_new_arrival ON products(new_arrival) WHERE new_arrival = true;
CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_cart_user ON cart_items(user_id);
CREATE INDEX IF NOT EXISTS idx_wishlist_user ON wishlist(user_id);
CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_blogs_published ON blogs(is_published) WHERE is_published = true;

-- Function to generate order number
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS text AS $$
DECLARE
  seq_num int;
  order_num text;
BEGIN
  seq_num := nextval('order_sequence');
  order_num := 'CC-' || to_char(now(), 'YYYYMM') || '-' || lpad(seq_num::text, 5, '0');
  RETURN order_num;
END;
$$ LANGUAGE plpgsql;

-- Create sequence for order numbers
CREATE SEQUENCE IF NOT EXISTS order_sequence START 1;

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers for updated_at
DO $$
DECLARE
  t text;
BEGIN
  FOR t IN SELECT unnest(array['profiles', 'products', 'categories', 'orders', 'addresses', 'customization_requests', 'reviews', 'coupons', 'blogs', 'cart_items'])
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS update_%s_updated_at ON %s', t, t);
    EXECUTE format('CREATE TRIGGER update_%s_updated_at BEFORE UPDATE ON %s FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()', t, t);
  END LOOP;
END;
$$;

-- Insert default categories
INSERT INTO categories (name, slug, description, display_order) VALUES
('Luxury Sofas', 'luxury-sofas', 'Premium handcrafted luxury sofas for elegant living spaces', 1),
('L Shape Sofas', 'l-shape-sofas', 'Contemporary L-shaped sectional sofas', 2),
('Corner Sofas', 'corner-sofas', 'Space-efficient corner seating solutions', 3),
('Chesterfield', 'chesterfield', 'Classic Chesterfield sofas with tufted elegance', 4),
('Sectional Sofas', 'sectional-sofas', 'Modular sectional sofas for versatile arrangements', 5),
('Recliner Sofas', 'recliner-sofas', 'Comfortable reclining sofas with premium mechanisms', 6),
('Office Sofas', 'office-sofas', 'Professional sofas designed for corporate environments', 7),
('Wooden Sofas', 'wooden-sofas', 'Solid wood frame sofas with timeless appeal', 8),
('Custom Sofas', 'custom-sofas', 'Fully customizable sofas made to your specifications', 9)
ON CONFLICT (slug) DO NOTHING;

-- Insert sample products
INSERT INTO products (name, slug, sku, description, short_description, price, sale_price, primary_image, images, category_id, featured, best_seller, new_arrival, stock_quantity, material, fabric, foam_type, wood_type, warranty_years, delivery_days, specifications, dimensions, seo_title, seo_description) VALUES
('The Buckingham Luxury 3-Seater', 'buckingham-luxury-3-seater', 'CC-BUK-001', 
'The Buckingham represents the pinnacle of luxury sofa craftsmanship. Each piece is meticulously handcrafted by master artisans using only the finest materials. The deep button tufting and rolled arms create an aura of timeless elegance that transforms any living space into a showcase of sophistication.',
'Handcrafted luxury 3-seater sofa with deep button tufting and premium velvet upholstery.',
299999, 249999,
'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1200',
'["https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1200", "https://images.pexels.com/photos/1866145/pexels-photo-1866145.jpeg?auto=compress&cs=tinysrgb&w=1200", "https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=1200"]',
(SELECT id FROM categories WHERE slug = 'luxury-sofas'),
true, true, false, 15, 'Premium Hardwood', 'Italian Velvet', 'High-Density Memory Foam', 'Solid Oak', 10, 21,
'{"weight_capacity": "300 kg per seat", "seat_depth": "60 cm", "back_height": "75 cm", "assembly": "Professional installation included"}',
'{"width": 220, "height": 85, "depth": 95, "seat_height": 45, "unit": "cm"}',
'Buckingham Luxury 3-Seater Sofa | Comfort Craze',
'Shop the Buckingham luxury 3-seater sofa. Handcrafted with Italian velvet and solid oak frame. 10-year warranty included.'
),

('The Westminster L-Shape Sectional', 'westminster-l-shape', 'CC-WSR-001',
'The Westminster L-Shape sectional combines contemporary design with ultimate comfort. Perfect for modern homes, this modular masterpiece features premium leather upholstery and a robust hardwood frame. The configurable design allows you to adapt it to your space.',
'Premium L-shaped sectional sofa with Italian leather and modular configuration.',
459999, 399999,
'https://images.pexels.com/photos/1866145/pexels-photo-1866145.jpeg?auto=compress&cs=tinysrgb&w=1200',
'["https://images.pexels.com/photos/1866145/pexels-photo-1866145.jpeg?auto=compress&cs=tinysrgb&w=1200", "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1200", "https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=1200"]',
(SELECT id FROM categories WHERE slug = 'l-shape-sofas'),
true, true, true, 8, 'Solid Teak', 'Italian Full-Grain Leather', 'Premium HR Foam', 'Solid Teak', 10, 28,
'{"weight_capacity": "150 kg per seat", "seat_depth": "55 cm", "back_height": "70 cm", "modular": true}',
'{"width": 320, "height": 80, "depth": 180, "seat_height": 43, "unit": "cm"}',
'Westminster L-Shape Sectional | Comfort Craze',
'Explore the Westminster L-Shape sectional sofa Italian leather and modular design.'
),

('The Victorian Chesterfield', 'victorian-chesterfield', 'CC-VIC-001',
'A masterpiece of traditional craftsmanship, The Victorian Chesterfield features the iconic deep button tufting, elegant rolled arms, and rich burgundy leather. Each sofa is crafted using time-honored techniques passed down through generations of artisans.',
'Classic Chesterfield sofa with deep button tufting and genuine leather in rich burgundy.',
349999, NULL,
'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=1200',
'["https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=1200", "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1200", "https://images.pexels.com/photos/1866145/pexels-photo-1866145.jpeg?auto=compress&cs=tinysrgb&w=1200"]',
(SELECT id FROM categories WHERE slug = 'chesterfield'),
true, true, false, 10, 'Kiln-Dried Hardwood', 'Genuine Aniline Leather', 'Pocket Spring + Foam', 'Solid Mahogany', 15, 28,
'{"weight_capacity": "280 kg per seat", "seat_depth": "58 cm", "back_height": "78 cm", "tufting": "Hand-finished diamond pattern"}',
'{"width": 210, "height": "82", "depth": 92, "seat_height": 44, "unit": "cm"}',
'Victorian Chesterfield Sofa | Comfort Craze',
'Shop the Victorian Chesterfield sofa with genuine leather and hand-tufted diamond pattern.'
),

('The Modern Edge Sectional', 'modern-edge-sectional', 'CC-MDE-001',
'The Modern Edge sectional represents cutting-edge contemporary design. Clean lines, premium bouclé fabric, and a low-profile silhouette create an sophisticated piece perfect for urban living. The modular design allows endless configurations.',
'Contemporary modular sectional with bouclé fabric and clean minimalist design.',
379999, 349999,
'https://images.pexels.com/photos/2089698/pexels-photo-2089698.jpeg?auto=compress&cs=tinysrgb&w=1200',
'["https://images.pexels.com/photos/2089698/pexels-photo-2089698.jpeg?auto=compress&cs=tinysrgb&w=1200", "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1200", "https://images.pexels.com/photos/1866145/pexels-photo-1866145.jpeg?auto=compress&cs=tinysrgb&w=1200"]',
(SELECT id FROM categories WHERE slug = 'sectional-sofas'),
true, false, true, 12, 'Engineered Hardwood', 'Premium Bouclé', 'Multi-Density Foam', 'Powder-Coated Steel', 10, 21,
'{"weight_capacity": "140 kg per seat", "seat_depth": "52 cm", "back_height": "65 cm", "modular": true}',
'{"width": 400, "height": 72, "depth": 200, "seat_height": 40, "unit": "cm"}',
'Modern Edge Sectional Sofa | Comfort Craze',
'Discover the Modern Edge sectional with bouclé fabric and modular design.'
),

('The Executive Recliner Sofa', 'executive-recliner', 'CC-EXR-001',
'The Executive Recliner sofa combines luxury with relaxation. Features three independent reclining seats, each with adjustable headrests and lumbar support. Premium top-grain leather and whisper-quiet motors ensure an exceptional lounging experience.',
'Premium 3-seater recliner sofa with independent motors and adjustable headrests.',
449999, 399999,
'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1200',
'["https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1200", "https://images.pexels.com/photos/1866145/pexels-photo-1866145.jpeg?auto=compress&cs=tinysrgb&w=1200", "https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=1200"]',
(SELECT id FROM categories WHERE slug = 'recliner-sofas'),
false, true, true, 6, 'Steel Frame', 'Top-Grain Leather', 'Cold-Cure Molded Foam', 'Steel Base', 7, 21,
'{"weight_capacity": "150 kg per seat", "seat_depth": "55-85 cm", "back_height": "65-80 cm", "recline_angle": "160°", "usb_ports": 3}',
'{"width": 230, "height": 95, "depth": 95, "seat_height": 45, "unit": "cm"}',
'Executive Recliner Sofa | Comfort Craze',
'Shop the Executive Recliner sofa with independent reclining seats and USB charging.'
),

('The Heritage Wooden Sofa', 'heritage-wooden', 'CC-HRW-001',
'The Heritage Wooden sofa showcases the natural beauty of solid teak wood combined with modern comfort. The hand-carved frame details and premium cotton-linen blend upholstery create a piece that bridges traditional craftsmanship with contemporary aesthetics.',
'Solid teak wood sofa with hand-carved details and natural fabric upholstery.',
289999, 259999,
'https://images.pexels.com/photos/1866145/pexels-photo-1866145.jpeg?auto=compress&cs=tinysrgb&w=1200',
'["https://images.pexels.com/photos/1866145/pexels-photo-1866145.jpeg?auto=compress&cs=tinysrgb&w=1200", "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1200", "https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=1200"]',
(SELECT id FROM categories WHERE slug = 'wooden-sofas'),
false, false, true, 18, 'Solid Teak', 'Cotton-Linen Blend', 'Medium-Firm Foam', 'Solid Teak', 12, 25,
'{"weight_capacity": "250 kg per seat", "seat_depth": "55 cm", "back_height": "72 cm", "finish": "Natural teak oil"}',
'{"width": 200, "height": 78, "depth": 85, "seat_height": 42, "unit": "cm"}',
'Heritage Wooden Sofa | Comfort Craze',
'Discover the Heritage Wooden sofa with solid teak frame and natural finish.'
),

('The Metropolitan Office Sofa', 'metropolitan-office', 'CC-MTO-001',
'Designed for executive offices and premium workspaces, The Metropolitan combines professional aesthetics with exceptional comfort. The structured silhouette, premium leather, and ergonomic design make it perfect for client meetings and executive lounges.',
'Executive office sofa with premium leather and structured professional design.',
229999, NULL,
'https://images.pexels.com/photos/2089698/pexels-photo-2089698.jpeg?auto=compress&cs=tinysrgb&w=1200',
'["https://images.pexels.com/photos/2089698/pexels-photo-2089698.jpeg?auto=compress&cs=tinysrgb&w=1200", "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1200"]',
(SELECT id FROM categories WHERE slug = 'office-sofas'),
false, false, false, 20, 'Steel + Wood', 'Commercial Grade Leather', 'High-Resilience Foam', 'Polished Steel', 10, 18,
'{"weight_capacity": "200 kg per seat", "seat_depth": "50 cm", "back_height": "68 cm", "ergonomic_rating": "Premium"}',
'{"width": 180, "height": 75, "depth": 80, "seat_height": 44, "unit": "cm"}',
'Metropolitan Office Sofa | Comfort Craze',
'Shop the Metropolitan office sofa for executive spaces and corporate environments.'
),

('The Corner Haven', 'corner-haven', 'CC-COR-001',
'The Corner Haven maximizes your living space without compromising on style. This corner sofa features a clever L-shaped design with built-in storage in the chaise section. Perfect for modern apartments and compact living rooms.',
'Space-saving corner sofa with built-in storage and premium fabric.',
199999, 179999,
'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1200',
'["https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1200", "https://images.pexels.com/photos/1866145/pexels-photo-1866145.jpeg?auto=compress&cs=tinysrgb&w=1200"]',
(SELECT id FROM categories WHERE slug = 'corner-sofas'),
true, false, false, 22, 'Plywood + Solid Wood', 'Premium Chenille', 'High-Density Foam', 'Solid Pine', 10, 21,
'{"weight_capacity": "130 kg per seat", "seat_depth": "55 cm", "back_height": "70 cm", "storage_capacity": "280 liters"}',
'{"width": 260, "height": 78, "depth": 160, "seat_height": 43, "unit": "cm"}',
'Corner Haven Storage Sofa | Comfort Craze',
'Discover the Corner Haven sofa with built-in storage and space-saving design.'
),

('The Regal 2-Seater', 'regal-2-seater', 'CC-RGL-001',
'The Regal 2-Seater proves that luxury comes in all sizes. Perfect for intimate spaces or as accent seating, this compact masterpiece features the same premium materials and craftsmanship as our larger pieces.',
'Compact luxury 2-seater sofa with premium velvet and elegant design.',
179999, 159999,
'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=1200',
'["https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=1200", "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1200"]',
(SELECT id FROM categories WHERE slug = 'luxury-sofas'),
false, false, false, 25, 'Solid Hardwood', 'Velvet', 'Memory Foam Top', 'Solid Oak', 10, 18,
'{"weight_capacity": "270 kg per seat", "seat_depth": "58 cm", "back_height": "74 cm"}',
'{"width": 150, "height": 80, "depth": 88, "seat_height": 44, "unit": "cm"}',
'Regal 2-Seater Luxury Sofa | Comfort Craze',
'Shop The Regal 2-seater luxury sofa with premium velvet upholstery.'
),

('The Atlas Custom Platform', 'atlas-custom', 'CC-ATC-001',
'The Atlas is your blank canvas for the perfect custom sofa. Choose your dimensions, fabric, foam density, leg style, and more. Each Atlas is made to order with our premium craftsmanship guarantee.',
'Fully customizable sofa platform with unlimited personalization options.',
159999, NULL,
'https://images.pexels.com/photos/1866145/pexels-photo-1866145.jpeg?auto=compress&cs=tinysrgb&w=1200',
'["https://images.pexels.com/photos/1866145/pexels-photo-1866145.jpeg?auto=compress&cs=tinysrgb&w=1200", "https://images.pexels.com/photos/2089698/pexels-photo-2089698.jpeg?auto=compress&cs=tinysrgb&w=1200"]',
(SELECT id FROM categories WHERE slug = 'custom-sofas'),
true, false, false, 100, 'Various Options', 'Multiple Options', 'Multiple Options', 'Multiple Options', 10, 35,
'{"customization_options": ["Size", "Fabric", "Color", "Foam", "Legs", "Stitching", "Cushion Style", "Extra Features"]}',
'{"width": "Custom", "height": "Custom", "depth": "Custom", "seat_height": "Custom", "unit": "cm"}',
'Atlas Custom Sofa | Comfort Craze',
'Design your perfect custom sofa with the Atlas platform. Multiple options available.'
)
ON CONFLICT (slug) DO NOTHING;

-- Insert sample blog posts
INSERT INTO blogs (title, slug, excerpt, content, featured_image, author_name, category, tags, is_published, published_at, seo_title, seo_description) VALUES
(
'The Art of Choosing the Perfect Sofa for Your Living Space',
'art-of-choosing-perfect-sofa',
'Discover the essential factors to consider when selecting a sofa that combines comfort, style, and longevity.',
'<p>Selecting the perfect sofa is more than just picking a design you love—it is about finding a piece that fits your lifestyle, space, and aesthetic vision. In this comprehensive guide, we explore the key considerations that ensure your investment brings comfort and joy for years to come.</p><h2>Understanding Your Space</h2><p>Before falling in love with a particular style, assess your living space carefully. Consider the room is dimensions, natural light, traffic flow, and existing decor. A well-proportioned sofa should anchor the room without overwhelming it.</p><h2>Material Matters</h2><p>The fabric or leather you choose affects both aesthetics and maintenance. Performance fabrics offer durability for active households, while velvet brings timeless elegance. Consider your lifestyle—do you have pets or children? Stain-resistant materials might be worth the investment.</p><h2>Comfort is King</h2><p>Never purchase a sofa without sitting on it first. Seat depth, back support, and cushion firmness vary significantly across styles. What feels comfortable for an hour-long movie might not suit extended lounging.</p>',
'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=800',
'Comfort Craze Editorial',
'Buying Guides',
'["sofa buying guide", "interior design", "living room", "furniture tips"]',
true, now(),
'How to Choose the Perfect Sofa | Comfort Craze Guide',
'Expert guide on selecting the ideal sofa for your living space. Consider size, material, comfort, and style.'
),
(
'The History of Chesterfield Sofas: From Aristocracy to Modern Luxury',
'history-chesterfield-sofas',
'Trace the fascinating journey of the iconic Chesterfield sofa from 18th-century England to contemporary homes.',
'<p>The Chesterfield sofa, with its distinctive deep button tufting and elegant rolled arms, carries centuries of history in every curve. Its journey from the stately homes of British aristocrats to modern luxury interiors tells a story of timeless design and enduring sophistication.</p><h2>The Origins</h2><p>Legend has it that the fourth Earl of Chesterfield, Philip Dormer Stanhope, commissioned the first sofa of this style in the 18th century. He requested a piece of furniture that would allow a gentleman to sit upright without wrinkling his clothes—thus was born the Chesterfield is signature tufted back and upright posture.</p><h2>Victorian Refinement</h2><p>During the Victorian era, Chesterfield sofas became symbols of wealth and status. Crafted in wealthy leather and featuring intricate tufting, they were centerpieces in study libraries and mens clubs throughout England.</p><h2>Modern Interpretation</h2><p>Today, the Chesterfield has evolved beyond its traditional leather origins. Contemporary versions appear in velvet, boucle, and performance fabrics, bringing this classic design to diverse interior styles.</p>',
'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=800',
'Comfort Craze Editorial',
'Design History',
'["chesterfield", "sofa history", "furniture design", "luxury furniture"]',
true, now(),
'History of Chesterfield Sofas | Comfort Craze',
'Discover the rich history of Chesterfield sofas from aristocratic origins to modern luxury homes.'
),
(
'Sustainable Luxury: Our Commitment to Eco-Friendly Furniture',
'sustainable-luxury-commitment',
'Learn how Comfort Craze combines premium craftsmanship with environmental responsibility.',
'<p>At Comfort Craze, we believe luxury and sustainability are not mutually exclusive. Our commitment to environmental responsibility influences every decision, from material sourcing to manufacturing processes.</p><h2>Sustainable Materials</h2><p>We source hardwood from certified sustainable forests, ensuring that for every tree used, new growth continues. Our foam suppliers have eliminated harmful chemicals, and we offer organic fabric options for eco-conscious customers.</p><h2>Ethical Manufacturing</h2><p>Every Comfort Craze sofa is handcrafted by skilled artisans working in safe, fair-wage conditions. We partner with workshops that share our values of quality over quantity, creating furniture meant to last generations.</p><h2>Designed for Longevity</h2><p>The most sustainable furniture is furniture that lasts. Our 10-year warranty reflects our confidence in durability. We design sofas that resist trends, becoming timeless pieces that stay in homes for decades rather than landfills.</p>',
'https://images.pexels.com/photos/1866145/pexels-photo-1866145.jpeg?auto=compress&cs=tinysrgb&w=800',
'Comfort Craze Editorial',
'Sustainability',
'["sustainable furniture", "eco-friendly", "luxury sofas", "environmental responsibility"]',
true, now(),
'Sustainable Luxury Furniture | Comfort Craze',
'Discover how Comfort Craze creates eco-friendly luxury sofas with sustainable materials and ethical practices.'
)
ON CONFLICT (slug) DO NOTHING;
