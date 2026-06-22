-- Insert sample collector profiles
INSERT INTO public.profiles (id, email, full_name, role, phone, city, state, address, is_verified)
VALUES 
  ('550e8400-e29b-41d4-a716-446655440010', 'collector1@example.com', 'Rajesh Kumar', 'collector', '+91-9876543220', 'Mumbai', 'Maharashtra', 'Andheri West, Mumbai', true),
  ('550e8400-e29b-41d4-a716-446655440011', 'collector2@example.com', 'Priya Sharma', 'collector', '+91-9876543221', 'Delhi', 'Delhi', 'Karol Bagh, Delhi', true),
  ('550e8400-e29b-41d4-a716-446655440012', 'collector3@example.com', 'Amit Singh', 'collector', '+91-9876543222', 'Bangalore', 'Karnataka', 'Koramangala, Bangalore', true),
  ('550e8400-e29b-41d4-a716-446655440013', 'collector4@example.com', 'Sunita Devi', 'collector', '+91-9876543223', 'Chennai', 'Tamil Nadu', 'T. Nagar, Chennai', true)
ON CONFLICT (id) DO NOTHING;

-- Insert corresponding collector profiles
INSERT INTO public.collector_profiles (id, collector_id, license_number, vehicle_type, service_areas, rating, total_collections, is_active)
VALUES 
  ('550e8400-e29b-41d4-a716-446655440010', 'COL001', 'MH12AB1234', 'truck', ARRAY['Andheri', 'Bandra', 'Juhu'], 4.8, 245, true),
  ('550e8400-e29b-41d4-a716-446655440011', 'COL002', 'DL01CD5678', 'van', ARRAY['Karol Bagh', 'Connaught Place', 'Lajpat Nagar'], 4.6, 189, true),
  ('550e8400-e29b-41d4-a716-446655440012', 'COL003', 'KA03EF9012', 'truck', ARRAY['Koramangala', 'Indiranagar', 'Whitefield'], 4.9, 312, true),
  ('550e8400-e29b-41d4-a716-446655440013', 'COL004', 'TN09GH3456', 'auto', ARRAY['T. Nagar', 'Adyar', 'Velachery'], 4.4, 156, true)
ON CONFLICT (id) DO NOTHING;

-- Insert some sample waste collection requests with different statuses
INSERT INTO public.waste_collection_requests (id, user_id, collector_id, full_name, email, phone, address, waste_types, estimated_quantity, preferred_time, special_instructions, status, scheduled_date)
VALUES 
  (uuid_generate_v4(), '550e8400-e29b-41d4-a716-446655440010', '550e8400-e29b-41d4-a716-446655440010', 'Test User 1', 'user1@example.com', '+91-9876543230', '123 Test Street, Mumbai', ARRAY['plastic', 'paper'], 'medium', 'morning', 'Please call before arriving', 'assigned', CURRENT_DATE + INTERVAL '1 day'),
  (uuid_generate_v4(), '550e8400-e29b-41d4-a716-446655440011', '550e8400-e29b-41d4-a716-446655440011', 'Test User 2', 'user2@example.com', '+91-9876543231', '456 Sample Road, Delhi', ARRAY['food', 'clothes'], 'small', 'afternoon', NULL, 'collected', CURRENT_DATE - INTERVAL '2 days'),
  (uuid_generate_v4(), '550e8400-e29b-41d4-a716-446655440012', NULL, 'Test User 3', 'user3@example.com', '+91-9876543232', '789 Demo Avenue, Bangalore', ARRAY['electronics', 'other'], 'large', 'evening', 'Heavy items included', 'pending', NULL);

-- Additional updates can be inserted here if needed
