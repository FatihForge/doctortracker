# DOCTOR TRACKER

# Complete Development Plan & Coding Agent Instructions

**Project Type:** Full-Stack Doctor & Patient Management System

**Development Approach:** Phase-by-Phase Implementation with Manual Verification and User Approval.

**Primary Goal:** Build a clean, professional, secure, maintainable, and fully responsive application that satisfies every requirement of the original assignment.

---

# 1. PROJECT OVERVIEW

Build a secure administrative web application named **Doctor Tracker**.

The application will allow authenticated administrators to manage doctors and their corresponding patients.

The application must include:

- Secure administrator authentication.
- Doctor management.
- Patient management.
- Dashboard and data visualization.
- Search, filtering, and pagination.
- MongoDB query optimization.
- API validation and error handling.
- Professional UI/UX.
- Fully responsive frontend.
- Swagger API documentation.
- Complete README and technical documentation.

IMPORTANT:

The original assignment PDF is the primary source of truth.

Implement only the features explicitly required by the assignment. Do not independently add extra features, unnecessary modules, or complicated functionality.

# 2. MANDATORY TECHNOLOGY STACK

Use the following technologies.

## Frontend

- Next.js (App Router)
- React
- JavaScript
- Tailwind CSS
- Axios
- Recharts

## Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt

## API Documentation

- RESTful API
- Swagger / OpenAPI

## Architecture

The project must have two separate applications.

1. Frontend: Next.js application.
2. Backend: Standalone Node.js + Express application.

The frontend must communicate with the backend through REST API endpoints.

Do not implement backend business logic inside Next.js API routes.

Do not merge the frontend and backend into one application.

Use only the required technologies. Additional packages may be installed only when genuinely necessary. Explain why a new dependency is required before adding it.

---

# 3. STRICT PROJECT SCOPE

The assignment requirements must be followed exactly.

Do not introduce additional features simply because they are common in clinic management applications.

## 3.1 Authentication

Required:

- Administrator login.
- Secure password handling.
- JWT-based authentication.
- Authentication middleware.
- Protected API endpoints.
- Protected frontend routes.
- Logout.

Do not create a public registration system or multiple user roles.

## 3.2 Doctor Management

Required:

- Create a Doctor.
- View all Doctors.
- Search Doctors.
- Filter Doctors.
- Date-wise filtering.
- Pagination.
- View corresponding Patients for each Doctor.
- Add new Patients under a specific Doctor.
- Delete Patients from a Doctor's patient list.

Doctor fields:

- Name
- Specialization
- Hospital
- Phone
- Email

## 3.3 Patient Management

Required:

- List all Patients.
- Edit Patient information.
- Delete Patients.
- Pagination.
- Search.
- Date-wise filtering.
- Patient-condition filtering.

The assignment does not specify every Patient field.

Use a minimal practical data structure containing only the fields required for the functionality.

Suggested initial fields:

- Name
- Condition
- Doctor ID
- Created At
- Updated At

Do not create an extensive medical-record system.

## 3.4 Dashboard

Required analytics:

- Total Doctors.
- Total Patients.
- Patients per Doctor.
- Date-based statistics.
- Charts and graphs.

All statistics must come from actual database data.

Do not hardcode dashboard numbers.

## 3.5 Explicitly Prohibited Additional Features

Do not add these unless the user explicitly approves them:

- Appointment booking.
- Prescription management.
- Medical history.
- Medicine inventory.
- Billing or payments.
- Staff management.
- Multiple roles and complex permissions.
- Email or SMS notifications.
- WhatsApp integration.
- Doctor registration portal.
- Patient registration portal.
- AI features.
- Advanced unrelated reporting.
- Any other feature outside the assignment.

IMPORTANT:

The assignment does not explicitly require Doctor editing. Do not add Doctor Update functionality without approval.

---

# 4. CRITICAL: CLEAN CODE AND FOLDER STRUCTURE RULES

This section is extremely important.

Coding agents often generate unnecessary files, complicated folder structures, duplicated logic, and poorly organized code.

That is not acceptable in this project.

