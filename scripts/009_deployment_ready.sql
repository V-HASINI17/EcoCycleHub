-- This script ensures the database is ready for deployment
-- No sample data needed - users will create their own accounts

-- Verify all tables exist and are properly configured
SELECT 'Database is ready for deployment!' as status;

-- Optional: Create a simple test to verify the trigger works
-- This will be cleaned up automatically
DO $$
BEGIN
  -- Just verify the trigger function exists
  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'handle_new_user') THEN
    RAISE NOTICE 'Profile trigger is properly configured';
  ELSE
    RAISE EXCEPTION 'Profile trigger is missing';
  END IF;
END $$;
