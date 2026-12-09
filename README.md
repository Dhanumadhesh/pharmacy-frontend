# MediTrack — Medicine Expiry & Pharmacy Stock Management (Frontend)

React frontend for Admin (pharmacy owner) and Staff (employee) roles. It uses the Express API in `../pharmacy-backend` for sign-in, live data, and supported writes.

## Setup
Requires Node.js 20.19+ or 22.12+.

    npm install
    copy .env.example .env
    # Set VITE_API_BASE_URL if the API is not at http://localhost:5000/api
    npm run dev       # http://localhost:5173
    npm run build     # production build in dist/
    npm run preview   # serve the build
    npm test          # FEFO and expiry rule tests

Start the backend first (see `../pharmacy-backend/README.md`). Registering from the frontend creates a Staff account; Admin accounts are created/configured by the backend. Use the account credentials configured in the backend `.env`.

The authentication token is held in `sessionStorage`. Inventory and transactions are loaded from the backend and persisted there.

## Structure
    src/
      components/   common, dashboard, medicines, inventory, sales
      layouts/      app shell (sidebar + top bar)
      pages/        auth, admin, staff
      routes/       route table, guards, navigation config
      context/      API-backed auth and pharmacy data providers
      services/     API client, authentication, and pharmacy API adapters
      data/         mock records
      hooks/ utils/ styles/

## Implemented pages
**Admin:** Dashboard (7 statistics, sales/purchase chart, expiry overview, low stock, next to expire, recent activity), Medicine Catalogue (add, edit, view, delete), Batch Inventory (add, edit, delete empty batches), Expiry & Risk (30/60/90 windows, write-off, CSV), Suppliers (add, edit, delete), Purchases (create and cancel orders), Sales (history and invoices), Stock Adjustment, Employees & Access, Reports (period, charts, CSV, print), Alert Centre, Audit Logs, Settings.

**Staff:** Dashboard, Medicine Search & View, Sales & Billing, Stock & Expiry Check, Sales History (own sales), Profile & Account.

## Business rules shown in the UI
- FEFO allocation across batches, earliest valid expiry first.
- Expired stock is never allocated; a batch counts as expired on its expiry date.
- Insufficient or invalid quantity disables checkout.
- Prescription items need a "prescription checked" confirmation.
- Staff cannot open Admin routes and are not shown purchase cost.
- "Low stock" means sellable units at or below the reorder level (includes out of stock).

## Current API limitations
| Feature | Current behaviour |
|---|---|
| Payments (Cash/UPI/Card) | Payment method is recorded; no money is processed. |
| Medicine images | Drawn placeholders; upload is not supported by this API. |
| Purchase orders | One medicine/batch per form; backend supports draft, receive and cancel. |
| Permission matrix | Reference table; permissions are enforced by the backend. |
| Alerts | Loaded from the backend; email and SMS delivery are not configured. |

Not included in this UI: sales returns, discounts, barcode hardware, multi-branch support.

The API adapter translates frontend display values such as `Active` and `Ordered` into the backend's `ACTIVE` and `DRAFT` values. Checkout is submitted as one idempotent API request; the backend performs stock allocation and validation.

Brand, supplier and people names are invented. Dates are generated relative to today. The BrowserRouter needs an SPA fallback to index.html when hosted.
