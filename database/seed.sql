-- Seed sample menu items for Am2Pm

-- Delete existing sample data (optional)
-- TRUNCATE TABLE menu_items;

-- Insert menu items
INSERT INTO menu_items (name, description, category, price, is_available) VALUES
('Tawa Roti', 'Soft and delicious tawa-cooked Indian bread', 'Roti', 5.00, TRUE),
('Rumali Roti', 'Thin, crispy Rumali style Indian bread', 'Roti', 7.00, TRUE),
('Normal Paratha', 'Traditional layered Indian flatbread', 'Paratha', 10.00, TRUE),
('Lachha Paratha', 'Flaky and crispy Lachha style paratha with layers', 'Paratha', 15.00, TRUE),
('Plain Tarka', 'Simple and flavorful tarka rice with spices', 'Rice', 50.00, TRUE),
('Butter Chicken', 'Tender chicken in creamy tomato-butter sauce', 'Curries', 120.00, TRUE),
('Paneer Tikka Masala', 'Soft paneer cubes in aromatic spiced gravy', 'Curries', 110.00, TRUE),
('Dal Makhani', 'Creamy lentils cooked overnight with cream and butter', 'Curries', 90.00, TRUE),
('Egg Fried Rice', 'Fluffy rice stir-fried with eggs and vegetables', 'Rice', 80.00, TRUE),
('Biryani - Chicken', 'Fragrant basmati rice with succulent chicken pieces', 'Biryani', 150.00, TRUE);
