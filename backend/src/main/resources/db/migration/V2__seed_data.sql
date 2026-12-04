-- ============================================================
-- V2: StyleMatch Rich Seed Data
-- ============================================================

-- Roles
INSERT IGNORE INTO roles (id, name) VALUES 
(1, 'ROLE_CUSTOMER'),
(2, 'ROLE_ADMIN'),
(3, 'ROLE_SELLER');

-- Categories
INSERT IGNORE INTO categories (id, name, slug, description, image_url, parent_id, is_active) VALUES
(1, 'Tops & Shirts', 'tops-shirts', 'Elevated shirting, relaxed knitwear, and contemporary tailored tops.', 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=800&q=80', NULL, TRUE),
(2, 'Trousers & Tailoring', 'trousers-tailoring', 'Wide-leg trousers, selvedge denim, and structured bottoms.', 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800&q=80', NULL, TRUE),
(3, 'Outerwear & Coats', 'outerwear-coats', 'Wool overcoats, relaxed trench coats, and luxury leather jackets.', 'https://images.unsplash.com/photo-1544441893-675973e31985?w=800&q=80', NULL, TRUE),
(4, 'Footwear & Loafers', 'footwear', 'Handcrafted Italian loafers, sleek Chelsea boots, and minimalist sneakers.', 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&q=80', NULL, TRUE),
(5, 'Accessories & Bags', 'accessories', 'Sculptural leather bags, fine jewelry, and minimalist eyewear.', 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80', NULL, TRUE),
(6, 'Dresses & Eveningwear', 'dresses', 'Fluid silk slip dresses, sculpted gowns, and modern occasionwear.', 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80', NULL, TRUE);

-- Brands
INSERT IGNORE INTO brands (id, name, slug, logo_url, description, is_active) VALUES
(1, 'StyleMatch Studio', 'stylematch-studio', 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=200&q=80', 'In-house curated wardrobe essentials with premium architectural silhouettes.', TRUE),
(2, 'Massimo Dutti', 'massimo-dutti', 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=200&q=80', 'Sophisticated European tailoring, premium silks, and fine merino wools.', TRUE),
(3, 'Zara Atelier', 'zara-atelier', 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=200&q=80', 'Avant-garde runway-inspired collections designed with modern textures.', TRUE),
(4, 'COS Originals', 'cos-originals', 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=200&q=80', 'London-based minimalist fashion with clean lines and sculptural aesthetics.', TRUE),
(5, 'Acne Studios', 'acne-studios', 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=200&q=80', 'Stockholm luxury fashion house known for raw denim and statement tailoring.', TRUE),
(6, 'Mango Selected', 'mango-selected', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=200&q=80', 'Contemporary Mediterranean chic with effortless neutrals and fluid cuts.', TRUE);

-- Coupons
INSERT IGNORE INTO coupons (id, code, discount_type, discount_value, min_order_value, max_discount_amount, valid_from, valid_until, is_active, usage_limit, times_used) VALUES
(1, 'WELCOME10', 'PERCENTAGE', 10.00, 999.00, 500.00, NOW(), DATE_ADD(NOW(), INTERVAL 365 DAY), TRUE, 5000, 12),
(2, 'STYLE20', 'PERCENTAGE', 20.00, 2999.00, 1500.00, NOW(), DATE_ADD(NOW(), INTERVAL 365 DAY), TRUE, 2000, 45),
(3, 'LUXE500', 'FIXED', 500.00, 4999.00, 500.00, NOW(), DATE_ADD(NOW(), INTERVAL 365 DAY), TRUE, 1000, 8);
