# BarakahPOS — Point of Sale & Store Management System

BarakahPOS is a full-featured, secure, and responsive point of sale (POS) and inventory management solution built with modern Node.js/Express, MongoDB/Mongoose, React, and Tailwind CSS.

---

## Architecture & Directory Structure

```text
barakahpos/
├── server/                    # Node.js Express REST API backend
│   ├── config/                # Database connection, env loader, security configs
│   ├── features/              # Feature modules (Domain-driven structure)
│   │   ├── auth/              # JWT auth, refresh token rotation, RBAC permissions
│   │   ├── customers/         # Customer registry, purchase history, due tracking
│   │   ├── dashboard/         # Real-time metrics, analytics aggregations
│   │   ├── expenses/          # Store expense management & category tracking
│   │   ├── logo/              # Store branding & logo uploads
│   │   ├── products/          # Inventory catalog, barcodes, stock alerts
│   │   ├── purchases/         # Stock procurement, FIFO lots, purchase orders
│   │   ├── returns/           # Customer return handling & lot inventory restoration
│   │   ├── sales/             # POS checkout, sales history, invoicing, due collection
│   │   ├── search/            # Unified global search across products, customers & invoices
│   │   ├── settings/          # Store settings, currency, low stock thresholds
│   │   └── suppliers/         # Vendor management & purchase order linking
│   ├── middleware/            # Rate limiting, validation, error handling
│   ├── utils/                 # Logging (Winston), date utilities, financial helpers
│   ├── server.js              # Express app bootstrap & graceful shutdown
│   └── package.json           # Server dependencies & scripts
│
├── client/                    # Vite + React single-page frontend
│   ├── public/                # Static assets, favicon, robots.txt
│   ├── src/
│   │   ├── components/        # Reusable UI widgets, form elements, dialogs, tables
│   │   ├── context/           # AuthContext, ToastContext, SettingsContext, ConfirmContext
│   │   ├── features/          # Feature UI pages, components, API clients, and hooks
│   │   ├── hooks/             # Utility hooks (usePageTitle, useRefresh, useGlobalSearch)
│   │   ├── layouts/           # Sidebar, Topbar, DashboardLayout
│   │   ├── services/          # Axios API client, token management, theme constants
│   │   ├── styles/            # Tailwind CSS v4, design tokens, print.css
│   │   ├── App.jsx            # App routes & ProtectedRoute guards
│   │   └── main.jsx           # React DOM root entry
│   ├── index.html             # HTML shell with meta directives & viewport-fit
│   ├── vite.config.js         # Vite configuration & path aliases (@ -> src)
│   └── package.json           # Client dependencies & scripts
│
├── Fix_Delivery/              # Audited remediation packages and test suites
└── tests/                     # Automated unit and integration verification test suites
```

---

## Quick Start & Setup

### Prerequisites
- **Node.js**: Version >= 20.0.0 (Recommended: Node 24 LTS, as specified in `.nvmrc`)
- **npm**: Version >= 10.0.0
- **MongoDB**: Version >= 7.0 (or MongoDB Atlas Replica Set)

### 1. Environment Configuration

#### Backend (`server/.env`)
Create `server/.env` based on `server/.env.example`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/barakahpos
MONGODB_TEST_URI=mongodb://localhost:27017/barakahpos_test
JWT_ACCESS_SECRET=your_super_secret_access_key_min_32_characters_long_12345
JWT_REFRESH_SECRET=your_super_secret_refresh_key_min_32_characters_long_12345
ALLOWED_ORIGINS=http://localhost:5173
TRUST_PROXY=1
LOG_DIR=/app/logs
BACKUP_DIR=/app/backups
```

#### Frontend (`client/.env`)
Create `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 2. Installation & Running

#### Start Backend
```bash
cd server
npm install
npm run dev
```

#### Start Frontend
```bash
cd client
npm install
npm run dev
```

The application will be accessible at `http://localhost:5173`.

---

# BarakahPOS — Deployment & Operations Runbook

## 1. System Requirements & Prerequisites
- **Node.js**: Version >= 20.0.0 (Recommended: Node 24 LTS, as specified in `.nvmrc`)
- **npm**: Version >= 10.0.0
- **MongoDB**: Version >= 7.0
- **Docker & Docker Compose**: (Optional, for containerized production deployment)

---

## 2. Environment Configuration

### Server Environment (`server/.env`)
Create `server/.env` based on `server/.env.example`:
```env
PORT=5000
NODE_ENV=production
MONGODB_URI=mongodb://localhost:27017/barakahpos
JWT_ACCESS_SECRET=your_super_secret_access_key_min_32_characters_long_12345
JWT_REFRESH_SECRET=your_super_secret_refresh_key_min_32_characters_long_12345
ALLOWED_ORIGINS=http://localhost,https://yourdomain.com
TRUST_PROXY=1
LOG_DIR=/app/logs
BACKUP_DIR=/app/backups
```

### Client Environment (`client/.env.production`)
For reverse-proxy / same-origin deployments:
```env
VITE_API_URL=/api
VITE_BASE_URL=
```

