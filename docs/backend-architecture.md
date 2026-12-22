# Doctor Tracker — Backend Architecture Report

## 1. Overview
The **Doctor Tracker** backend is a standalone Node.js + Express.js REST API backed by MongoDB (via Mongoose). It provides secure administrator authentication, doctor and patient management, relationship integrity enforcement, and aggregated dashboard analytics.

## 2. Folder Structure
```text
backend/
├── src/
│   ├── config/
│   │   ├── db.js          # MongoDB connection setup
│   │   └── env.js         # Centralized environment variable loader
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── dashboardController.js
│   │   ├── doctorController.js
│   │   └── patientController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── Admin.js
│   │   ├── Doctor.js
│   │   └── Patient.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── doctorRoutes.js
│   │   └── patientRoutes.js
│   ├── utils/
│   │   ├── queryHelpers.js
│   │   └── seedAdmin.js
│   ├── validators/
│   │   ├── authValidator.js
│   │   ├── doctorValidator.js
│   │   └── patientValidator.js
│   ├── app.js             # Express app, middleware, routes, error handling
│   └── server.js          # Server startup & DB bootstrap
├── .env.example
└── package.json
```

## 3. Request Lifecycle
1. **CORS & Body Parsing:** `cors` (`credentials: true`, `CORS_ORIGIN`), `express.json()`, and `cookie-parser` process incoming requests.
2. **Routing:** Requests route to `/api/health`, `/api/auth`, `/api/doctors`, `/api/patients`, or `/api/dashboard`.
3. **Authentication (`requireAuth`):** Protected routes extract the JWT from either the HTTP-only `token` cookie or `Authorization: Bearer <token>`, verify it with `JWT_SECRET`, confirm the `Admin` exists in MongoDB, and attach `req.admin`.
4. **Validation:** Dedicated validators (`authValidator.js`, `doctorValidator.js`, `patientValidator.js`) sanitize and validate payloads before database calls.
5. **Controllers & Models:** Controllers execute Mongoose queries/aggregations and return structured JSON responses.
6. **Error Handling:** Unmatched routes return `404`; malformed JSON returns `400`; unhandled errors return safe JSON messages without leaking stack traces.

## 4. Database Design & Indexing
### Collections
- **Admin (`admins`):** `name`, `email` (unique), `password` (`select: false`, bcrypt cost 12, stripped in `toJSON`/`toObject`), `createdAt`, `updatedAt`.
- **Doctor (`doctors`):** `name`, `specialization`, `hospital`, `phone`, `email` (unique), `createdAt`, `updatedAt`.
- **Patient (`patients`):** `name`, `condition`, `doctorId` (`ObjectId` ref `Doctor`, required, validated to exist), `createdAt`, `updatedAt`.

### Indexes
- **Admin:** `email` (unique)
- **Doctor:** `email` (unique), `name`, `specialization`, `hospital`, `createdAt (-1)`
- **Patient:** `{ doctorId: 1, createdAt: -1 }`, `condition`, `name`, `createdAt (-1)`

## 5. Authentication & Security
- **No Public Registration:** Admin accounts are created only via `npm run seed:admin` ([seedAdmin.js](file:///d:/programming/projects/Hospital%20managment%20system/backend/src/utils/seedAdmin.js)).
- **Password Security:** Hashed with `bcrypt` (salt rounds: 12) in a Mongoose pre-save hook; never returned in API responses.
- **JWT + HTTP-only Cookie:** Issued on `POST /api/auth/login` with `httpOnly: true`, environment-aware `sameSite`/`secure`, and cleared on `POST /api/auth/logout`.

## 6. API Surface Summary
### Health
- `GET /api/health` — Service & database connection status.

### Authentication (`/api/auth`)
- `POST /api/auth/login` — Authenticate admin and set `token` cookie.
- `POST /api/auth/logout` — Clear `token` cookie.
- `GET /api/auth/me` *(Protected)* — Return current authenticated admin.

### Doctors (`/api/doctors`, Protected)
- `POST /api/doctors` — Create doctor (`409` on duplicate email).
- `GET /api/doctors` — Paginated list with `search`, `specialization`, `hospital`, `startDate`, `endDate`.
- `GET /api/doctors/:id` — Get doctor details.
- `DELETE /api/doctors/:id` — Delete doctor (`409` if patients are still assigned).
- `GET /api/doctors/:id/patients` — Paginated patients for a specific doctor.
- `POST /api/doctors/:id/patients` — Create patient assigned to a specific doctor.
- `DELETE /api/doctors/:id/patients/:patientId` — Delete patient only if assigned to `:id`.

### Patients (`/api/patients`, Protected)
- `GET /api/patients` — Paginated list with populated `doctorId`, `search`, `condition`, `doctorId`, `startDate`, `endDate`.
- `PUT /api/patients/:patientId` — Update patient info (preserving or validating `doctorId`).
- `PATCH /api/patients/:patientId/doctor` — Reassign patient to another existing doctor.
- `DELETE /api/patients/:patientId` — Delete patient by ID.

### Dashboard (`/api/dashboard`, Protected)
- `GET /api/dashboard/stats` — MongoDB `$facet` aggregation returning `totalDoctors`, `totalPatients`, `patientsPerDoctor`, and chronological `dateStats` (with optional `startDate`/`endDate`).