The priority is clean, understandable, maintainable code—not generating the maximum number of files or writing code as quickly as possible.

## 4.1 Plan Before Creating Files

Before implementing any phase:

1. Inspect the existing project.
2. Understand the current folder structure.
3. Identify the exact files needed.
4. Determine which existing files need modification.
5. Briefly explain the implementation approach.
6. Create only the files required for the current task.

Never create files randomly.

Never reorganize existing working code without a clear reason.

## 4.2 Strict Folder Structure Rules

Follow these rules:

- Use a simple, conventional folder structure.
- Every folder must have a clear purpose.
- Never create empty folders.
- Never create folders for hypothetical future features.
- Never create multiple folders with overlapping responsibilities.
- Do not create unnecessary `helpers`, `common`, `shared`, and `utils` folders with duplicate purposes.
- Do not create a separate file for every tiny function.
- Do not split related code into too many directories.
- Avoid unnecessary `index.js` barrel files.
- Do not create duplicate configuration files.
- Do not create unnecessary documentation files.
- Do not create backup files such as `old`, `final2`, `version3`, or similar.
- Do not create unnecessary abstractions or architectural layers.
- Do not install monorepo tooling without a genuine requirement.
- Remove unused files and empty folders.

If a folder is not needed, do not create it.

## 4.3 Clear Separation of Responsibilities

Keep responsibilities straightforward.

Backend:

- Routes: Define API endpoints and connect the required middleware/controllers.
- Controllers: Handle HTTP requests and responses.
- Models: Define MongoDB schemas.
- Middleware: Handle authentication and shared request processing.
- Validators: Validate incoming data.
- Services: Use only when business logic is substantial or genuinely shared.
- Config: Database and environment configuration.

Frontend:

- App: Application routes and layouts.
- Components: Reusable UI components.
- Services: Centralized API communication.
- Hooks: Reusable hooks when actually needed.
- Lib: Shared configuration and small utilities when appropriate.

Do not introduce repository patterns, factories, adapters, dependency injection, or other complicated architecture without a demonstrated need.

## 4.4 Bad Coding Practices Are Not Acceptable

Never:

- Put the entire application in one giant file.
- Put all backend logic inside route files.
- Write database queries throughout frontend components.
- Duplicate the same logic in multiple files.
- Use meaningless variable names.
- Use empty catch blocks.
- Silently ignore errors.
- Return fake success responses.
- Hardcode dashboard statistics.
- Keep mock data in the final application.
- Leave temporary debugging code.
- Leave unused imports.
- Leave dead code.
- Leave placeholder implementations for required features.
- Leave TODO comments for unfinished required functionality.
- Create buttons that do nothing.
- Create unfinished routes.
- Disable linting to hide problems.
- Suppress warnings without understanding them.
- Install unnecessary dependencies.
- Create unnecessary React components.
- Use unnecessary global state management.

## 4.5 Avoid Overengineering

Use the simplest architecture that satisfies the assignment.

Do not make the project more complicated than necessary.

Do not introduce an additional library if the existing stack already provides the required functionality.

Do not create unnecessary layers between API routes, controllers, models, and services.

Use reusable components where they provide genuine value. Do not create components merely to make the folder structure look larger.

## 4.6 Code Quality Before Phase Completion

Before reporting a phase as completed, inspect the changed code and ask:

- Is the code understandable?
- Is the folder structure still organized?
- Are there unnecessary files?
- Is there duplicated logic?
- Are unused dependencies present?
- Are there unused components?
- Are there placeholder implementations?
- Did the agent add anything outside the assignment scope?
- Can the code be simplified without reducing maintainability?

Fix identified problems before requesting approval.

---

# 5. SUGGESTED PROJECT STRUCTURE

Use this as the starting guideline.

Do not create all folders in advance. Create them progressively when they are actually needed.

doctor-tracker/
│
├── frontend/
│ ├── app/
│ │ ├── login/
│ │ └── dashboard/
│ │ ├── doctors/
│ │ └── patients/
│ │
│ ├── components/
│ ├── services/
│ ├── hooks/
│ ├── lib/
│ └── public/
│
├── backend/
│ └── src/
│ ├── config/
│ ├── models/
│ ├── routes/
│ ├── controllers/
│ ├── middleware/
│ ├── validators/
│ └── utils/
│
├── docs/
│ └── design-references/
│
├── .gitignore
└── README.md

