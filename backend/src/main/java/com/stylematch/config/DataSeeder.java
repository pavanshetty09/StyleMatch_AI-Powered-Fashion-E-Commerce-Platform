package com.stylematch.config;

import com.stylematch.entity.*;
import com.stylematch.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.SmartInitializingSingleton;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Component
public class DataSeeder implements SmartInitializingSingleton {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    @Autowired
    private TransactionTemplate transactionTemplate;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SellerProfileRepository sellerProfileRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private BrandRepository brandRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OutfitRepository outfitRepository;

    @Autowired
    private CouponRepository couponRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void afterSingletonsInstantiated() {
        transactionTemplate.executeWithoutResult(status -> {
            log.info("Starting StyleMatch DataSeeder...");
            seedRoles();
            seedUsers();
            seedCategoriesAndBrands();
            seedProducts();
            seedOutfits();
            seedCoupons();
            log.info("DataSeeder complete: {} users, {} products, {} outfits",
                    userRepository.count(), productRepository.count(), outfitRepository.count());
        });
    }

    private void seedRoles() {
        if (roleRepository.count() == 0) {
            roleRepository.save(new Role("ROLE_CUSTOMER"));
            roleRepository.save(new Role("ROLE_ADMIN"));
            roleRepository.save(new Role("ROLE_SELLER"));
        }
    }

    private void seedUsers() {
        Role adminRole = roleRepository.findByName("ROLE_ADMIN").orElseGet(() -> roleRepository.save(new Role("ROLE_ADMIN")));
        Role sellerRole = roleRepository.findByName("ROLE_SELLER").orElseGet(() -> roleRepository.save(new Role("ROLE_SELLER")));
        Role customerRole = roleRepository.findByName("ROLE_CUSTOMER").orElseGet(() -> roleRepository.save(new Role("ROLE_CUSTOMER")));

        // Admin User
        if (!userRepository.existsByEmail("admin@stylematch.com")) {
            User admin = new User("admin@stylematch.com", passwordEncoder.encode("Password@123"), "Executive Admin", "+91 9876543210");
            admin.setRoles(Set.of(adminRole, customerRole));
            userRepository.save(admin);
        }

        // Seller User
        if (!userRepository.existsByEmail("seller@zara-boutique.com")) {
            User sellerUser = new User("seller@zara-boutique.com", passwordEncoder.encode("Password@123"), "Zara Atelier Store", "+91 9876543211");
            sellerUser.setRoles(Set.of(sellerRole, customerRole));
            User savedSellerUser = userRepository.save(sellerUser);

            SellerProfile seller = new SellerProfile();
            seller.setUser(savedSellerUser);
            seller.setStoreName("Zara Atelier Boutique");
            seller.setStoreSlug("zara-atelier-boutique");
            seller.setBusinessEmail("seller@zara-boutique.com");
            seller.setBusinessPhone("+91 9876543211");
            seller.setStoreDescription("Premier contemporary fashion atelier curating seasonal runway statements.");
            seller.setLogoUrl("https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300&q=80");
            seller.setBannerUrl("https://images.unsplash.com/photo-1445205170230-053b83016050?w=1200&q=80");
            seller.setIsVerified(true);
            sellerProfileRepository.save(seller);
        }

        // Customer User
        if (!userRepository.existsByEmail("customer@stylematch.com")) {
            User customer = new User("customer@stylematch.com", passwordEncoder.encode("Password@123"), "Sophia Laurent", "+91 9876543212");
            customer.setRoles(Set.of(customerRole));
            userRepository.save(customer);
        }
    }

    private void seedCategoriesAndBrands() {
        if (categoryRepository.count() == 0) {
            categoryRepository.save(createCat("Tops & Shirts", "tops-shirts", "Elevated shirting, relaxed knitwear, and contemporary tailored tops.", "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=800&q=80"));
            categoryRepository.save(createCat("Trousers & Tailoring", "trousers-tailoring", "Wide-leg trousers, selvedge denim, and structured bottoms.", "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800&q=80"));
            categoryRepository.save(createCat("Outerwear & Coats", "outerwear-coats", "Wool overcoats, relaxed trench coats, and luxury leather jackets.", "https://images.unsplash.com/photo-1544441893-675973e31985?w=800&q=80"));
            categoryRepository.save(createCat("Footwear & Loafers", "footwear", "Handcrafted Italian loafers, sleek Chelsea boots, and minimalist sneakers.", "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&q=80"));
            categoryRepository.save(createCat("Accessories & Bags", "accessories", "Sculptural leather bags, fine jewelry, and minimalist eyewear.", "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80"));
            categoryRepository.save(createCat("Dresses & Eveningwear", "dresses", "Fluid silk slip dresses, sculpted gowns, and modern occasionwear.", "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80"));
        }

        if (brandRepository.count() == 0) {
            brandRepository.save(createBrand("StyleMatch Studio", "stylematch-studio", "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=200&q=80", "In-house curated wardrobe essentials with premium architectural silhouettes."));
            brandRepository.save(createBrand("Massimo Dutti", "massimo-dutti", "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=200&q=80", "Sophisticated European tailoring, premium silks, and fine merino wools."));
            brandRepository.save(createBrand("Zara Atelier", "zara-atelier", "https://images.unsplash.com/photo-1445205170230-053b83016050?w=200&q=80", "Avant-garde runway-inspired collections designed with modern textures."));
            brandRepository.save(createBrand("COS Originals", "cos-originals", "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=200&q=80", "London-based minimalist fashion with clean lines and sculptural aesthetics."));
            brandRepository.save(createBrand("Acne Studios", "acne-studios", "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=200&q=80", "Stockholm luxury fashion house known for raw denim and statement tailoring."));
            brandRepository.save(createBrand("Mango Selected", "mango-selected", "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=200&q=80", "Contemporary Mediterranean chic with effortless neutrals and fluid cuts."));
        }
    }

