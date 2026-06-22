-- Removed profile insertion that was causing foreign key constraint violation
-- Create sample products without creating fake user profiles
-- This avoids the foreign key constraint error with auth.users

-- Temporarily disable RLS for seeding
ALTER TABLE IF EXISTS public.seller_profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.products DISABLE ROW LEVEL SECURITY;

-- Create seller profile directly (this will be linked to real users later)
INSERT INTO public.seller_profiles (id, business_id, business_name, business_type, is_verified, rating, total_sales)
VALUES (
  gen_random_uuid(),
  'ECOCYCLE001',
  'EcoCycle Official Store',
  'eco-products',
  true,
  4.8,
  150
) ON CONFLICT (business_id) DO NOTHING
RETURNING id AS seller_profile_id;

-- Get the seller profile ID for product insertion
DO $$
DECLARE
    seller_uuid UUID;
BEGIN
    -- Get or create seller profile
    SELECT id INTO seller_uuid FROM public.seller_profiles WHERE business_id = 'ECOCYCLE001';
    
    -- If no seller found, create one
    IF seller_uuid IS NULL THEN
        INSERT INTO public.seller_profiles (id, business_id, business_name, business_type, is_verified, rating, total_sales)
        VALUES (
            gen_random_uuid(),
            'ECOCYCLE001',
            'EcoCycle Official Store',
            'eco-products',
            true,
            4.8,
            150
        ) RETURNING id INTO seller_uuid;
    END IF;

    -- Insert sample products with the seller_id
    INSERT INTO public.products (seller_id, name, description, category, price, image_url, stock_quantity, is_active, eco_rating)
    VALUES 
      (seller_uuid, 'Stainless Steel Water Bottle', 'Premium 750ml stainless steel water bottle with double-wall insulation.', 'Bottles & Containers', 899.00, '/placeholder.svg?height=300&width=300', 50, true, 5),
      (seller_uuid, 'Bamboo Toothbrush Set', 'Set of 4 biodegradable bamboo toothbrushes with soft bristles.', 'Personal Care', 299.00, '/placeholder.svg?height=300&width=300', 100, true, 5),
      (seller_uuid, 'Organic Cotton Shopping Bags', 'Set of 3 reusable organic cotton shopping bags in different sizes.', 'Bags & Accessories', 599.00, '/placeholder.svg?height=300&width=300', 75, true, 4),
      (seller_uuid, 'Solar Power Bank', '10000mAh solar power bank with dual USB ports.', 'Electronics', 1299.00, '/placeholder.svg?height=300&width=300', 25, true, 5),
      (seller_uuid, 'Natural Cleaning Kit', 'Complete eco-friendly cleaning kit with plant-based cleaners.', 'Cleaning Products', 799.00, '/placeholder.svg?height=300&width=300', 40, true, 4),
      (seller_uuid, 'LED Bulb Pack', 'Pack of 6 energy-efficient LED bulbs (9W, warm white).', 'Electronics', 599.00, '/placeholder.svg?height=300&width=300', 80, true, 5)
    ON CONFLICT DO NOTHING;
END $$;

-- Re-enable RLS
ALTER TABLE IF EXISTS public.seller_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.products ENABLE ROW LEVEL SECURITY;
