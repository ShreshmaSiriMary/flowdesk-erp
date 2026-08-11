# FlowDesk ERP — Mini ERP + CRM Operations Portal

FlowDesk ERP is a polished, production-ready Mini ERP + CRM Operations Portal engineered for wholesale and distribution companies. It manages Customers, Catalog Products, Inventory Stock Movements, Sales Delivery Challans (with snapshot audit & strict transactional stock deduction), CRM Follow-up Timelines, and Role-Based Employee Access Control.

Designed to look and feel like a modern SaaS business platform, FlowDesk ERP demonstrates clean software architecture, database transaction safety, and role authorization.

---

## 🌟 Key Features

1. **Role-Based Access Control (RBAC)**
   - **ADMIN**: Access to all modules, system metrics, and employee account management.
   - **SALES**: Customer CRM, Follow-up agenda, Sales Challan creation, and sales metrics.
   - **WAREHOUSE**: Product catalog, stock IN/OUT adjustments, low-stock warnings, and inventory logs.
   - **ACCOUNTS**: Sales Challan verification, confirm/cancel operations, and revenue statistics.

2. **Customer CRM Module**
   - Customer directory with search, type filtering (Wholesale, Distributor, Retail), and pipeline status (Lead, Active, Inactive).
   - Detailed Customer Profile page featuring GST verification, contact details, next follow-up schedule, and sales challans history.
   - Interactive timeline-style CRM follow-up conversation log.

3. **Product & Inventory Catalog**
   - Product catalog with unique SKU code enforcement, category filters, unit price, and warehouse bin locations.
   - Real-time **Low-Stock Alert System** triggering warnings whenever `currentStock <= minStockAlertQuantity`.
   - Inventory movement audit log tracking every `IN` (replenishment) and `OUT` (sales challan dispatch) stock change with operator attribution.

4. **Sales Challan Module & Transactional Stock Logic**
   - Challan creation wizard with live stock check badges, price calculator, line totals, and grand total.
   - Automatic sequential challan numbering (e.g. `SC-2026-00001`).
   - **Product Snapshot Requirement**: Saves `product_name_snapshot`, `sku_snapshot`, and `unit_price_snapshot` on item creation so historical challans remain accurate even if catalog prices change later.
   - **Critical Stock Transaction Rule**:
     - **Draft Challans**: Do **NOT** reduce warehouse stock.
     - **Confirmed Challans**: Executes an atomic SQL database transaction (`BEGIN` ... `COMMIT`):
       1. Locks all line items and verifies `currentStock >= requestedQuantity`.
       2. If stock is insufficient for ANY product, the transaction is immediately **aborted (ROLLBACK)**, returning HTTP 400 Bad Request with an explicit error: `"Insufficient stock for Product A. Available: 5, Requested: 7."`
       3. If all items pass, stock is reduced, `OUT` stock movement records are created, and status is updated to `CONFIRMED`.
     - **Cancelled Challans**: Restores stock automatically if the challan was previously confirmed.

5. **Visual UI/UX & Developer Ergonomics**
   - Custom HSL-tailored design system built with Vanilla CSS variables and Inter typography.
   - Global Quick Search modal triggered via `Ctrl + K`.
   - Quick Demo Account Switcher on login page for 1-click testing of all 4 roles.
   - Floating toast notification alert system and skeleton loaders.

---

## 🛠️ Mandatory Tech Stack

- **Backend**: Node.js, Express.js, TypeScript, REST APIs
- **Database**: PostgreSQL (with standard `pg.Pool` client + embedded `@electric-sql/pglite` engine for zero-config startup without external Postgres installation)
- **Frontend**: React + Vite, TypeScript, React Router, Axios, Custom HSL CSS Design System, Lucide Icons
- **Authentication**: JWT & Password hashing via `bcryptjs`
- **Validation**: Zod schema validation & Centralized Error Middleware

---

## 🔐 Test User Credentials

| Role | Email Login | Password | Module Access |
|---|---|---|---|
| **👑 ADMIN** | `admin@flowdesk.com` | `Password123!` | All Modules & User Access |
| **💼 SALES** | `sales@flowdesk.com` | `Password123!` | Customers, Follow-ups, Challans, Dashboard |
| **📦 WAREHOUSE** | `warehouse@flowdesk.com` | `Password123!` | Products, Inventory, Stock IN, Dashboard |
| **📊 ACCOUNTS** | `accounts@flowdesk.com` | `Password123!` | Sales Challans Verification, Confirmations |