    private void seedProducts() {
        Category tops = categoryRepository.findBySlug("tops-shirts").orElse(null);
        Category bottoms = categoryRepository.findBySlug("trousers-tailoring").orElse(null);
        Category outerwear = categoryRepository.findBySlug("outerwear-coats").orElse(null);
        Category footwear = categoryRepository.findBySlug("footwear").orElse(null);
        Category accessories = categoryRepository.findBySlug("accessories").orElse(null);
        Category dresses = categoryRepository.findBySlug("dresses").orElse(null);

        Brand studio = brandRepository.findBySlug("stylematch-studio").orElse(null);
        Brand massimo = brandRepository.findBySlug("massimo-dutti").orElse(null);
        Brand zara = brandRepository.findBySlug("zara-atelier").orElse(null);
        Brand cos = brandRepository.findBySlug("cos-originals").orElse(null);
        Brand acne = brandRepository.findBySlug("acne-studios").orElse(null);
        Brand mango = brandRepository.findBySlug("mango-selected").orElse(null);

        SellerProfile seller = sellerProfileRepository.findAll().stream().findFirst().orElse(null);

        // 1. Oversized Cashmere Knit
        addProduct(seller, tops, studio, "Cashmere Oversized Mockneck Sweater", "cashmere-oversized-mockneck",
                "Spun from ultra-soft Mongolian cashmere, this elevated mockneck features dropped shoulders, ribbed trims, and a relaxed architectural silhouette.",
                "4999.00", "4299.00", "SM-TOP-01", "UNISEX", "CASUAL", "MINIMALIST", true, "4.8", 34,
                "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&q=80",
                "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=800&q=80",
                List.of("S", "M", "L", "XL"), List.of("Oatmeal", "Charcoal"));

        // 2. Structured Wool Trench Coat
        addProduct(seller, outerwear, massimo, "Double-Breasted Wool Trench Coat", "double-breasted-wool-trench",
                "Crafted from premium Italian melton wool with water-resistant coating. Detailed with storm flaps, horn buttons, and a belted waist.",
                "8999.00", "7999.00", "MD-COAT-01", "UNISEX", "FORMAL", "LUXURY", true, "4.9", 58,
                "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&q=80",
                "https://images.unsplash.com/photo-1544441893-675973e31985?w=800&q=80",
                List.of("38", "40", "42", "44"), List.of("Camel", "Black"));

        // 3. Wide-Leg Pleated Trousers
        addProduct(seller, bottoms, cos, "Tailored Wide-Leg Pleated Trousers", "tailored-wide-leg-pleats",
                "Cut with clean front double pleats from breathable virgin wool blend. Features high rise and fluid wide-leg silhouette.",
                "3499.00", "2999.00", "COS-TRS-01", "UNISEX", "WORKWEAR", "MINIMALIST", true, "4.7", 42,
                "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&q=80",
                "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800&q=80",
                List.of("30", "32", "34", "36"), List.of("Slate Gray", "Black", "Ecru"));

        // 4. Italian Leather Loafers
        addProduct(seller, footwear, zara, "Handcrafted Italian Leather Penny Loafers", "italian-leather-penny-loafers",
                "Constructed in Florence using full-grain calfskin leather with Blake-stitched leather soles and memory foam cushioning.",
                "5499.00", "4699.00", "ZR-SHOES-01", "MEN", "FORMAL", "LUXURY", true, "4.9", 76,
                "https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=800&q=80",
                "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&q=80",
                List.of("40", "41", "42", "43", "44"), List.of("Espresso", "Black"));

        // 5. Minimalist Leather Crossbody Bag
        addProduct(seller, accessories, studio, "Sculptural Leather Crossbody Bag", "sculptural-leather-crossbody",
                "Minimalist architectural silhouette featuring matte silver hardware, magnetic closure, and adjustable shoulder strap.",
                "2999.00", "2499.00", "SM-ACC-01", "UNISEX", "CASUAL", "MINIMALIST", true, "4.8", 29,
                "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80",
                "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80",
                List.of("ONE SIZE"), List.of("Black", "Cognac"));

        // 6. Crisp Poplin Relaxed Shirt
        addProduct(seller, tops, mango, "Relaxed Fit Cotton Poplin Shirt", "relaxed-cotton-poplin-shirt",
                "Woven from high-thread-count Egyptian cotton with a gentle garment wash for a soft hand feel and modern drape.",
                "2499.00", "1999.00", "MG-TOP-01", "UNISEX", "WORKWEAR", "MINIMALIST", false, "4.6", 18,
                "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&q=80",
                "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=800&q=80",
                List.of("S", "M", "L", "XL"), List.of("White", "Sky Blue"));

        // 7. Selvedge Raw Denim
        addProduct(seller, bottoms, acne, "Japanese Selvedge Relaxed Straight Jeans", "japanese-selvedge-straight-jeans",
                "Woven on vintage shuttle looms in Okayama using 14oz indigo rope-dyed raw denim with copper rivets.",
                "5999.00", "4999.00", "AC-DEN-01", "UNISEX", "CASUAL", "STREETWEAR", true, "4.9", 83,
                "https://images.unsplash.com/photo-1542272604-780c96856592?w=800&q=80",
                "https://images.unsplash.com/photo-1582418702059-97ebafb35d09?w=800&q=80",
                List.of("28", "30", "32", "34", "36"), List.of("Raw Indigo", "Washed Black"));

        // 8. Silk Satin Slip Midi Dress
        addProduct(seller, dresses, zara, "Champagne Silk Satin Slip Midi Dress", "champagne-silk-slip-dress",
                "Liquid silk satin cut on the bias to gently skim the curves. Features delicate cowl neckline and adjustable straps.",
                "4599.00", "3899.00", "ZR-DRS-01", "WOMEN", "PARTY", "LUXURY", true, "4.9", 64,
                "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80",
                "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800&q=80",
                List.of("XS", "S", "M", "L"), List.of("Champagne", "Emerald Green", "Noir"));

        // 9. Suede Overshirt Bomber
        addProduct(seller, outerwear, massimo, "Goat Suede Minimalist Bomber Jacket", "goat-suede-bomber-jacket",
                "Ultra-soft goat suede exterior with smooth viscose lining, two-way RiRi zip, and discreet welt hand pockets.",
                "11999.00", "9999.00", "MD-OUT-02", "MEN", "CASUAL", "LUXURY", true, "5.0", 41,
                "https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?w=800&q=80",
                "https://images.unsplash.com/photo-1520975954732-35dd22299614?w=800&q=80",
                List.of("38", "40", "42", "44"), List.of("Sand Taupe", "Olive"));

        // 10. Minimalist Leather Sneakers
        addProduct(seller, footwear, cos, "Monochrome Low-Top Leather Sneakers", "monochrome-lowtop-sneakers",
                "Sleek Italian Nappa leather upper set on durable Margom rubber cupsoles with waxed cotton laces.",
                "3999.00", "3299.00", "COS-FT-02", "UNISEX", "CASUAL", "MINIMALIST", false, "4.7", 52,
                "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&q=80",
                "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=800&q=80",
                List.of("39", "40", "41", "42", "43", "44"), List.of("Chalk White", "All Black"));

        // 11. Noir Velvet Wrap Cocktail Dress
        addProduct(seller, dresses, zara, "Noir Velvet Draped Cocktail Dress", "noir-velvet-draped-cocktail-dress",
                "Plush silk-blend velvet tailored with an asymmetrical wrap waist and subtle leg slit for unforgettable evening silhouettes.",
                "5299.00", "4499.00", "ZR-DRS-02", "WOMEN", "DATE_NIGHT", "LUXURY", true, "4.9", 47,
                "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800&q=80",
                "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=800&q=80",
                List.of("XS", "S", "M", "L"), List.of("Midnight Noir", "Burgundy"));

        // 12. Linen Mediterranean Tiered Maxi Dress
        addProduct(seller, dresses, mango, "Riviera Linen Tiered Resort Maxi Dress", "riviera-linen-tiered-maxi-dress",
                "Breezy European flax linen featuring hand-smocked bodice, tiered voluminous skirt, and sun-washed neutral tones.",
                "3299.00", "2799.00", "MG-DRS-03", "WOMEN", "VACATION", "BOHEMIAN", true, "4.8", 39,
                "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=800&q=80",
                "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=800&q=80",
                List.of("XS", "S", "M", "L"), List.of("Ivory Sand", "Terracotta"));

        // 13. Sculpted Ivory Tailored Blazer Dress
        addProduct(seller, dresses, massimo, "Sculpted Ivory Double-Breasted Blazer Dress", "sculpted-ivory-blazer-dress",
                "Sharp architectural peak lapels paired with satin-lined suiting crepe and pearlized horn buttons for refined day-to-gala elegance.",
                "6299.00", "5299.00", "MD-DRS-04", "WOMEN", "FORMAL", "OLD_MONEY", true, "4.9", 51,
                "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=800&q=80",
                "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80",
                List.of("XS", "S", "M", "L"), List.of("Ivory", "Espresso"));

        // 14. Pleated Emerald Evening Gown
        addProduct(seller, dresses, studio, "Pleated Emerald Chiffon Evening Gown", "pleated-emerald-evening-gown",
                "Floor-sweeping sunray-pleated silk chiffon gown with a sculpted halter neckline and fluid movement.",
                "7999.00", "6999.00", "SM-DRS-05", "WOMEN", "FORMAL", "LUXURY", false, "5.0", 28,
                "https://images.unsplash.com/photo-1518622358385-8ea7d0794bf6?w=800&q=80",
                "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800&q=80",
                List.of("XS", "S", "M", "L"), List.of("Emerald", "Obsidian"));

        // 15. Mulberry Silk Button-Down Blouse
        addProduct(seller, tops, massimo, "Mulberry Silk Fluid Button Blouse", "mulberry-silk-button-blouse",
                "19-momme grade 6A mulberry silk shirt with French seams, concealed placket, and effortless drape for evening dinners.",
                "3499.00", "2899.00", "MD-TOP-02", "WOMEN", "DATE_NIGHT", "OLD_MONEY", false, "4.8", 33,
                "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=800&q=80",
                "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&q=80",
                List.of("XS", "S", "M", "L"), List.of("Pearl White", "Champagne"));

        // 16. Heavyweight Boxy Atelier Tee
        addProduct(seller, tops, acne, "Heavyweight Organic Boxy Atelier Tee", "heavyweight-boxy-atelier-tee",
                "320gsm organic combed cotton jersey with dropped shoulders and ribbed mock collar for clean streetwear layering.",
                "1799.00", "1499.00", "AC-TOP-03", "UNISEX", "CASUAL", "STREETWEAR", false, "4.7", 61,
                "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80",
                "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=800&q=80",
                List.of("S", "M", "L", "XL"), List.of("Washed Black", "Optic White", "Ash Gray"));

        // 17. Cable-Knit Heritage Polo Sweater
        addProduct(seller, tops, studio, "Merino Cable-Knit Heritage Polo", "merino-cable-knit-polo",
                "Fine Australian merino wool knitted in a classic heritage cable stitch with an open-neck johnny collar.",
                "3999.00", "3499.00", "SM-TOP-04", "MEN", "CASUAL", "OLD_MONEY", false, "4.8", 27,
                "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800&q=80",
                "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&q=80",
                List.of("S", "M", "L", "XL"), List.of("Cream", "Forest Navy"));

        // 18. Relaxed Ivory Linen Resort Trousers
        addProduct(seller, bottoms, mango, "Relaxed Ivory Linen Drawstring Trousers", "ivory-linen-resort-trousers",
                "Breathable coastal linen trousers with tailored front creases and hidden drawstring waist for warm-weather escapes.",
                "2999.00", "2499.00", "MG-TRS-02", "UNISEX", "VACATION", "BOHEMIAN", false, "4.7", 24,
                "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=800&q=80",
                "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&q=80",
                List.of("30", "32", "34", "36"), List.of("Ivory", "Sandstone"));

        // 19. Utility Technical Cargo Tailored Pants
        addProduct(seller, bottoms, acne, "Technical Twill Architectural Cargo Pants", "technical-twill-cargo-pants",
                "Water-repellent Japanese cotton-nylon twill with concealed gusseted pockets and articulated knee darts.",
                "3899.00", "3299.00", "AC-TRS-03", "UNISEX", "CASUAL", "STREETWEAR", false, "4.8", 45,
                "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800&q=80",
                "https://images.unsplash.com/photo-1542272604-780c96856592?w=800&q=80",
                List.of("28", "30", "32", "34", "36"), List.of("Charcoal", "Olive Slate"));

        // 20. Herringbone Heritage Tweed Blazer
        addProduct(seller, outerwear, massimo, "Herringbone Heritage Wool Blazer", "herringbone-heritage-blazer",
                "Half-canvassed British wool herringbone blazer featuring notched lapels and subtle relaxed tailoring.",
                "6999.00", "5999.00", "MD-OUT-03", "UNISEX", "WORKWEAR", "OLD_MONEY", false, "4.9", 36,
                "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&q=80",
                "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&q=80",
                List.of("38", "40", "42", "44"), List.of("Espresso Houndstooth", "Navy"));

        // 21. Cropped Oversized Denim Jacket
        addProduct(seller, outerwear, acne, "Cropped Raw Selvedge Atelier Jacket", "cropped-selvedge-atelier-jacket",
                "Boxy cropped trucker silhouette crafted from rigid 13oz Japanese denim with matte tonal hardware.",
                "4499.00", "3799.00", "AC-OUT-04", "UNISEX", "DATE_NIGHT", "STREETWEAR", false, "4.7", 31,
                "https://images.unsplash.com/photo-1520975954732-35dd22299614?w=800&q=80",
                "https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?w=800&q=80",
                List.of("S", "M", "L", "XL"), List.of("Washed Noir", "Indigo"));

        // 22. Strappy Nappa Leather Block Heel Sandals
        addProduct(seller, footwear, zara, "Strappy Nappa Leather Evening Sandals", "strappy-nappa-evening-sandals",
                "Supple lambskin straps paired with an architectural 65mm block heel for all-evening poise.",
                "4199.00", "3599.00", "ZR-FT-03", "WOMEN", "DATE_NIGHT", "LUXURY", false, "4.8", 29,
                "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800&q=80",
                "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&q=80",
                List.of("36", "37", "38", "39", "40"), List.of("Noir", "Champagne Gold"));

        // 23. Woven Raffia Riviera Tote Bag
        addProduct(seller, accessories, mango, "Handwoven Raffia & Leather Riviera Tote", "handwoven-raffia-riviera-tote",
                "Artisanal hand-braided natural raffia finished with vegetable-tanned saddle leather handles.",
                "2699.00", "2199.00", "MG-ACC-02", "WOMEN", "VACATION", "BOHEMIAN", false, "4.8", 22,
                "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80",
                "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80",
                List.of("ONE SIZE"), List.of("Natural Tan", "Espresso Trim"));

        // 24. Acetate Tortoiseshell Atelier Sunglasses
        addProduct(seller, accessories, cos, "Italian Acetate Atelier Sunglasses", "italian-acetate-sunglasses",
                "Hand-finished Mazzucchelli bio-acetate frames with anti-reflective UV400 tinted mineral lenses.",
                "2199.00", "1799.00", "COS-ACC-03", "UNISEX", "VACATION", "OLD_MONEY", false, "4.9", 44,
                "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&q=80",
                "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&q=80",
                List.of("ONE SIZE"), List.of("Warm Tortoise", "Jet Black"));

        // 25. Cropped Ribbed Merino Cardigan (Tops #6)
        addProduct(seller, tops, cos, "Ribbed Fine Merino Sculpted Cardigan", "ribbed-fine-merino-cardigan",
                "Fitted fine-gauge merino knit cardigan with tonal corozo buttons and elongated flared cuffs.",
                "3199.00", "2699.00", "COS-TOP-05", "WOMEN", "DATE_NIGHT", "MINIMALIST", false, "4.8", 29,
                "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=800&q=80",
                "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&q=80",
                List.of("XS", "S", "M", "L"), List.of("Espresso", "Ivory", "Black"));

        // 26. High-Waisted Silk Satin Palazzo Pants (Trousers #5)
        addProduct(seller, bottoms, zara, "Fluid Silk Satin Palazzo Trousers", "fluid-silk-satin-palazzo",
                "High-waisted wide palazzo trousers cut from luminous heavy silk satin for effortless evening movement.",
                "4499.00", "3799.00", "ZR-TRS-04", "WOMEN", "PARTY", "LUXURY", false, "4.9", 37,
                "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&q=80",
                "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=800&q=80",
                List.of("XS", "S", "M", "L"), List.of("Champagne", "Midnight Black"));

        // 27. Tailored Charcoal Flannel Suit Trousers (Trousers #6)
        addProduct(seller, bottoms, massimo, "Vitale Barberis Flannel Suit Trousers", "charcoal-flannel-suit-trousers",
                "Woven in Biella from brushed virgin wool flannel with side waist adjusters and clean crisp front creases.",
                "4999.00", "4199.00", "MD-TRS-05", "MEN", "FORMAL", "OLD_MONEY", false, "4.9", 41,
                "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800&q=80",
                "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&q=80",
                List.of("30", "32", "34", "36"), List.of("Charcoal Melange", "Midnight Navy"));

        // 28. Belted Cashmere-Blend Wrap Overcoat (Outerwear #5)
        addProduct(seller, outerwear, studio, "Belted Double-Faced Cashmere Wrap Coat", "belted-cashmere-wrap-coat",
                "Hand-finished unlined double-faced wool-cashmere coat with generous shawl collar and waist tie.",
                "10999.00", "9499.00", "SM-OUT-05", "WOMEN", "DATE_NIGHT", "OLD_MONEY", true, "5.0", 53,
                "https://images.unsplash.com/photo-1544441893-675973e31985?w=800&q=80",
                "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&q=80",
                List.of("XS", "S", "M", "L"), List.of("Warm Camel", "Oatmeal"));

        // 29. Relaxed Linen Coastal Safari Jacket (Outerwear #6)
        addProduct(seller, outerwear, mango, "Riviera Belted Linen Safari Overshirt", "riviera-linen-safari-jacket",
                "Structured four-pocket overshirt jacket tailored from heavyweight Belgian linen for warm evening breezes.",
                "5299.00", "4599.00", "MG-OUT-06", "MEN", "VACATION", "BOHEMIAN", false, "4.7", 26,
                "https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?w=800&q=80",
                "https://images.unsplash.com/photo-1520975954732-35dd22299614?w=800&q=80",
                List.of("S", "M", "L", "XL"), List.of("Sandstone", "Sage Olive"));

        // 30. Hand-Burnished Suede Chelsea Boots (Footwear #4)
        addProduct(seller, footwear, massimo, "Goodyear-Welted Suede Chelsea Boots", "suede-chelsea-boots",
                "Water-repellent Italian reverse calf suede Chelsea boots built on a sleek almond last with leather storm welt.",
                "6299.00", "5299.00", "MD-FT-04", "MEN", "DATE_NIGHT", "MINIMALIST", false, "4.9", 48,
                "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&q=80",
                "https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=800&q=80",
                List.of("40", "41", "42", "43", "44"), List.of("Tobacco Suede", "Black Calf"));

        // 31. Braided Leather Capri Resort Slides (Footwear #5)
        addProduct(seller, footwear, mango, "Hand-Braided Nappa Leather Resort Slides", "braided-leather-resort-slides",
                "Artisanal criss-cross braided lambskin leather sandals with cushioned leather footbed for coastal strolling.",
                "2799.00", "2399.00", "MG-FT-05", "WOMEN", "VACATION", "BOHEMIAN", false, "4.7", 34,
                "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800&q=80",
                "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=800&q=80",
                List.of("36", "37", "38", "39", "40"), List.of("Cognac Tan", "Ivory"));

        // 32. Sculpted Pointed-Toe Satin Slingbacks (Footwear #6)
        addProduct(seller, footwear, zara, "Architectural Silk Satin Heel Slingbacks", "architectural-satin-slingbacks",
                "Sharp pointed-toe evening slingbacks wrapped in lustrous silk duchesse satin with minimalist kitten heel.",
                "5199.00", "4499.00", "ZR-FT-06", "WOMEN", "PARTY", "LUXURY", false, "4.8", 31,
                "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800&q=80",
                "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&q=80",
                List.of("36", "37", "38", "39", "40"), List.of("Noir Satin", "Ruby"));

        // 33. 18k Gold-Plated Sculptural Cuff & Hoops Set (Accessories #4)
        addProduct(seller, accessories, studio, "18k Vermeil Sculptural Dome Hoops & Cuff", "vermeil-sculptural-jewelry-set",
                "Recycled sterling silver dipped in 2.5 microns of 18k brushed gold, engineered for lightweight everyday luxury.",
                "2399.00", "1999.00", "SM-ACC-04", "WOMEN", "PARTY", "LUXURY", false, "4.9", 56,
                "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80",
                "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80",
                List.of("ONE SIZE"), List.of("18k Gold", "Rhodium Silver"));

        // 34. Full-Grain Bridle Leather Dress Belt (Accessories #5)
        addProduct(seller, accessories, massimo, "Italian Bridle Leather Reversible Dress Belt", "bridle-leather-dress-belt",
                "Vegetable-tanned Tuscan saddle leather paired with a solid brushed palladium rotating buckle.",
                "1999.00", "1699.00", "MD-ACC-05", "MEN", "WORKWEAR", "OLD_MONEY", false, "4.8", 38,
                "https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=800&q=80",
                "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80",
                List.of("30", "32", "34", "36"), List.of("Black / Espresso", "Cognac"));

        // 35. Printed Como Silk Neckerchief Scarf (Accessories #6)
        addProduct(seller, accessories, zara, "Hand-Rolled Como Silk Twill Scarf", "como-silk-twill-scarf",
                "Printed in Como, Italy on 16-momme silk twill with hand-rolled edges; styles effortlessly around the neck or bag handle.",
                "1899.00", "1599.00", "ZR-ACC-06", "UNISEX", "DATE_NIGHT", "BOHEMIAN", false, "4.9", 27,
                "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80",
                "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80",
                List.of("ONE SIZE"), List.of("Botanical Ivory", "Noir Geometric"));

        // 36. Asymmetric Pleated Satin Cocktail Dress (Dresses #6)
        addProduct(seller, dresses, cos, "Asymmetric Draped Cupro Column Dress", "asymmetric-draped-column-dress",
                "Fluid minimalist column dress featuring an architectural one-shoulder drape and concealed side seam pockets.",
                "5699.00", "4899.00", "COS-DRS-06", "WOMEN", "PARTY", "MINIMALIST", false, "4.8", 32,
                "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80",
                "https://images.unsplash.com/photo-1518622358385-8ea7d0794bf6?w=800&q=80",
                List.of("XS", "S", "M", "L"), List.of("Slate Noir", "Chalk"));

        // 37. Tailored Workwear Midi Dress
        addProduct(seller, dresses, massimo, "Tailored Belted Workwear Midi Dress", "tailored-belted-workwear-midi-dress",
                "A refined midi dress in softly structured crepe, finished with a defined waist and clean notched neckline for a polished workday look.",
                "4999.00", "4299.00", "MD-DRS-07", "WOMEN", "WORKWEAR", "MINIMALIST", false, "4.8", 24,
                "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=800&q=80",
                "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=800&q=80",
                List.of("XS", "S", "M", "L"), List.of("Charcoal", "Espresso"));

        // 38. Relaxed Casual Day Dress
        addProduct(seller, dresses, mango, "Relaxed Cotton Poplin Day Dress", "relaxed-cotton-poplin-day-dress",
                "An easy-fitting cotton poplin midi with a softly gathered waist and breathable feel for relaxed everyday styling.",
                "2999.00", "2499.00", "MG-DRS-08", "WOMEN", "CASUAL", "BOHEMIAN", false, "4.7", 19,
                "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=800&q=80",
                "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=800&q=80",
                List.of("XS", "S", "M", "L"), List.of("Ivory", "Sage"));
    }

