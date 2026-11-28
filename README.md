# PrepMaster V2 — Smart Catering & Meal-Prep Operations System

**PrepMaster V2** is a full-stack order management, kitchen operations, and delivery tracking platform built specifically for daily high-protein meal-prep and catering businesses. It streamlines the entire lifecycle from guest checkout and WhatsApp order parsing to kitchen display execution (KDS) and courier dispatch.

---

## Core Capabilities

- **Public Catalog & Guest Checkout:** Account-free ordering via WhatsApp number identification, supporting both **Regular Orders** and **7–30 Day Multi-Menu Subscriptions** with per-item preparation options (_Raw Marinated_ vs. _Cooked Ready-to-Eat_).
- **WhatsApp Order Paste Parser:** Rule-based text parser that converts unstructured customer chat orders from WhatsApp into structured, validated order drafts in seconds.
- **Dynamic Price Snapshot & Settings:** Centralized management of per-portion cooking surcharges, locking unit prices and surcharges at checkout to preserve historical financial accuracy.
- **Dual Payment Verification:** Integrated **Midtrans Snap** payment gateway (idempotent webhook handling) alongside manual bank transfer verification for direct WhatsApp orders.
- **Role-Based Internal Operations:**
  - **Admin:** Product catalog & photo management, order backoffice, payment verification, courier assignment, AI meal suggestions, and revenue analytics.
  - **Chef (KDS):** Real-time kitchen queue (`queued` → `cooking` → `ready`) that automatically groups and dispatches ready items into customer delivery manifests.
  - **Courier:** Mobile-friendly daily delivery manifest with status tracking (`assigned` → `delivering` → `delivered`).
- **Asynchronous Notifications & AI Assistance:** Background queue workers for WhatsApp/notification dispatching upon payment confirmation and AI-powered meal plan recommendations.

---

## Tech Stack

| Layer            | Technology                                                           |
| :--------------- | :------------------------------------------------------------------- |
| **Backend API**  | PHP 8.3+, Laravel 13, Laravel Sanctum (Token-based RBAC)             |
| **Database**     | PostgreSQL (Relational schema with strict `CHECK` constraints)       |
| **Frontend SPA** | React 18, Vite, Tailwind CSS, shadcn/ui, Lucide Icons                |
| **Integrations** | Midtrans Snap API, Queue Worker (RabbitMQ / Database), OpenRouter AI |

---

## Project Structure

```text
Smart_OrderSystem_v2/
├── backend/                 # Laravel 13 REST API (/api/v1)
│   ├── app/
│   │   ├── Http/            # Controllers & RoleMiddleware
│   │   ├── Models/          # Eloquent Models & Relationships
│   │   ├── Support/         # PhoneNormalizer & Business Helpers
│   │   └── Traits/          # Standardized ApiResponse Formatter
│   ├── database/            # PostgreSQL Migrations & Seeders
│   └── routes/api/          # Modular API Route Definitions
├── frontend/                # React + Vite Single Page Application
│   └── src/
│       ├── components/      # Reusable UI & Route Guards
│       ├── context/         # AuthContext & Session State
│       ├── layouts/         # Role-Aware Dashboard Shell
│       ├── lib/             # Centralized Axios Client
│       ├── pages/           # Public Storefront & Staff Portals
│       └── services/        # API Service Layer
└── docs/                    # API Contracts & UI Design System
```

---

## Local Development Setup

### Prerequisites

- PHP >= 8.3 & Composer
- Node.js >= 20 & npm
- PostgreSQL >= 15

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
```

Configure your PostgreSQL credentials in `backend/.env`:

```env
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=prepmaster_v2
DB_USERNAME=postgres
DB_PASSWORD=your_password
SESSION_DRIVER=file
```

Run database migrations, storage symlink, and seeders:

```bash
php artisan storage:link
php artisan migrate:fresh --seed
php artisan serve
```

The API will be available at `http://127.0.0.1:8000/api/v1`.

### 2. Frontend Setup

Open a new terminal window:

```bash
cd frontend
cp .env.example .env
npm install
```

Ensure `frontend/.env` points to your local API:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Start the development server:

```bash
npm run dev
```

Access the application at `http://localhost:5173`.

---

## Default Staff Accounts (Development Seeder)

All seeded accounts use the password `password123`:

| Role                 | Email                    | Default Route      |
| :------------------- | :----------------------- | :----------------- |
| **Administrator**    | `admin@prepmaster.com`   | `/admin/dashboard` |
| **Kitchen Chef**     | `chef@prepmaster.com`    | `/kitchen`         |
| **Delivery Courier** | `courier@prepmaster.com` | `/deliveries`      |

---

## License

Proprietary — Built and maintained by **Muhammad Rian Nabil Maulana**.
