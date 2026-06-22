-- Function to increment collector's total collections
CREATE OR REPLACE FUNCTION increment_collector_collections(collector_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.collector_profiles 
  SET total_collections = total_collections + 1
  WHERE id = collector_id;
END;
$$;

-- Function to update impact stats
CREATE OR REPLACE FUNCTION update_impact_stats()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  total_requests INTEGER;
  total_users INTEGER;
BEGIN
  -- Count total collected requests
  SELECT COUNT(*) INTO total_requests
  FROM public.waste_collection_requests
  WHERE status = 'collected';
  
  -- Count total users
  SELECT COUNT(*) INTO total_users
  FROM public.profiles;
  
  -- Update impact stats (simplified calculation)
  UPDATE public.impact_stats
  SET 
    waste_recycled_tons = total_requests * 0.05, -- Assume 50kg per request
    co2_saved_kg = total_requests * 2.5, -- Assume 2.5kg CO2 saved per request
    trees_saved = total_requests / 10, -- Assume 1 tree saved per 10 requests
    community_members = total_users,
    updated_at = NOW();
END;
$$;

-- Additional function to calculate collector efficiency
CREATE OR REPLACE FUNCTION calculate_collector_efficiency(collector_id UUID)
RETURNS DECIMAL(5,2)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  total_collections INTEGER;
  total_hours DECIMAL(5,2);
  efficiency DECIMAL(5,2);
BEGIN
  -- Get total collections by the collector
  SELECT total_collections INTO total_collections
  FROM public.collector_profiles
  WHERE id = collector_id;
  
  -- Get total hours worked by the collector
  SELECT SUM(hours_worked) INTO total_hours
  FROM public.collector_shifts
  WHERE collector_id = collector_id;
  
  -- Calculate efficiency as collections per hour
  IF total_hours > 0 THEN
    efficiency := total_collections / total_hours;
  ELSE
    efficiency := 0;
  END IF;
  
  RETURN efficiency;
END;
$$;