    private void seedOutfits() {
        List<Product> products = productRepository.findAll();
        if (products.size() < 8) return;

        // Outfit 1: The Minimalist Executive
        createOutfit("The Minimalist Executive", "the-minimalist-executive",
                "A commanding yet relaxed boardroom look blending Italian tailoring with streamlined footwear.",
                "WORKWEAR", "MINIMALIST", "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&q=80",
                List.of(products.get(1), products.get(2), products.get(3), products.get(4)));

        // Outfit 2: Parisian Chic Weekend
        createOutfit("Parisian Chic Weekend", "parisian-chic-weekend",
                "Effortless casual luxury balancing soft cashmere with durable selvedge raw denim and a classic coat.",
                "CASUAL", "OLD_MONEY", "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80",
                List.of(products.get(0), products.get(6), products.get(1), products.get(4)));

        // Outfit 3: Evening Gala & Party
        createOutfit("Nocturne Satin Gala", "nocturne-satin-gala",
                "A luminous party aesthetic combining liquid silk satin with luxury outerwear and gold accents.",
                "PARTY", "LUXURY", "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800&q=80",
                List.of(products.get(7), products.get(1), products.get(4)));

        // Outfit 4: Midnight Velvet Date Edit
        Product velvetDress = productRepository.findBySlug("noir-velvet-draped-cocktail-dress").orElse(products.get(7));
        Product eveningSandals = productRepository.findBySlug("strappy-nappa-evening-sandals").orElse(products.get(3));
        Product bag = productRepository.findBySlug("sculptural-leather-crossbody").orElse(products.get(4));
        createOutfit("Midnight Velvet Date Edit", "midnight-velvet-date-edit",
                "An intimate candlelit ensemble pairing draped noir velvet with strappy Italian nappa heels.",
                "DATE_NIGHT", "LUXURY", "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=800&q=80",
                List.of(velvetDress, eveningSandals, bag));

        // Outfit 5: Amalfi Linen Resort Escape
        Product maxiDress = productRepository.findBySlug("riviera-linen-tiered-maxi-dress").orElse(products.get(7));
        Product raffiaTote = productRepository.findBySlug("handwoven-raffia-riviera-tote").orElse(products.get(4));
        Product sunnies = productRepository.findBySlug("italian-acetate-sunglasses").orElse(products.get(4));
        createOutfit("Amalfi Linen Resort Escape", "amalfi-linen-resort-escape",
                "Sun-drenched coastal elegance built around breathable flax linen, woven raffia, and tortoise acetate.",
                "VACATION", "BOHEMIAN", "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=800&q=80",
                List.of(maxiDress, raffiaTote, sunnies));

        // Outfit 6: Tokyo Architectural Street Edit
        Product boxyTee = productRepository.findBySlug("heavyweight-boxy-atelier-tee").orElse(products.get(0));
        Product cargoPants = productRepository.findBySlug("technical-twill-cargo-pants").orElse(products.get(6));
        Product denimJkt = productRepository.findBySlug("cropped-selvedge-atelier-jacket").orElse(products.get(8));
        Product sneakers = productRepository.findBySlug("monochrome-lowtop-sneakers").orElse(products.get(9));
        createOutfit("Tokyo Architectural Street Edit", "tokyo-architectural-street-edit",
                "Monochrome boxy proportions combining heavyweight jersey, Japanese twill cargos, and Margom cupsole sneakers.",
                "CASUAL", "STREETWEAR", "https://images.unsplash.com/photo-1520975954732-35dd22299614?w=800&q=80",
                List.of(boxyTee, cargoPants, denimJkt, sneakers));
    }

