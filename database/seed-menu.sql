-- Seed sample menu items for Am2Pm

-- Insert menu items if they don't exist
INSERT INTO menu_items (name, description, category, price, is_available) 
SELECT 'Tawa Roti', 'Soft and delicious tawa-cooked Indian bread', 'Roti', 5.00, TRUE
WHERE NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Tawa Roti');

INSERT INTO menu_items (name, description, category, price, is_available) 
SELECT 'Rumali Roti', 'Thin, crispy Rumali style Indian bread', 'Roti', 7.00, TRUE
WHERE NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Rumali Roti');

INSERT INTO menu_items (name, description, category, price, is_available) 
SELECT 'Normal Paratha', 'Traditional layered Indian flatbread', 'Paratha', 10.00, TRUE
WHERE NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Normal Paratha');

INSERT INTO menu_items (name, description, category, price, is_available) 
SELECT 'Lachha Paratha', 'Flaky and crispy Lachha style paratha with layers', 'Paratha', 15.00, TRUE
WHERE NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Lachha Paratha');

INSERT INTO menu_items (name, description, category, price, is_available) 
SELECT 'Plain Tarka', 'Simple and flavorful tarka rice with spices', 'Rice', 50.00, TRUE
WHERE NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Plain Tarka');

INSERT INTO menu_items (name, description, category, price, is_available) 
SELECT 'Butter Chicken', 'Tender chicken in creamy tomato-butter sauce', 'Curries', 120.00, TRUE
WHERE NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Butter Chicken');

INSERT INTO menu_items (name, description, category, price, is_available) 
SELECT 'Paneer Tikka Masala', 'Soft paneer cubes in aromatic spiced gravy', 'Curries', 110.00, TRUE
WHERE NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Paneer Tikka Masala');

INSERT INTO menu_items (name, description, category, price, is_available) 
SELECT 'Dal Makhani', 'Creamy lentils cooked overnight with cream and butter', 'Curries', 90.00, TRUE
WHERE NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Dal Makhani');

INSERT INTO menu_items (name, description, category, price, is_available) 
SELECT 'Egg Fried Rice', 'Fluffy rice stir-fried with eggs and vegetables', 'Rice', 80.00, TRUE
WHERE NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Egg Fried Rice');

INSERT INTO menu_items (name, description, category, price, is_available) 
SELECT 'Biryani - Chicken', 'Fragrant basmati rice with succulent chicken pieces', 'Biryani', 150.00, TRUE
WHERE NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Biryani - Chicken');