Important:

- Do not create unused folders.
- Add backend services only if they are genuinely necessary.
- Keep configuration centralized.
- Keep `.env` files out of Git.
- Store UI reference images inside `docs/design-references/`.
- Remove unnecessary folders at the end of each phase.

---

# 6. MANDATORY DEVELOPMENT WORKFLOW

The entire project must be developed one phase at a time.

Never execute the entire development plan in one instruction.

Every phase must follow this process:

### Step 1: Inspect

Inspect the current project and understand the relevant requirements.

### Step 2: Plan

Identify the files and functionality required for the current phase.

### Step 3: Implement

Complete only the current phase.

Do not start another phase automatically.

### Step 4: Agent Verification

The Coding Agent must test its own implementation.

Run relevant:

- Tests.
- Lint checks.
- Build checks.
- API checks.
- Code inspections.
- Error checks.

Fix any identified problems before reporting completion.

### Step 5: Completion Report

Provide:

- What was implemented.
- Files created.
- Files modified.
- Files deleted.
- Dependencies added or removed.
- Tests performed.
- Actual test results.
- Known problems.
- Manual verification instructions.

### Step 6: User Verification

The user will manually inspect and test the implementation.

For backend functionality, the user will primarily use Postman.

### Step 7: Approval

Wait for explicit user approval.

If the user finds a problem, fix it within the current phase.

Do not proceed until approval is received.

IMPORTANT:

Agent-side verification is not the same as user approval.

The user controls the development progression.

---

# 7. DEVELOPMENT PHASES

# PHASE 01 — PROJECT SETUP & ARCHITECTURE

## Objective

Set up the frontend and backend applications independently with a clean foundation.

## Tasks

1. Inspect the repository before making changes.
2. Create the root project structure.
3. Initialize Next.js using App Router.
4. Use JavaScript.
5. Install and configure Tailwind CSS.
6. Install only necessary frontend dependencies.
7. Initialize Node.js and Express in the backend folder.
8. Configure environment variables.
9. Prepare MongoDB connection configuration.
10. Configure CORS.
11. Create a basic backend health-check endpoint.
12. Configure `.gitignore`.
13. Create frontend and backend `.env.example` files.
14. Add clear development scripts.
15. Ensure the frontend and backend run independently.

Do not implement business features in this phase.

## Agent Verification

Verify:

- Frontend starts successfully.
- Backend starts successfully.
- Both applications run independently.
- Environment variables load correctly.
- Health-check API works.
- No installation errors remain.
- No unnecessary folders or files exist.

## User Verification

The user will:

- Inspect the folder structure.
- Run the frontend.
- Run the backend.
- Test the health endpoint.

**STOP. Wait for user approval before PHASE 02.**

---

# PHASE 02 — DATABASE DESIGN & CONFIGURATION

## Objective

Design and implement the MongoDB database models.

## Required Collections

### User

Fields:

- Name.
- Email.
- Password.
- Created At.
- Updated At.

Requirements:

- Unique email.
- Secure password hashing.
- Never expose password hashes in normal API responses.

### Doctor

Fields:

- Name.
- Specialization.
- Hospital.
- Phone.
- Email.
- Created At.
- Updated At.

### Patient

Fields:

- Name.
- Condition.
- Doctor ID.
- Created At.
- Updated At.

Requirements:

- Each Patient must belong to an existing Doctor.
- Use appropriate Mongoose references.
- Validate required fields.
- Support required search and filtering operations.

## Database Optimization

Create suitable indexes for:

- Doctor search fields.
- Doctor creation date.
- Patient search fields.
- Patient condition.
- Patient creation date.
- Patient doctor reference.

Create only useful indexes.

Do not create redundant indexes.

## Administrator Setup

Provide a controlled method to create the initial administrator account.

Do not implement public registration.

## Agent Verification

Verify:

- MongoDB connection.
- All three schemas.
- Required-field validation.
- Email uniqueness.
- Patient-Doctor relationship.
- Indexes.
- Password security.

## User Verification

The user will inspect the database structure and verify sample records.

**STOP. Wait for approval before PHASE 03.**

---

# PHASE 03 — AUTHENTICATION & AUTHORIZATION BACKEND

## Objective

Implement secure administrator authentication.

## Tasks

### Login API

POST `/api/auth/login`

Required functionality:

- Accept email and password.
- Validate request data.
- Find the administrator.
- Compare password using bcrypt.
- Generate JWT after successful authentication.
- Return appropriate response.
- Handle invalid credentials.

### Authentication Middleware

Implement reusable authentication middleware.

It must:

- Read the authentication token.
- Verify JWT.
- Identify the authenticated administrator.
- Reject missing tokens.
- Reject invalid tokens.
- Reject expired tokens.

### Protected APIs

All management and dashboard APIs must require authentication.

### Logout

Implement appropriate logout/token handling for the selected authentication strategy.

Prefer properly configured HTTP-only cookies when compatible with the architecture. Configure CORS and credentials correctly.

Do not expose credentials or JWT secrets in the source code.

Do not add multiple roles or complicated permission systems.

## Agent Verification

Test:

1. Valid login.
2. Incorrect password.
3. Nonexistent email.
4. Missing fields.
5. Invalid input.
6. Missing token.
7. Invalid token.
8. Expired token.
9. Protected API access.

## User Postman Verification

The Coding Agent must provide:

- Request method.
- URL.
- Headers.
- Request body.
- Expected success response.
- Expected error responses.

The user will test the authentication system using Postman.

**STOP. Wait for user approval before PHASE 04.**

---

# PHASE 04 — DOCTOR MANAGEMENT BACKEND

## Objective

Implement all Doctor Management APIs.

## Required APIs

### 1. Create Doctor

POST `/api/doctors`

Fields:

- Name.
- Specialization.
- Hospital.
- Phone.
- Email.

Validate and save the Doctor.

### 2. Get All Doctors

GET `/api/doctors`

Requirements:

- List all Doctors.
- Server-side pagination.
- Total record count.
- Current page information.

### 3. Doctor Search

Support searching by:

- Name.
- Specialization.
- Hospital.
- Email.

### 4. Doctor Filtering

Implement:

- Date-wise filtering.
- Other relevant filters based on Doctor fields.

Allow search and filtering to work together.

### 5. Doctor Details

GET `/api/doctors/:id`

Return the relevant Doctor information.

### 6. View Doctor's Patients

GET `/api/doctors/:id/patients`

Requirements:

- Return only Patients belonging to the selected Doctor.
- Verify Doctor existence.
- Support pagination where appropriate.

### 7. Add Patient Under Doctor

POST `/api/doctors/:id/patients`

Requirements:

- Verify Doctor existence.
- Validate Patient information.
- Associate the Patient with the selected Doctor.
- Save Patient.
- Return created information.

### 8. Delete Patient From Doctor's List

Implement a deletion endpoint that checks the Patient belongs to the specified Doctor before deleting it.

Never allow deletion through an unrelated Doctor reference.

## Agent Verification

Test every endpoint.

Also test:

- Invalid IDs.
- Missing fields.
- Invalid data.
- Search.
- Filtering.
- Pagination.
- Unauthorized access.
- Patient-Doctor relationships.

## User Verification

The user will test all Doctor Management APIs through Postman.

Provide exact request examples.

**STOP. Wait for user approval before PHASE 05.**

---

# PHASE 05 — PATIENT MANAGEMENT BACKEND

## Objective

Implement the dedicated Patient Management APIs.

## Required APIs

### 1. List All Patients

GET `/api/patients`

Requirements:

- Return all Patients.
- Include relevant Doctor association where needed.
- Server-side pagination.
- Total record count.

### 2. Search Patients

Support relevant Patient search fields.

### 3. Filter Patients

Implement:

- Date-wise filtering.
- Patient-condition filtering.

### 4. Edit Patient

PUT `/api/patients/:id`

Requirements:

