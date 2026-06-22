-- Insert sample impact stats
INSERT INTO public.impact_stats (waste_recycled_tons, co2_saved_kg, trees_saved, community_members)
VALUES (1247.5, 3892.3, 2156, 15847)
ON CONFLICT DO NOTHING;

-- Insert sample product categories and products (will be populated after sellers are created)
-- This will be handled by the application logic after authentication is set up

-- Additional updates can be inserted here if needed
