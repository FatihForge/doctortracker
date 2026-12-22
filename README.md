# Doctor Tracker

**Doctor Tracker** is a full-stack Hospital Management & Doctor–Patient Registry web application built for healthcare administrators who need calm, reliable oversight of practitioners, patients, and caseload balance from one workspace. Powered by Next.js 16, Express 5, and MongoDB, it streamlines doctor and patient onboarding, single-owner doctor–patient assignment and reassignment with live pending caseload counts, multi-criteria filtering, unified real-time search, image uploads, and aggregated analytics dashboards across both desktop and mobile devices.

**Live Links:**
- **Frontend:** [https://doctortracker-hms.vercel.app](https://doctortracker-hms.vercel.app)
- **Backend API Health:** [https://doctortracker-hms-api.onrender.com/api/health](https://doctortracker-hms-api.onrender.com/api/health)
- **API Documentation (Swagger):** [https://doctortracker-hms-api.onrender.com/api-docs](https://doctortracker-hms-api.onrender.com/api-docs)

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS v4, Axios, Recharts, Lucide Icons, Motion
- **Backend:** Node.js, Express 5, Mongoose 9, JWT (`jsonwebtoken`), `bcrypt`, `multer`, `cors`, `cookie-parser`, Swagger OpenAPI (`swagger-ui-express`)
- **Database:** MongoDB (Atlas or local instance)
- **Deployment:** Vercel (Frontend) + Render (Backend)

---

## Setup Guide

### Prerequisites
- **Node.js** v20+ (LTS recommended) and **npm**
- **MongoDB** (local MongoDB server or a MongoDB Atlas cluster)
- **Git**

### 1. Clone the Repository
```bash
git clone https://github.com/FatihForge/doctortracker.git
cd doctortracker
```

### 2. Backend Setup
Install dependencies and configure environment variables using the included template [`backend/.env.example`](backend/.env.example):

```bash
cd backend
npm install
cp .env.example .env
```

> On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

Update `backend/.env` with your local configuration:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/doctor-tracker
CORS_ORIGIN=http://localhost:3000
JWT_SECRET=replace-with-a-strong-random-secret
JWT_EXPIRES_IN=7d

# Initial Administrator Seed (used by npm run seed:admin)
ADMIN_NAME=Admin
ADMIN_EMAIL=admin@doctortracker.local
ADMIN_PASSWORD=ChangeMe123!
```

Seed the initial administrator account (there is intentionally no public signup route):

```bash
npm run seed:admin
```

Start the backend development server:

```bash
npm run dev
```

Verify the server is running:
- Health Check: `http://localhost:5000/api/health`
- Swagger API Docs: `http://localhost:5000/api-docs`

### 3. Frontend Setup
Open a new terminal, install dependencies, and create `frontend/.env.local` using [`frontend/.env.example`](frontend/.env.example) as a reference:

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser and sign in with the administrator credentials you configured in `backend/.env`.

### 4. Production Verification Commands
```bash
# Frontend lint & production build
cd frontend
npm run lint
npm run build

# Backend production start
cd backend
npm start
```

> **Production Note (Vercel + Render):** Set `NODE_ENV=production` and `CORS_ORIGIN=https://your-frontend.vercel.app` (no trailing slash) on the backend, and `NEXT_PUBLIC_API_URL=https://your-backend.onrender.com/api` (Config / non-sensitive) on Vercel before redeploying.

---

## System Architecture

Doctor Tracker follows a decoupled client–server architecture where the Next.js frontend communicates exclusively with the standalone Express REST API over HTTPS with credentials enabled. MongoDB serves as the single source of truth for administrators, doctors, and patients, while Multer handles validated image uploads served statically from `/uploads`.

```mermaid
flowchart LR
    Admin["Administrator Browser"] --> FE["Next.js 16 Frontend<br/>(Vercel)"]
    FE -->|"Axios (withCredentials: true)"| API["Express 5 REST API<br/>(Render)"]
    API --> CORS["CORS & Body Parsers"]
    CORS --> Auth["JWT Auth Middleware<br/>(HTTP-only Cookie / Bearer)"]
    Auth --> Val["Input Validators"]
    Val --> Ctrl["Domain Controllers"]
    Ctrl --> DB[("MongoDB<br/>(users, doctors, patients)")]
    Ctrl --> FS["Static Uploads<br/>(/uploads, max 2 MB)"]
    API --> Docs["Swagger UI<br/>(/api-docs)"]
```

### Core Service & Data Flow

```mermaid
sequenceDiagram
    participant U as Administrator
    participant FE as Next.js Frontend
    participant API as Express API
    participant DB as MongoDB

    U->>FE: Sign in with email & password
    FE->>API: POST /api/auth/login
    API->>DB: Verify bcrypt hash (users collection)
    DB-->>API: Admin document
    API-->>FE: Set HTTP-only JWT cookie + admin profile

    U->>FE: Reassign patient to another doctor
    FE->>API: GET /api/doctors (includes live patientCount)
    API->>DB: $group patient counts per doctorId
    DB-->>API: Doctors + pending patient counts
    API-->>FE: 200 OK
    FE->>API: PATCH /api/patients/:patientId/doctor
    API->>DB: Validate both IDs & update doctorId (same _id)
    DB-->>API: Updated patient record
    API-->>FE: 200 OK
```

### Key API Endpoints

| Group | Method & Path | Purpose |
| :--- | :--- | :--- |
| **Health** | `GET /api/health` | Service status, environment, and database state |
| **Auth** | `POST /api/auth/login` · `POST /api/auth/logout` · `GET /api/auth/me` | Session login, logout, and current admin lookup |
| **Profile** | `PUT /api/auth/profile` · `PUT /api/auth/password` | Update admin profile details and password |
| **Doctors** | `GET /api/doctors` · `POST /api/doctors` · `GET/PUT/DELETE /api/doctors/:id` | Doctor CRUD with live `patientCount` and delete protection (`409` if assigned) |
| **Patients** | `GET /api/patients` · `GET/PUT/DELETE /api/patients/:patientId` | Global patient directory, filtering, edit, and deletion |
| **Relationship** | `GET/POST /api/doctors/:id/patients` · `PATCH /api/patients/:patientId/doctor` | Create patients under a doctor and safely reassign doctors |
| **Search** | `GET /api/search?q=...` | Unified real-time search across doctors and patients |
| **Dashboard** | `GET /api/dashboard/stats` | MongoDB `$facet` aggregations for KPIs and caseload charts |
| **Uploads** | `POST /api/upload` | Image upload endpoint (JPG/PNG/WebP/GIF, max 2 MB) |

For deeper backend details, see [`docs/backend-architecture.md`](docs/backend-architecture.md) and [`docs/workflow.md`](docs/workflow.md).

---

## Technical Decisions

### 1. Single Current `doctorId` Reference with Strict Deletion Protection
**Decision:** Model the doctor–patient relationship by storing a single required `doctorId` (`ObjectId` referencing `Doctor`) on each `Patient` document, enforce deletion protection (`409 Conflict` when deleting a doctor who still has assigned patients), and compute each doctor's pending caseload dynamically via a single MongoDB `$group` aggregation in `GET /api/doctors` rather than embedding patient arrays inside `Doctor` documents or maintaining a separate counter field.

**Why this approach:**
- **Eliminates synchronization bugs:** Embedding arrays or storing manual `patientCount` counters risks drift whenever a patient is created, deleted, or reassigned concurrently.
- **Preserves record identity:** Reassigning a patient via `PATCH /api/patients/:patientId/doctor` updates only `doctorId`, keeping the patient's `_id`, demographics, and visit history intact while immediately reflecting under the new doctor and disappearing from the previous one.
- **Prevents orphaned records:** Blocking doctor deletion until assigned patients are reassigned guarantees referential integrity across all queries, dashboard aggregations, and detail routes.
- **Avoids N+1 queries:** Aggregating counts for the returned doctor IDs in one `$match` + `$group` pass gives live pending caseload numbers directly inside reassignment dropdowns with zero extra API requests.

### 2. HTTP-Only JWT Cookies with Dual-Mode Verification & Standalone Express API
**Decision:** Keep the Express 5 API completely decoupled from the Next.js frontend and authenticate administrators via signed JWTs stored in HTTP-only cookies (with optional `Authorization: Bearer <token>` header fallback), paired with environment-aware cookie attributes (`sameSite: 'lax'` in local development, `sameSite: 'none'` + `secure: true` in production) and no public registration route.

**Why this approach:**
- **Stronger XSS resistance than `localStorage`:** Marking the session cookie `httpOnly: true` prevents client-side JavaScript from reading or exfiltrating the JWT token.
- **Seamless cross-origin deployment:** Because the frontend (Vercel) and backend (Render) live on separate domains over HTTPS, switching to `sameSite: 'none'` and `secure: true` when `NODE_ENV=production` ensures browser session cookies persist reliably across requests with `withCredentials: true`.
- **Developer & API tooling compatibility:** Accepting `Authorization: Bearer` as a fallback makes testing protected endpoints via Swagger UI (`/api-docs`), Postman, or `curl` straightforward without weakening cookie security in the browser.
- **Clean separation of concerns:** Decoupling the API from Next.js allows independent scaling, clearer validation/middleware layering, straightforward OpenAPI documentation, and reusable REST endpoints for future mobile or internal clients.

---

## Visual Evidence

All screenshots below are sourced from [`docs/Visual-Evidence/`](docs/Visual-Evidence/).

### Desktop Views

| Login Page | Dashboard Overview |
| :---: | :---: |
| ![Login Page Desktop](docs/Visual-Evidence/login-page-pc.png) | ![Dashboard Desktop](docs/Visual-Evidence/dashboard.png) |

| Doctor Directory | Patient Management |
| :---: | :---: |
| ![Doctor List Desktop](docs/Visual-Evidence/doctor-list-pc.png) | ![Patients List Desktop](docs/Visual-Evidence/patients-pc.png) |

### Mobile Views

| Login Page | Dashboard Overview | Mobile Navigation | Admin Profile |
| :---: | :---: | :---: | :---: |
| ![Login Page Mobile](docs/Visual-Evidence/login-page-phone.png) | ![Dashboard Mobile](docs/Visual-Evidence/dashboard-phone.png) | ![Mobile Side Menu](docs/Visual-Evidence/side-menu-phone.png) | ![Admin Profile Mobile](docs/Visual-Evidence/admin-profile-phone.png) |

---

## Documentation & Links

- **Backend Architecture:** [`docs/backend-architecture.md`](docs/backend-architecture.md)
- **Complete Development Workflow:** [`docs/workflow.md`](docs/workflow.md)
- **Environment Templates:** [`backend/.env.example`](backend/.env.example) · [`frontend/.env.example`](frontend/.env.example)
