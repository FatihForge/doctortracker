# Doctor Tracker — Complete Development & System Workflow

This document describes the end-to-end engineering workflow, architecture, data flow, and release checklist for the **Doctor Tracker** application.

---

## 1. Repository Layout

```text
doctortracker/
├── backend/                  # Standalone Node.js + Express 5 + MongoDB API
│   ├── src/
│   │   ├── config/           # Environment loader, DB connection, OpenAPI/Swagger config
│   │   ├── controllers/      # Route handlers for auth, doctors, patients, dashboard
│   │   ├── middleware/       # JWT verification and file upload handling
│   │   ├── models/           # Mongoose schemas (Admin -> users, Doctor, Patient)
│   │   ├── routes/           # Express routers (/health, /auth, /doctors, /patients, /dashboard, /search, /upload)
│   │   ├── utils/            # Query helpers, admin seeding script
│   │   ├── validators/       # Payload sanitization and validation
│   │   ├── app.js            # Express app setup, CORS, static /uploads, error handling
│   │   └── server.js         # Process bootstrap and database connection
│   ├── .env.example          # Required backend environment variable template
│   └── package.json
├── frontend/                 # Standalone Next.js 16 (App Router) + Tailwind CSS v4 app
│   ├── app/
│   │   ├── dashboard/        # Caseload analytics, KPI cards, charts, roster
│   │   ├── doctors/          # Doctor card directory and /doctors/[id] profile view
│   │   ├── patients/         # Patient table/cards, inline edit, and /patients/[id] profile view
│   │   ├── profile/          # Admin profile and password management
│   │   ├── login/            # Administrator sign-in
│   │   ├── icon.svg          # Unified brand favicon
│   │   └── globals.css       # Design tokens, base styles, reduced-motion keyframes
│   ├── components/           # Shared shell, modals, filters, pagination, uploads, brand mark
│   ├── hooks/                # Session and auth state hooks
│   ├── lib/                  # Axios client, validation helpers, badge styles, overlay helpers
│   ├── services/             # Typed API wrapper modules by domain
│   └── package.json
├── docs/                     # Architecture and workflow documentation
└── .gitignore                # Excludes secrets, uploads, build output, and local tooling files
```

---

## 2. End-to-End Application Flow

```mermaid
flowchart LR
    U["Administrator"] --> UI["Next.js Frontend"]
    UI --> API["Express REST API"]
    API --> AUTH["JWT Cookie / Bearer Middleware"]
    AUTH --> VAL["Request Validators"]
    VAL --> CTRL["Domain Controllers"]
    CTRL --> DB[("MongoDB")]
    CTRL --> FS["Local Uploads (/uploads)"]
```

### Runtime Lifecycle
1. **Authentication:** Administrators sign in via `POST /api/auth/login`. The backend verifies credentials using `bcrypt` (cost 12) and issues a signed JWT in an HTTP-only `token` cookie (also accepting `Authorization: Bearer <token>`).
2. **Session Verification:** Protected pages call `GET /api/auth/me` via `useAuth()`. Unauthenticated requests redirect to `/login`; unknown routes redirect to `/dashboard` when signed in or `/login` when signed out.
3. **API Communication:** The frontend uses a shared Axios instance configured with `withCredentials: true` and centralized error message extraction.
4. **Validation & Persistence:** Backend validators sanitize inputs and enforce business rules before writing to MongoDB.
5. **Media Storage:** Uploaded images are validated and stored under `backend/uploads/` (gitignored), or external image URLs can be supplied directly with fallback initials when an image fails to load.

---

## 3. Core Engineering Workflows

### 3.1 Local Setup
1. Install Node.js LTS and dependencies in both apps separately:
   - `backend/`: `npm install`
   - `frontend/`: `npm install`
2. Create local environment files from templates (never commit real `.env` files):
   - Copy `backend/.env.example` to `backend/.env` and configure local database connection, signing secret, CORS origin, and admin seed values.
   - Set `NEXT_PUBLIC_API_URL` in `frontend/.env.local` pointing to the backend API base URL.
3. Seed the initial administrator account:
   - `cd backend && npm run seed:admin`
4. Run both servers in separate terminals:
   - Backend: `cd backend && npm run dev`
   - Frontend: `cd frontend && npm run dev`

### 3.2 Authentication & Admin Account Workflow
- There is no public signup endpoint; admin accounts are seeded explicitly via CLI.
- Admin records are stored in the `users` collection via the `Admin` Mongoose model (`password` excluded by default and stripped in JSON serialization).
- Authenticated administrators can update their name, email, and profile photo (`PUT /api/auth/profile`) and change their password (`PUT /api/auth/password`) from `/profile`.

### 3.3 Doctor & Patient Management Workflow
```mermaid
sequenceDiagram
    participant Admin
    participant Frontend
    participant API
    participant MongoDB

    Admin->>Frontend: Add patient under doctor
    Frontend->>API: POST /api/doctors/:id/patients
    API->>MongoDB: Verify doctor exists & save patient with doctorId
    MongoDB-->>API: Created patient
    API-->>Frontend: 201 Created

    Admin->>Frontend: Reassign patient to another doctor
    Frontend->>API: GET /api/doctors (with live patientCount)
    API->>MongoDB: Aggregate patient counts per doctor
    MongoDB-->>Frontend: Doctor list + pending counts
    Frontend->>API: PATCH /api/patients/:patientId/doctor
    API->>MongoDB: Validate patient & new doctor, update doctorId
    MongoDB-->>API: Updated record (same _id)
    API-->>Frontend: 200 OK
```

