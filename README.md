# StyleMatch – AI-Powered Fashion E-Commerce Platform

StyleMatch is a production-oriented, modern AI-powered fashion shopping platform inspired by the minimalist luxury aesthetics of **Zara, Massimo Dutti, COS, and modern luxury ateliers**.

Unlike traditional fashion e-commerce websites that isolate products, StyleMatch allows users to **discover, style, customize, and purchase complete outfit ensembles** calibrated to personal style, budget, occasions, and tonal color theory.

---

## 1. System Architecture

```
stylematch/
├── backend/
│   ├── src/main/java/com/stylematch/
│   │   ├── config/          # Security, OpenAPI, CORS, and DataSeeder
│   │   ├── controller/      # REST API Controllers (Auth, Products, Cart, Orders, Payments, Outfits, Recommendations)
│   │   ├── dto/             # Request & Response DTOs
│   │   ├── entity/          # 24 Relational JPA Entities
│   │   ├── exception/       # Global Exception Handler and custom exceptions
│   │   ├── payment/         # Razorpay SDK integration, signature verification, webhooks, refunds
│   │   ├── repository/      # Spring Data JPA Repositories
│   │   └── service/         # Business logic & Rule-based AI styling engine
│   ├── src/main/resources/
│   │   ├── application.yml  # Global configuration
│   │   ├── application-mysql.yml # MySQL 8+ configuration
│   │   ├── application-h2.yml    # Embedded H2 in-memory dev configuration
│   │   └── db/migration/    # Flyway SQL migrations (V1 schema, V2 seed data)
│   └── pom.xml              # Maven configuration (Java 25, Spring Boot 3.3.4)
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar, Footer, ProductCard, OutfitCard
│   │   ├── context/         # AuthContext, CartContext, WishlistContext
│   │   ├── layouts/         # MainLayout with responsive navigation
│   │   ├── pages/           # Home, Shop, ProductDetail, OutfitBuilder, Recommendations, Cart, Checkout, Dashboard, Admin, Seller
│   │   ├── services/        # Axios API client with JWT interceptor
│   │   └── index.css        # Tailwind CSS luxury aesthetics & typography
│   ├── index.html           # Razorpay Checkout SDK & Google Fonts
│   ├── package.json         # React 18, Vite, Tailwind CSS, Lucide icons
│   ├── tailwind.config.js   # Tailored luxury color palette and fonts
│   └── vite.config.js       # Vite configuration with proxy
│
├── .env.example             # Complete environment variables template
└── README.md                # Comprehensive documentation
```

---

## 2. Technology Stack

### Backend
- **Java 25** & **Spring Boot 3.3.4**
- **Spring Security 6** with **Stateless JWT** (Access + Refresh tokens)
- **Spring Data JPA & Hibernate 6**
- **MySQL 8+** (with optional **H2** local profile)
- **Flyway Database Migrations** (`V1__init_schema.sql`, `V2__seed_data.sql`)
- **Razorpay Java SDK 1.4.7** & **Apache Commons Codec** (HMAC-SHA256 signature verification)
- **Springdoc OpenAPI 2.6.0** (Swagger UI documentation)
- **Bean Validation** (`jakarta.validation`)

### Frontend
- **React.js 18** (Vite build tool)
- **Tailwind CSS 3.4** (Minimalist luxury palette, typography, responsive grid)
- **React Router DOM 6**
- **Axios** (API requests with automatic JWT Bearer token attachment)
- **Context API** (AuthContext, CartContext, WishlistContext)
- **Lucide React** (Modern minimal iconography)
- **Official Razorpay Checkout SDK** (`https://checkout.razorpay.com/v1/checkout.js`)

---

## 3. Real Razorpay Payment Gateway Integration

StyleMatch integrates the **official Razorpay Payment Gateway**. It calculates order amounts strictly on the server, verifies cryptographic HMAC SHA256 signatures, processes webhooks, and supports refunds.

### Payment Flow
1. **Cart Validation & Order Creation**:
   When customer proceeds to checkout, `POST /api/orders` validates inventory and calculates total amount in paise on the server.