- Verify Patient exists.
- Validate updated information.
- Update Patient data.
- Preserve valid Doctor association.
- Return updated information.

### 5. Delete Patient

DELETE `/api/patients/:id`

Requirements:

- Verify Patient exists.
- Delete the specified Patient.
- Return appropriate response.

### 6. Pagination

Search, filters, and pagination must work together.

Use server-side pagination.

## Agent Verification

Test:

- Patient listing.
- Search.
- Condition filtering.
- Date filtering.
- Pagination.
- Patient editing.
- Patient deletion.
- Invalid Patient IDs.
- Invalid Doctor references.
- Unauthorized requests.

## User Verification

The user will test all Patient Management APIs through Postman.

**STOP. Wait for user approval before PHASE 06.**

---

# PHASE 06 — DASHBOARD ANALYTICS BACKEND

## Objective

Implement the backend statistics required by the dashboard.

## Required Endpoint

GET `/api/dashboard/stats`

## Required Statistics

1. Total Doctors.
2. Total Patients.
3. Patients per Doctor.
4. Date-based Statistics.

## Requirements

- Use MongoDB aggregation where appropriate.
- Return structured chart-friendly data.
- Use actual database records.
- Handle empty database conditions.
- Avoid unnecessary queries.
- Ensure statistics match actual database records.
- Require authentication.

Do not hardcode dashboard data.

Do not add unrelated analytics.

## Agent Verification

Verify:

- Doctor count.
- Patient count.
- Patients per Doctor.
- Date-based calculations.
- Empty database behavior.
- Aggregation accuracy.
- Query efficiency.

## User Verification

The user will test the dashboard API in Postman and compare its results with database records.

**STOP. Wait for approval before PHASE 07.**

---

# PHASE 07 — BACKEND FINAL REVIEW & OPTIMIZATION

## Objective

Complete and stabilize the entire backend before frontend development.

This is a mandatory phase.

## Tasks

### Code Review

Review:

- Folder structure.
- Routes.
- Controllers.
- Models.
- Middleware.
- Validation.
- Error handling.
- Authentication.
- Database operations.

### Security Review

Verify:

- Password hashing.
- JWT verification.
- Protected endpoints.
- Environment variables.
- Input validation.
- Safe error responses.
- CORS.
- Sensitive information exposure.

### Performance Review

Verify:

- MongoDB indexes.
- Search queries.
- Filtering.
- Pagination.
- Aggregation.
- Unnecessary database queries.

### Code Quality Review

Remove:

- Unused files.
- Unused imports.
- Dead code.
- Empty folders.
- Unnecessary dependencies.
- Duplicate logic.
- Temporary code.

### Regression Testing

Retest every previously implemented backend feature.

No existing functionality should break.

## Completion Requirement

The backend must be fully functional before frontend work begins.

All required backend features must pass verification.

## User Verification

The user will conduct a final complete Postman testing session.

Provide a complete API testing checklist.

**Do not start Swagger or frontend until the user approves the complete backend.**

---

# PHASE 08 — SWAGGER / OPENAPI DOCUMENTATION

## Objective

Create complete API documentation after backend implementation and verification.

## Requirements

Configure Swagger UI with OpenAPI.

Document:

- API title and description.
- Base URL.
- Authentication.
- HTTP methods.
- Endpoints.
- Path parameters.
- Query parameters.
- Request body.
- Response schemas.
- HTTP status codes.
- Error responses.
- Example requests.
- Example responses.

Organize the APIs into:

1. Authentication.
2. Doctors.
3. Patients.
4. Dashboard.

Configure authentication in Swagger so protected APIs can be tested using its authorization mechanism.

The documentation must accurately reflect the actual backend implementation.

Do not document nonexistent APIs.

## Agent Verification

Verify:

- Swagger UI opens.
- All APIs are documented.
- Schemas are accurate.
- Authentication works.
- Protected endpoints can be tested.
- Responses match backend behavior.

## User Verification

The user will inspect Swagger and test selected APIs.

**STOP. Wait for approval before PHASE 09.**

---

# PHASE 09 — FRONTEND DESIGN & IMPLEMENTATION

