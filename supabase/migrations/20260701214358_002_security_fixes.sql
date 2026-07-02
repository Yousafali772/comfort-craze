/*
# Security Fixes

This migration addresses security issues identified in the database:

1. **Function Search Path Mutable**: 
   - Fixed `generate_order_number()` and `update_updated_at_column()` by setting explicit search_path
   - Functions now use `SET search_path = ''` to prevent search_path manipulation attacks

2. **RLS Policy Documentation for Public Tables**:
   - `contact_messages` and `newsletter_subscribers` tables ARE intentionally public for INSERT
   - Anyone can submit contact forms or subscribe to newsletters (this is expected behavior)
   - Added comments to document this intentional design
   - SELECT/UPDATE/DELETE remain restricted to service role only for privacy

## Changes Made:
- Dropped existing triggers first
- Recreated `generate_order_number()` with fixed search_path
- Recreated `update_updated_at_column()` with fixed search_path  
- Re-applied triggers after function recreation
- Added documentation comments to public INSERT policies
*/

-- Step 1: Drop all triggers that depend on the function
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
DROP TRIGGER IF EXISTS update_products_updated_at ON products;
DROP TRIGGER IF EXISTS update_categories_updated_at ON categories;
DROP TRIGGER IF EXISTS update_orders_updated_at ON orders;
DROP TRIGGER IF EXISTS update_addresses_updated_at ON addresses;
DROP TRIGGER IF EXISTS update_customization_requests_updated_at ON customization_requests;
DROP TRIGGER IF EXISTS update_reviews_updated_at ON reviews;
DROP TRIGGER IF EXISTS update_coupons_updated_at ON coupons;
DROP TRIGGER IF EXISTS update_blogs_updated_at ON blogs;
DROP TRIGGER IF EXISTS update_cart_items_updated_at ON cart_items;

-- Step 2: Fix function with mutable search_path
DROP FUNCTION IF EXISTS public.generate_order_number();
CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS text 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  seq_num int;
  order_num text;
BEGIN
  seq_num := nextval('public.order_sequence');
  order_num := 'CC-' || to_char(now(), 'YYYYMM') || '-' || lpad(seq_num::text, 5, '0');
  RETURN order_num;
END;
$$;

-- Step 3: Fix function with mutable search_path
DROP FUNCTION IF EXISTS public.update_updated_at_column();
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Step 4: Re-create triggers
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_addresses_updated_at BEFORE UPDATE ON addresses FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_customization_requests_updated_at BEFORE UPDATE ON customization_requests FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_coupons_updated_at BEFORE UPDATE ON coupons FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_blogs_updated_at BEFORE UPDATE ON blogs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_cart_items_updated_at BEFORE UPDATE ON cart_items FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Step 5: Document intentional public INSERT policies for contact_messages
-- This table accepts contact form submissions from anyone (including anonymous visitors)
-- SELECT is blocked for anon/authenticated - only service role can read messages for privacy
COMMENT ON POLICY "contact_insert_public" ON contact_messages IS 
'Intentionally allows public INSERT for contact form submissions. SELECT/UPDATE/DELETE restricted to service role for privacy.';

-- Step 6: Document intentional public INSERT policies for newsletter_subscribers  
-- This table accepts newsletter signups from anyone (including anonymous visitors)
-- SELECT is blocked for anon/authenticated - only service role can read subscribers for privacy
COMMENT ON POLICY "newsletter_insert_public" ON newsletter_subscribers IS
'Intentionally allows public INSERT for newsletter signups. SELECT/UPDATE/DELETE restricted to service role for subscriber privacy.';