2. **Razorpay Order Generation**:
   The backend invokes Razorpay's `orders.create` API with order receipt and amount.
3. **Frontend Checkout Modal**:
   The frontend initializes `window.Razorpay` with `razorpayOrderId` and presents all merchant-enabled payment methods (UPI, Google Pay, PhonePe, Cards, NetBanking, EMI).
4. **Server-Side Signature Verification**:
   Upon customer payment, Razorpay returns:
   - `razorpay_order_id`
   - `razorpay_payment_id`
   - `razorpay_signature`
   The frontend transmits these to `POST /api/payments/verify`.
   The backend hashes `razorpay_order_id + "|" + razorpay_payment_id` with `RAZORPAY_KEY_SECRET` using `HmacSHA256` and verifies it matches byte-for-byte.
5. **Idempotency Protection**:
   Duplicate payment submissions are prevented; order status is updated to `PAID` only once verification passes.
6. **Webhooks (`POST /api/payments/webhook`)**:
   Handles asynchronous bank events (`payment.captured`, `payment.failed`, `refund.processed`). Webhook signatures are verified using `RAZORPAY_WEBHOOK_SECRET`.
7. **Refund Processing (`POST /api/payments/refund`)**:
   Admin can issue partial or full refunds back to the customer's original payment source via Razorpay Refund API.

### How to Connect Your Razorpay Account