## Objective

Build a highly professional, modern, visually appealing, and fully responsive frontend using Next.js.

IMPORTANT:

Frontend design quality is a major priority.

Coding agents often generate generic layouts, inconsistent spacing, poor typography, and incomplete mobile responsiveness.

Such results are not acceptable.

The frontend must look like a professionally designed healthcare/clinic management SaaS application.

## 9.1 UI Design Reference Images

The user will provide UI reference screenshots inside:

`docs/design-references/`

These images may include:

- Dashboard.
- Doctor list.
- Patient list.
- Login page.
- Sidebar.
- Forms.
- Tables.
- Charts.
- Mobile layouts.

Before writing frontend code:

1. Inspect every supplied image.
2. Understand the visual design.
3. Identify typography and color palette.
4. Observe spacing and alignment.
5. Understand the layout and component design.
6. Prepare a visual implementation plan.
7. Follow the references consistently.

Do not start designing before inspecting the reference images.

If reference images are missing or cannot be accessed, ask the user to provide them.

Do not replace the reference design with a generic admin dashboard template.

## 9.2 UI/UX Quality Requirements

The UI must have:

- Professional healthcare dashboard appearance.
- Modern visual design.
- Consistent typography.
- Proper spacing and hierarchy.
- Clean layout.
- Consistent color palette.
- Professional cards.
- Well-designed tables.
- Properly designed forms.
- Consistent buttons.
- Appropriate icons.
- Clear navigation.
- Professional modals.
- Loading states.
- Empty states.
- Error states.
- Success feedback.

Avoid:

- Random colors.
- Inconsistent spacing.
- Oversized components.
- Poor typography.
- Unnecessary gradients.
- Excessive animations.
- Cluttered layouts.
- Generic unfinished templates.

## 9.3 RESPONSIVE DESIGN IS MANDATORY

The application must work properly on:

- Desktop.
- Laptop.
- Tablet.
- Mobile phones.

Test the following viewport widths:

- 1440px.
- 1024px.
- 768px.
- 390px.
- 360px.

Specific requirements:

- Sidebar must adapt on smaller screens.
- Navigation must work on mobile.
- Tables must remain usable.
- Forms must fit the viewport.
- Modals must fit mobile screens.
- Cards must rearrange properly.
- Charts must resize properly.
- Buttons must remain accessible.
- No text overflow.
- No unintended horizontal page scrolling.
- No broken or overlapping components.

Do not simply shrink the desktop layout.

Implement deliberate mobile-responsive layouts.

## 9.4 Required Pages

Only implement the following application pages.

### A. Login Page

Required:

- Email input.
- Password input.
- Show/hide password.
- Form validation.
- Loading state.
- Error messages.
- Successful login handling.

No public registration page.

### B. Dashboard Page

Display:

- Total Doctors.
- Total Patients.
- Patients per Doctor.
- Date-based Statistics.
- Charts and Graphs.

Use Recharts.

All displayed data must come from backend APIs.

### C. Doctors Page

Required:

- Doctor list.
- Create Doctor.
- Search Doctors.
- Filtering.
- Date-wise filtering.
- Pagination.
- View Doctor details.
- View corresponding Patients.
- Add Patient under a Doctor.
- Delete Patient from a Doctor's list.

Use appropriate tables, forms, and modals.

### D. Patients Page

Required:

- Patient list.
- Search.
- Filtering.
- Date-wise filtering.
- Patient-condition filtering.
- Pagination.
- Edit Patient.
- Delete Patient.

## 9.5 Every Button and Interaction Must Work

This is mandatory.

All visible interactions must be functional.

Including:

- Navigation links.
- Buttons.
- Search.
- Filters.
- Date controls.
- Pagination.
- Form submission.
- Edit actions.
- Delete actions.
- Modal open/close.
- Logout.
- Any chart interactions presented as interactive.

Never create decorative buttons that do nothing.

Every form must include:

- Proper validation.
- Required-field indicators.
- Loading state.
- Error messages.
- Success feedback.

Use confirmation dialogs for destructive actions.

## 9.6 API Integration

Use the already completed and documented backend APIs.