    private void seedCoupons() {
        if (couponRepository.count() == 0) {
            Coupon c1 = new Coupon();
            c1.setCode("WELCOME10");
            c1.setDiscountType("PERCENTAGE");
            c1.setDiscountValue(new BigDecimal("10.00"));
            c1.setMinOrderValue(new BigDecimal("999.00"));
            c1.setMaxDiscountAmount(new BigDecimal("500.00"));
            c1.setValidFrom(LocalDateTime.now().minusDays(1));
            c1.setValidUntil(LocalDateTime.now().plusYears(1));
            c1.setIsActive(true);
            couponRepository.save(c1);

            Coupon c2 = new Coupon();
            c2.setCode("STYLE20");
            c2.setDiscountType("PERCENTAGE");
            c2.setDiscountValue(new BigDecimal("20.00"));
            c2.setMinOrderValue(new BigDecimal("2999.00"));
            c2.setMaxDiscountAmount(new BigDecimal("1500.00"));
            c2.setValidFrom(LocalDateTime.now().minusDays(1));
            c2.setValidUntil(LocalDateTime.now().plusYears(1));
            c2.setIsActive(true);
            couponRepository.save(c2);

            Coupon c3 = new Coupon();
            c3.setCode("LUXE500");
            c3.setDiscountType("FIXED");
            c3.setDiscountValue(new BigDecimal("500.00"));
            c3.setMinOrderValue(new BigDecimal("4999.00"));
            c3.setMaxDiscountAmount(new BigDecimal("500.00"));
            c3.setValidFrom(LocalDateTime.now().minusDays(1));
            c3.setValidUntil(LocalDateTime.now().plusYears(1));
            c3.setIsActive(true);
            couponRepository.save(c3);
        }
    }