1. Log into your **Razorpay Dashboard**: [https://dashboard.razorpay.com/](https://dashboard.razorpay.com/)
2. Navigate to **Settings** → **API Keys** → click **Generate Key**.
3. Copy your `Key Id` and `Key Secret`.
4. From the project root, set your test credentials in the backend PowerShell terminal before starting the backend:
   ```powershell
   $env:RAZORPAY_KEY_ID = 'rzp_test_...'
   $env:RAZORPAY_KEY_SECRET = 'your-test-key-secret'
   $env:RAZORPAY_WEBHOOK_SECRET = 'your-webhook-secret'
   .\run-backend-h2.bat
   ```
5. In a separate PowerShell terminal, set the same public Key ID before starting Vite:
   ```powershell
   Set-Location .\frontend
   $env:VITE_RAZORPAY_KEY_ID = 'rzp_test_...'
   npm run dev
   ```
   Use the same Key ID in both terminals. Keep the Key Secret in the backend only; never put it in frontend variables or source control. Restart both processes after changing credentials.
6. **Webhooks Setup**:
   - Go to **Settings** → **Webhooks** → **Add New Webhook**.
   - URL: `https://your-public-domain.com/api/payments/webhook`
   - Secret: Enter your chosen `RAZORPAY_WEBHOOK_SECRET`.
   - Active Events: select `payment.captured`, `payment.failed`, `refund.processed`.
7. **Switching to Live Mode**:
   - In Razorpay Dashboard, toggle the top switch from **Test Mode** to **Live Mode**.
   - Generate Live API keys and replace `rzp_test_...` with your live `rzp_live_...` credentials.

---

## 4. Default Seed Accounts (Instant 1-Click Access)

| Role | Email | Password | Access Capabilities |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@stylematch.com` | `Password@123` | Executive analytics, all orders, status update, refunds |
| **Seller** | `seller@zara-boutique.com` | `Password@123` | Atelier storefront, publish new garments, seller orders |
| **Customer** | `customer@stylematch.com` | `Password@123` | Full shopping, outfit builder, AI stylist, checkout |

*Tip: On the Login screen, click any of the 3 quick-fill buttons to sign in immediately.*

---

## 5. Setup & Running Instructions

### Prerequisites
- **Java 25** installed (`java -version`)
- **Maven 3.9+** or use included `./mvnw`
- **Node.js 18+** & **npm** (`node -v`, `npm -v`)
- **MySQL 8+** (optional: runs on embedded H2 if MySQL is unavailable)

### Step 1: Database Setup (MySQL 8+)
Create the database in MySQL:
```sql
CREATE DATABASE stylematch_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Step 2: Backend Configuration & Run
1. Open `stylematch/backend/src/main/resources/application-mysql.yml` and set your MySQL username and password (default is `root` / `root`).
2. Run the Spring Boot backend:
   ```bash
   cd stylematch/backend
   mvn spring-boot:run -Dspring-boot.run.profiles=mysql
   ```
   *(Or if running without MySQL, run `mvn spring-boot:run -Dspring-boot.run.profiles=h2` to use embedded in-memory database)*
3. Backend runs at: `http://localhost:8080`
4. Swagger OpenAPI UI is accessible at: `http://localhost:8080/swagger-ui.html`

### Step 3: Frontend Configuration & Run
1. Open a new terminal:
   ```bash
   cd stylematch/frontend
   npm install
   npm run dev
   ```
2. Open your browser at: `http://localhost:5173`

### Hugging Face Fashion Assistant

The floating StyleMatch Assistant uses a small model hosted in a public Hugging Face Gradio Space. This avoids paid Inference Providers, but free ZeroGPU use has daily quotas and can queue or sleep.

1. Create a **public Gradio Space** in [Hugging Face Spaces](https://huggingface.co/new-space).
2. In the Space's **Settings → Hardware**, choose **ZeroGPU**. Free ZeroGPU hosting requires a verified email and an account in good standing that is at least 30 days old; free accounts have a daily GPU quota.
3. Upload the files from `huggingface-space/` into the Space repository and wait for the Space to finish building.
4. Copy the Space's `https://<username>-<space-name>.hf.space` URL and add it to the Render backend service as `HF_SPACE_URL`.
5. Redeploy the backend and test the chat widget.

No Hugging Face API token is needed for this public Space. Do not use the paid `router.huggingface.co` Inference Providers endpoint for this free setup.

To enable email on Render, create a [Brevo](https://www.brevo.com/) account, add a sender under **Settings → Senders**, verify the sender email using the code Brevo emails you, and create an API key. Set `BREVO_API_KEY` and `MAIL_FROM` in the backend service's Environment settings; `MAIL_FROM` must exactly match the verified sender email. A custom domain is not required to verify an email sender, but authenticating a domain is recommended for deliverability. These settings send a welcome message after registration and order details after checkout. Signed-in customers can also email the latest assistant reply to an address they enter and confirm. If Brevo is not configured or rejects a request, transactional email failures are logged and do not prevent registration or checkout; assistant-email requests report delivery errors. See [Brevo's sender setup](https://help.brevo.com/hc/en-us/articles/208836149-Create-a-new-sender-From-name-and-From-email) and [transactional email API](https://developers.brevo.com/docs/send-a-transactional-email).

Messages are sent to your public Space to generate responses, so users should not include passwords, payment details, or other sensitive information.

---

## 6. Key Features Implemented

1. **Atelier Home Page**: Editorial hero banner, trending complete looks, new season arrivals, shop by occasion, brand ethos.
2. **AI Style Recommendations & Fashion Assistant**: Rule-based personalized outfit recommendations plus an interactive Hugging Face-powered styling chatbot.
3. **Visual Outfit Builder**: 5-slot interactive canvas (Top, Bottom, Outerwear, Footwear, Accessory) with real-time total price calculation and 1-click "Add Full Outfit to Bag" with bundle discount.
4. **Catalog with Advanced Filters**: Category, brand, price slider, occasion, style aesthetic, sorting, and live search.
5. **Product Detail**: High-res multi-angle photography, sizes, color swatches, similar garments, and matching outfits.
6. **Persistent Cart & Wishlist**: Stored in backend database per user; cart calculates shipping discounts, promo vouchers (`WELCOME10`, `STYLE20`, `LUXE500`).
7. **Razorpay Checkout**: Seamless pop-up gateway handling UPI, Cards, NetBanking, with server signature verification.
8. **Customer Dashboard**: Track orders, view itemized receipts, manage saved addresses, and calibrate personal Style DNA.
9. **Seller Studio**: Scoped product publishing, inventory tracking, storefront customizer, and seller revenue reports.
10. **Executive Admin Panel**: Store revenue KPIs, total customers, fulfillment workflow (`PENDING` → `CONFIRMED` → `SHIPPED` → `DELIVERED`), and Razorpay refund management.