Requirements:

- Centralized API configuration.
- Consistent authentication handling.
- Proper error handling.
- Loading states.
- Empty states.
- Real backend data.
- Server-side search.
- Server-side filtering.
- Server-side pagination.
- Proper data refresh after create/edit/delete.

Do not use mock data in the final application.

Do not create local-only CRUD functionality that bypasses the backend.

## 9.7 Frontend Code Quality

- Keep components organized.
- Avoid giant page components.
- Use reusable components where appropriate.
- Centralize API calls.
- Avoid unnecessary state management.
- Avoid duplicated logic.
- Avoid unnecessary useEffect chains.
- Avoid unnecessary re-renders.
- Keep code readable.
- Do not over-engineer the frontend.

## Agent Verification

Verify:

- All pages render correctly.
- All APIs integrate correctly.
- All buttons work.
- All forms work.
- Search works.
- Filters work.
- Pagination works.
- CRUD operations work.
- Authentication works.
- Responsive layouts work.
- No browser console errors.
- No broken navigation.
- No mock data remains.

## User Verification

The user will manually inspect the complete UI and functionality.

Pay special attention to:

- Visual design.
- Mobile responsiveness.
- Table usability.
- Navigation.
- Buttons.
- Forms.
- Modals.

**STOP. Wait for user approval before PHASE 10.**

---

# PHASE 10 — COMPLETE APPLICATION TESTING

## Objective

Perform complete end-to-end testing.

### Authentication Testing

- Valid login.
- Invalid login.
- Protected pages.
- Protected APIs.
- Logout.
- Unauthorized access.

### Doctor Management Testing

- Create Doctor.
- View Doctors.
- Search.
- Filter.
- Pagination.
- Doctor details.
- View associated Patients.
- Add Patient.
- Delete Patient from the correct Doctor.

### Patient Management Testing

- View Patients.
- Search.
- Condition filter.
- Date filter.
- Pagination.
- Edit Patient.
- Delete Patient.

### Dashboard Testing

- Total Doctors.
- Total Patients.
- Patients per Doctor.
- Date-based statistics.
- Chart accuracy.

### UI/UX Testing

- Desktop.
- Laptop.
- Tablet.
- Mobile.
- Navigation.
- Buttons.
- Forms.
- Modals.
- Tables.
- Empty states.
- Loading states.
- Error states.
- Success messages.

### Technical Testing

- API error handling.
- Invalid input.
- Network failures.
- Database consistency.
- Duplicate submissions.
- Query performance.
- Browser console errors.
- Broken links.
- Non-functional buttons.

### Bug Fixing Workflow

When an issue is found:

1. Record the issue.
2. Identify its root cause.
3. Fix the problem.
4. Retest the affected functionality.
5. Perform related regression tests.

Do not mark the application complete while critical bugs remain.

## User Verification

The user will conduct complete manual testing.

**STOP. Wait for approval before PHASE 11.**

---

# PHASE 11 — README & DOCUMENTATION

## Objective

Complete the documentation required by the assignment.

The README must include these five sections.

### 1. Description

A one-paragraph elevator pitch explaining:

- What Doctor Tracker is.
- Its purpose.
- Main capabilities.

### 2. Setup Guide

Include:

- Prerequisites.
- Repository cloning.
- Frontend installation.
- Backend installation.
- Environment setup.
- MongoDB configuration.
- Initial administrator setup.
- Running frontend and backend.
- `.env.example` files.

### 3. System Architecture

Explain:

- Frontend.
- Backend.
- Database.
- API communication.
- Authentication flow.
- Data flow.

Include a diagram if appropriate.

### 4. Technical Decisions

Explain two actual technical decisions.

Examples:

- Why JWT authentication was selected.
- Why MongoDB aggregation was used for dashboard analytics.

Explain decisions that were actually implemented.

### 5. Visual Evidence

Include high-quality screenshots:

- Login page.
- Dashboard.
- Doctors page.
- Patients page.
- Desktop view.
- Mobile view.

Also include:

- Swagger documentation URL.
- Frontend URL.
- Backend URL.
- GitHub repository information.