    private Category createCat(String name, String slug, String desc, String img) {
        Category c = new Category();
        c.setName(name);
        c.setSlug(slug);
        c.setDescription(desc);
        c.setImageUrl(img);
        return c;
    }

    private Brand createBrand(String name, String slug, String logo, String desc) {
        Brand b = new Brand();
        b.setName(name);
        b.setSlug(slug);
        b.setLogoUrl(logo);
        b.setDescription(desc);
        return b;
    }

    private void addProduct(SellerProfile seller, Category cat, Brand brand, String title, String slug, String desc,
                            String price, String discPrice, String sku, String gender, String occasion, String styleTag,
                            boolean featured, String rating, int reviews, String img1, String img2,
                            List<String> sizes, List<String> colors) {
        if (productRepository.findBySku(sku).isPresent()) return;
        Product p = new Product();
        p.setSeller(seller);
        p.setCategory(cat);
        p.setBrand(brand);
        p.setTitle(title);
        p.setSlug(slug);
        p.setDescription(desc);
        p.setPrice(new BigDecimal(price));
        if (discPrice != null) p.setDiscountPrice(new BigDecimal(discPrice));
        p.setSku(sku);
        p.setGender(gender);
        p.setOccasion(occasion);
        p.setStyleTag(styleTag);
        p.setIsFeatured(featured);
        p.setRating(new BigDecimal(rating));
        p.setReviewCount(reviews);

        p.getImages().add(new ProductImage(p, img1, true, 0));
        p.getImages().add(new ProductImage(p, img2, false, 1));

        for (String size : sizes) {
            for (String color : colors) {
                ProductVariant v = new ProductVariant();
                v.setProduct(p);
                v.setSize(size);
                v.setColor(color);
                v.setSkuVariant(sku + "-" + size + "-" + color.replaceAll("\\s+", ""));
                v.setStockQuantity(25);
                p.getVariants().add(v);
            }
        }

        productRepository.save(p);
    }

    private void createOutfit(String title, String slug, String desc, String occasion, String styleType, String img, List<Product> prods) {
        if (outfitRepository.findBySlug(slug).isPresent()) return;
        Outfit outfit = new Outfit();
        outfit.setTitle(title);
        outfit.setSlug(slug);
        outfit.setDescription(desc);
        outfit.setOccasion(occasion);
        outfit.setStyleType(styleType);
        outfit.setImageUrl(img);
        outfit.setIsFeatured(true);

        BigDecimal sum = BigDecimal.ZERO;
        String[] roles = {"TOP", "BOTTOM", "OUTERWEAR", "FOOTWEAR"};
        for (int i = 0; i < prods.size(); i++) {
            Product p = prods.get(i);
            BigDecimal pr = p.getDiscountPrice() != null ? p.getDiscountPrice() : p.getPrice();
            sum = sum.add(pr);
            outfit.getItems().add(new OutfitItem(outfit, p, i < roles.length ? roles[i] : "ACCESSORY", i));
        }
        outfit.setTotalPrice(sum);
        outfit.setDiscountPrice(sum.multiply(new BigDecimal("0.85")).setScale(2, java.math.RoundingMode.HALF_UP));
        outfitRepository.save(outfit);
    }
}
