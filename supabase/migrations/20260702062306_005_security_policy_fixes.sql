-- =====================================================
-- Security Fixes: RLS Policies and Function Permissions
-- =====================================================

-- 1. Fix RLS policies that are "always true"
-- These tables allow public INSERT for contact forms and newsletter signups
-- We keep the public INSERT but add validation checks

-- Drop the overly permissive policies
DROP POLICY IF EXISTS "contact_insert_public" ON contact_messages;
DROP POLICY IF EXISTS "newsletter_insert_public" ON newsletter_subscribers;

-- Recreate contact_messages policy with email validation (basic check)
CREATE POLICY "contact_insert_public" ON contact_messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    -- Basic validation: email must contain @ and message must not be empty
    email LIKE '%@%' 
    AND message IS NOT NULL 
    AND length(message) > 0
    AND name IS NOT NULL 
    AND length(name) > 0
  );

-- Recreate newsletter_subscribers policy with email validation
CREATE POLICY "newsletter_insert_public" ON newsletter_subscribers FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    -- Basic validation: email must contain @
    email LIKE '%@%'
    AND email IS NOT NULL
    AND length(email) > 0
  );

-- Add SELECT policy for newsletter (users can only see their own subscription if authenticated)
DROP POLICY IF EXISTS "newsletter_select_own" ON newsletter_subscribers;
CREATE POLICY "newsletter_select_own" ON newsletter_subscribers FOR SELECT
  TO authenticated USING (auth.uid()::text = email);

-- 2. Fix SECURITY DEFINER function permissions
-- Revoke EXECUTE from anon and authenticated for functions that shouldn't be callable via RPC

-- generate_order_number() is only used internally by triggers
-- Revoke public execute permissions
REVOKE EXECUTE ON FUNCTION public.generate_order_number() FROM anon, authenticated;

-- update_updated_at_column() is only used internally by triggers
-- Revoke public execute permissions  
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM anon, authenticated;

-- Grant execute only to service role (for internal operations) and postgres superuser
GRANT EXECUTE ON FUNCTION public.generate_order_number() TO service_role;
GRANT EXECUTE ON FUNCTION public.update_updated_at_column() TO service_role;

-- 3. Add comments documenting the security decisions
COMMENT ON POLICY "contact_insert_public" ON contact_messages IS 
  'Allows public INSERT for contact form submissions with basic email validation. This is intentional for the public contact form.';

COMMENT ON POLICY "newsletter_insert_public" ON newsletter_subscribers IS 
  'Allows public INSERT for newsletter signups with basic email validation. This is intentional for the newsletter signup form.';