---

## 3. Production Deployment with Docker Compose

BarakahPOS includes an out-of-the-box production `docker-compose.yml` that orchestrates MongoDB, the backend API, and the client frontend served through Nginx.

### Start Containers:
```bash
docker compose up -d --build
```

### Services & Ports:
- **Client (Nginx Reverse Proxy)**: Port `80` (routes `/` to React SPA, `/api/` to backend, `/uploads/` to static uploads)
- **Backend API**: Port `5000` (internal container networking)
- **MongoDB**: Port `27017` (internal network, data persisted in volume `mongo_data`)

### Persistent Storage & Volumes:
- `mongo_data`: Houses all persistent database documents (`/data/db`).
- `uploads_data`: Preserves all shop logos and file uploads (`/app/features/logo/uploads`), ensuring no assets are lost on container redeployment.
- `server_logs`: Retains rolling application logs (`/app/logs`).
- `server_backups`: Houses automated database dump archives (`/app/backups`).

---

## 4. Health Checks & Monitoring
- **Health Endpoint**: `GET /health`
  - Returns `200 OK` with `{ "status": "ok", "timestamp": "..." }` when database connectivity is healthy.
  - Used by Docker and container orchestrators for automated healthcheck status.

---

## 5. Logging & Log Rotation
- **Framework**: Winston + Morgan stream integration.
- **Access Logs**: In production, HTTP access logs are formatted using standard Apache/Nginx `combined` format and piped into Winston.
- **Log Files**:
  - `logs/combined.log`: All HTTP access and application info logs.
  - `logs/error.log`: Error logs with full stack traces.
- **Log Rotation**: Built-in size rotation caps each file at `10MB` with a retention of `10` rotating archives (`tailable: true`), completely preventing disk space exhaustion.
- **Crash Safety**: Uncaught exceptions (`uncaughtException`) and unhandled promise rejections (`unhandledRejection`) capture complete stack traces in `error.log`.

---

## 6. Database Backup & Restore Procedures

### Automated Database Backup
Run the automated backup script from the server directory:
```bash
npm run db:backup
```
- Creates timestamped gzip archives: `backups/backup-<ISO_TIMESTAMP>.gz` using native `mongodump`.
- Automatically falls back to Mongoose JSON collection export if `mongodump` binary is not installed in the host environment.
- Automatically retains the `7` most recent archives, rotating out older backups.

### Restoring from Backup:
To restore a backup archive into MongoDB:
```bash
mongorestore --uri="mongodb://localhost:27017/barakahpos" --archive="backups/backup-<TIMESTAMP>.gz" --gzip --drop
```

---

## 7. Process Management (Alternative to Docker)
If running directly on a Linux VPS using PM2:
```bash
# In server directory
npm install --omit=dev
pm2 start server.js --name "barakahpos-api" --max-memory-restart 500M

# In client directory
npm install
npm run build
# Serve client/dist via Nginx
```

---

## 8. Testing & Test Database Prerequisites
- **Server Test Suite**: Uses Jest with automated database connection management via `server/tests/testHelper.js`.
- **Database Safety Guard**: The test helper enforces `assertTestDatabase()` ensuring tests only execute against database URIs containing `"test"` (e.g. `mongodb://localhost:27017/barakah_test`) and strictly aborts if `NODE_ENV === 'production'`.
- **Run Tests**:
  ```bash
  cd server
  npm test              # Run unit & integration tests sequentially
  npm run test:coverage # Run tests with coverage reports in coverage/
  ```

---

## 9. Browser Compatibility & Camera Barcode Scanner Requirements
- **Supported Browsers**:
  - Chrome >= 111, Firefox >= 128 (and ESR), Safari >= 16.4, Edge >= 111.
  - Declared via `browserslist` in `client/package.json` ensuring full compatibility with Tailwind CSS v4.
- **Camera Barcode Scanner Security**:
  - The live camera barcode scanner requires a **Secure Context** (`HTTPS` or `localhost`).
  - Serving over unencrypted HTTP across private network IPs will cause browser security policies to block camera hardware access.

---

## 10. Concurrency, ACID Transactions & High-Performance Checkout
- **Multi-Document Transactions & Concurrency**:
  - The sales checkout, returns, and purchase lot mutations execute inside managed MongoDB ACID transactions (`executeWithTransaction`).
  - Uses `session.withTransaction` for automated retries upon encountering transient transaction write conflicts (`WriteConflict` / `TransientTransactionError`).
  - Production deployments with multiple cashiers require a **MongoDB Replica Set** or **MongoDB Atlas** for multi-document transaction support.
  - In single-node standalone development mode without a replica set, transactions automatically degrade safely to non-transactional operations with an advisory log warning.
- **High-Performance Batched Checkout**:
  - Checkout avoids sequential per-line database queries (`4N` roundtrips).
  - All products and open purchase lots are retrieved via batch `$in` queries.
  - FIFO lot allocation is calculated in-memory, and product stock & lot balances are committed via bulk atomic updates (`bulkWrite`), reducing transaction latency by over 90%.