> 💡 **Tip**: Use the **Quick Demo Account Switcher** buttons on the Login page to test all 4 roles instantly!

---

## 🚀 Quick Start (Local Setup)

### Prerequisites
- Node.js v18+ and npm installed.

### Step-by-Step Installation

```bash
# 1. Clone or navigate to project directory
cd flowdesk-erp

# 2. Install all backend and frontend dependencies
npm run install:all

# 3. Start Backend & Frontend concurrently in development mode
# Backend: http://localhost:5000 | Frontend: http://localhost:3000
npm run dev:backend
# In a second terminal window:
npm run dev:frontend
```

> ⚡ **Zero-Config Database Note**: If you do not have PostgreSQL running locally on port 5432, the backend automatically initializes an embedded PostgreSQL WASM engine (`@electric-sql/pglite`) in `./backend/data/pgdata` and seeds all 4 test users, 10 customers, 15 products, inventory logs, and sales challans!

---

## 🧪 Testing Critical Stock Transaction Flow

To verify the stock validation and transactional integrity:

1. Log in as `sales@flowdesk.com` (or `admin@flowdesk.com`).
2. Go to **Products** and observe **Product A** stock (e.g. `10 units`).
3. Go to **Sales Challans** → **Create Sales Challan**.
4. Select a customer, pick **Product A**, and enter quantity **6**.
5. Click **Save as DRAFT**.
   - **Expected Result**: Challan saved with status `DRAFT`. Product A stock remains **10 units**.
6. Open the created DRAFT challan and click **Confirm & Deduct Stock**.
   - **Expected Result**: Status changes to `CONFIRMED`. Product A stock automatically reduces to **4 units**. An `OUT` movement log is created.
7. Create another Sales Challan for quantity **5** of **Product A** (Available stock is now 4).
8. Attempt to **Confirm** the second challan.
   - **Expected Result**: Backend rejects the confirmation request with HTTP 400 Bad Request: `"Insufficient stock for 'Product A'. Available: 4, Requested: 5. Transaction aborted."` Stock remains strictly **4** (never negative).

---

## 📂 Project Architecture & Folder Structure

```
flowdesk-erp/
├── backend/
│   ├── src/
│   │   ├── config/            # Database pool & PGlite fallback initialization
│   │   ├── controllers/       # Auth, Customers, Products, Inventory, Challans, Followups, Dashboard
│   │   ├── middleware/        # JWT auth, RBAC authorization, Zod request validation, Centralized Error Handler
│   │   ├── routes/            # Express REST API routes
│   │   ├── services/          # Core transactional business logic (Challan confirmation, stock deduction)
│   │   ├── types/             # TypeScript interfaces & User roles
│   │   ├── utils/             # DDL schema.sql, password hashing, JWT generator, database seed script
│   │   ├── validators/        # Zod request validation schemas
│   │   ├── app.ts             # Express app setup & CORS configuration
│   │   └── server.ts          # Server entry point & DB startup
│   ├── .env.example
│   ├── tsconfig.json
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/        # Sidebar, TopNav, GlobalSearchModal, ProtectedRoute
│   │   ├── context/           # AuthContext & ToastContext providers
│   │   ├── pages/             # Login, Dashboard, Customers, CustomerDetail, Products, Inventory, Challans, ChallanCreate, ChallanDetail, Followups, Users, Settings
│   │   ├── services/          # Axios API client interceptor
│   │   ├── styles/            # Custom HSL CSS Design System (index.css)
│   │   ├── types/             # Frontend TypeScript definitions
│   │   ├── App.tsx            # React Router setup & protected routes
│   │   └── main.tsx
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
├── postman/                   # FlowDesk_ERP.postman_collection.json
├── Dockerfile
├── docker-compose.yml
└── README.md
```

---

## 🌐 Production Cloud Deployment Guide

- **Frontend Deployment**: Connect `frontend` directory to **Vercel** or **Netlify**. Set build command: `npm run build` and output directory `dist`.
- **Backend Deployment**: Deploy `backend` directory to **Render** or **Railway**. Set build command: `npm run build` and start command `npm start`.
- **PostgreSQL Database**: Use **Neon**, **Supabase**, or **Render PostgreSQL**. Set the `DATABASE_URL` environment variable on backend.