## Verification

Verify:

- Setup instructions.
- Environment examples.
- Architecture explanation.
- Technical decisions.
- Screenshots.
- No credentials or secrets exposed.

**STOP. Wait for approval before PHASE 12.**

---

# PHASE 12 — DEPLOYMENT & FINAL SUBMISSION

## Objective

Deploy the frontend and backend separately and prepare the final assignment submission.

## Tasks

1. Deploy frontend.
2. Deploy backend.
3. Configure production environment variables.
4. Connect MongoDB.
5. Configure production CORS.
6. Configure authentication.
7. Verify production API URLs.
8. Verify Swagger availability.
9. Test the deployed application.
10. Verify all required features.
11. Check GitHub repository for exposed credentials.

## Final Submission Checklist

- [ ] Frontend deployed.
- [ ] Backend deployed.
- [ ] MongoDB connected.
- [ ] Authentication works.
- [ ] Doctor management works.
- [ ] Patient management works.
- [ ] Dashboard works.
- [ ] Search works.
- [ ] Filtering works.
- [ ] Pagination works.
- [ ] Responsive design verified.
- [ ] Swagger available.
- [ ] README completed.
- [ ] Desktop screenshots included.
- [ ] Mobile screenshots included.
- [ ] GitHub repository ready.
- [ ] No critical bugs.
- [ ] No exposed credentials.

## Final Deliverables

1. Live project URL.
2. GitHub repository URL.
3. Login credentials if required by the evaluator.

---

# 8. REQUIRED PHASE COMPLETION REPORT

At the end of every phase, the Coding Agent must provide this report.

PHASE: [Phase Number and Name]

STATUS: Completed / Blocked

1. WORK COMPLETED

- List all implemented functionality.

2. FILES CREATED

- List newly created files.

3. FILES MODIFIED

- List modified files.

4. FILES DELETED

- List deleted files.

5. DEPENDENCIES

- List packages added or removed.
- Explain why they were needed.

6. VERIFICATION

- Commands executed.
- Tests performed.
- Actual results.

7. USER VERIFICATION

- Exact steps the user should follow.
- Postman examples when applicable.

8. KNOWN ISSUES

- List remaining problems honestly.
- Mention anything not tested.

9. SCOPE CHECK

- Confirm no unapproved feature was added.

10. CODE QUALITY CHECK

- Confirm no unnecessary folders.
- Confirm no unnecessary files.
- Confirm no duplicated logic.
- Confirm no dead code.
- Confirm no placeholders.
- Confirm no unused dependencies.

WAITING FOR USER APPROVAL.

Never claim a test passed unless it was actually executed and passed.

Clearly distinguish between tested, untested, and incomplete functionality.

---

# 9. FINAL INSTRUCTIONS TO THE CODING AGENT

You are responsible for developing this Doctor Tracker assignment.

Your priorities:

1. Follow the original assignment requirements exactly.
2. Write clean, readable, maintainable code.
3. Keep the project folder structure simple and organized.
4. Never create unnecessary files, folders, components, or dependencies.
5. Avoid duplicated code and overengineering.
6. Complete backend development first.
7. Allow the user to verify backend functionality through Postman.
8. Complete backend optimization and regression testing.
9. Create Swagger documentation after backend approval.
10. Inspect and follow supplied UI design references.
11. Develop a professional and fully responsive frontend.
12. Make every required button and interaction functional.
13. Complete end-to-end testing.
14. Prepare README and deployment.

## START INSTRUCTION

Start with:

**PHASE 01 — PROJECT SETUP & ARCHITECTURE ONLY.**

Do not start Phase 02 or any later phase.

After completing Phase 01:

- Run the required checks.
- Inspect the code.
- Review the folder structure.
- Remove unnecessary files and empty folders.
- Provide the required phase completion report.
- Give the user exact manual verification instructions.
- Ask for explicit approval.
- STOP and wait.

The user controls phase progression.

Do not automatically continue to the next phase.

**FINAL GOAL: Build a clean, secure, reliable, professional, assignment-compliant application. The goal is not to generate the largest codebase or the most complicated architecture.**
