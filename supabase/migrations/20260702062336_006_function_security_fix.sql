-- =====================================================
-- Security Fixes: Revoke function execute permissions
-- =====================================================

-- Use ALTER FUNCTION to revoke without dropping

-- 1. Revoke execute permissions from generate_order_number
REVOKE ALL ON FUNCTION public.generate_order_number() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.generate_order_number() FROM anon;
REVOKE ALL ON FUNCTION public.generate_order_number() FROM authenticated;

-- 2. Revoke execute permissions from update_updated_at_column  
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM anon;
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM authenticated;

-- 3. Ensure service_role and postgres can still execute (for internal operations)
GRANT EXECUTE ON FUNCTION public.generate_order_number() TO service_role;
GRANT EXECUTE ON FUNCTION public.update_updated_at_column() TO service_role;

-- 4. Add comments documenting the security decisions
COMMENT ON FUNCTION public.generate_order_number() IS 
  'Internal function for generating unique order numbers. Only callable by service_role for trigger use. Not callable via REST API.';

COMMENT ON FUNCTION public.update_updated_at_column() IS 
  'Internal trigger function for updating updated_at timestamp. Only callable by service_role for trigger use. Not callable via REST API.';