- **Relationship Rule:** Every patient holds exactly one current `doctorId` reference to an existing doctor.
- **Reassignment:** Updating `doctorId` via `PATCH /api/patients/:patientId/doctor` preserves the patient's `_id` and details, immediately updating both doctors' patient lists and pending counts.
- **Deletion Protection:** `DELETE /api/doctors/:id` returns `409 Conflict` while any patients remain assigned to that doctor. Assigned patients must be reassigned or removed first.
- **Live Pending Counts:** `GET /api/doctors` attaches `patientCount` via a single MongoDB `$group` aggregation so reassignment and edit dropdowns display each doctor's current caseload without extra API calls.

### 3.4 Input Validation & Filtering Workflow
- **Phone Validation:** Digits-only sanitization on input with strict length checks (`10–15` digits, optional leading `+`).
- **Date Bounds:**
  - Filter ranges accept valid `YYYY-MM-DD` dates within 6 months back to 1 month ahead.
  - Patient visit dates disallow past dates and cap scheduling at 1 month ahead.
- **Date Presets:** Shared `DateRangeFilter` provides `All`, `Today`, `7 days`, `30 days`, `3 months`, and `Custom` (popover on desktop, bottom sheet on mobile).
- **Unified Search:** `GET /api/search?q=...` queries doctors (name, specialization, hospital, phone, email) and patients (name, condition, phone, address, blood group) concurrently for the debounced header search bar.

### 3.5 Media Upload Workflow
- `POST /api/upload` accepts JPG, PNG, WebP, and GIF files up to **2 MB** via `multer`.
- Uploaded files are served statically from `/uploads` and ignored by Git (`backend/uploads/`).
- The shared `ImageUpload` component supports both file upload and direct image URLs, with graceful initials fallback on load failure.

### 3.6 Dashboard & Analytics Workflow
- `GET /api/dashboard/stats` runs MongoDB `$facet` aggregations to return total doctors, total patients, per-doctor patient counts, and date-based addition trends.
- The **Patients per doctor** bar chart dynamically assigns four brand-aligned caseload colors relative to the maximum patient count (`Peak`, `High`, `Balanced`, `Light`), shortens long axis labels, shows full details in the hover tooltip, and navigates to `/doctors/[id]` on bar click.

---

## 4. UI, Responsive & Accessibility Workflow

- **Design System:** Consistent sage, white, deep teal (`#09473e`), and lime (`#ccf056`) tokens defined in `frontend/app/globals.css`, paired with `Plus Jakarta Sans` and `JetBrains Mono`.
- **High-Contrast Typography:** Sharp muted (`#4b5c55`) and secondary (`#33443e`) ink colors ensure clear legibility across light surfaces and sidebar elements.
- **Desktop Layout:** Fixed `238px` left sidebar with a symmetrical `12px` workspace frame gap (`lg:pl-[250px]`), single-row non-shifting filter toolbars (`xl:flex-nowrap`), inline edit rows/forms (no edit popups), and adaptive `AppShell` header subtitles.
- **Mobile Layout:**
  - Static icon-only `BrandMark` header with smart hide-on-scroll-down / show-on-scroll-up behavior.
  - Slide-in navigation drawer with backdrop fade, `Escape` close, and `inert` state when closed.
  - Single compact `Filter` button opening a scrollable bottom sheet (`MobileFilterSheet`) containing all filter controls.
  - Dedicated mobile patient cards with full inline editing, single-column wrapping doctor cards, centered mobile profile headers, compact `Prev | Page X / Y | Next` pagination, and 40–44px touch targets.
- **Accessibility & Motion:** Shared `frontend/lib/overlayHelpers.js` provides ref-counted body scroll locking (safe for nested overlays), focus trapping, focus restoration on close, and topmost-only `Escape` dismissal. Transitions and animations honor `prefers-reduced-motion`.
- **Brand Consistency:** One shared `BrandMark` component powers the sidebar/mobile header, login screen, and `frontend/app/icon.svg` favicon.
- **Condition & Blood Group Badges:** `frontend/lib/conditionStyles.js` deterministically maps medical conditions to distinct, readable tinted pills; blood group badges use a unified green badge style.

---

## 5. Development & Change Workflow

1. **Inspect First:** Review the current branch, working tree, related models/controllers/components, and existing conventions before editing.
2. **Scoped Changes:** Keep backend and frontend modifications strictly focused on the task at hand; avoid unrelated refactors or unnecessary dependencies.
3. **Verify Before Committing:**
   - Frontend lint: `cd frontend && npm run lint`
   - Frontend production build: `cd frontend && npm run build`
   - Backend checks: validate affected endpoints, status codes, and MongoDB queries against real edge cases (e.g., invalid IDs, duplicate emails, doctor deletion with assigned patients, date bounds).
   - Responsive check: verify layout stability across mobile (`320px–430px`), tablet (`768px`), and desktop (`1024px–1440px`).
4. **Repository Hygiene:**
   - Review `git status` and `git diff --stat` before staging.
   - Never commit `.env`, `.env.local`, credentials, keys, uploaded user media (`backend/uploads/`), or local tooling files.
   - Only stage necessary source and documentation files.
5. **Commit & Push:**
   - Use clear conventional commit messages (`feat:`, `fix:`, `refactor:`, `style:`, `docs:`, `chore:`).
   - Push to `origin/main` after verification passes.

---

## 6. Deployment Checklist

- Configure production environment variables securely in the hosting platform (database URI, strong random signing secret, exact frontend `CORS_ORIGIN`, cookie security flags).
- Run `npm run seed:admin` once in the production environment, then rotate credentials as needed.
- Ensure persistent object/disk storage is configured for uploaded images if running in ephemeral containers.
- Build and verify frontend (`npm run build`) with the production `NEXT_PUBLIC_API_URL`.
- Verify `/api/health`, `/api-docs`, login/logout cookies over HTTPS, CRUD operations, search, filtering, and dashboard aggregations after deployment.
