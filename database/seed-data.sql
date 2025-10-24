USE local_service_finder;

-- Insert sample users (password is 'password123' hashed)
INSERT INTO users (name, email, password, role, phone, address) VALUES
('John Customer', 'customer@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'customer', '1234567890', '123 Main St, City'),
('Alice Provider', 'provider@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'service_provider', '0987654321', '456 Oak Ave, Town');

-- Insert sample services
INSERT INTO services (provider_id, title, description, category, price, duration) VALUES
(2, 'Professional Home Cleaning', 'Complete home cleaning service including living room, kitchen, bathrooms, and bedrooms.', 'Home Cleaning', 75.00, '3 hours'),
(2, 'Plumbing Repair', 'Fix leaking pipes, clogged drains, and other plumbing issues with professional tools.', 'Plumbing', 50.00, '1 hour'),
(2, 'Electrical Installation', 'Safe electrical installations including outlets, switches, and light fixtures.', 'Electrical', 65.00, '2 hours');