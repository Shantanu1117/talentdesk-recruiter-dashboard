# TalentDesk — Recruiter Workspace

**TalentDesk — Recruiter Workspace** is a full-stack Applicant Tracking System (ATS) built with the MERN stack. It features a refined **Graphite + Emerald + Warm Ivory** design system, 4 live switchable workspace themes, structured candidate evaluation scorecards, follow-up tasks, saved filter presets, Kanban pipeline synchronization, interview scheduling with a weekly calendar view, and real-time analytics backed by MongoDB.

> Note: TalentDesk is an independent demonstration project built for the TimeTappers internship assignment. It is not an officially launched TimeTappers product or connected to TimeTappers' production systems.

---

## Key Features

### Authentication & Security
- Login, Register, Forgot Password, Reset Password, and Logout
- `bcryptjs` password hashing (12 rounds) and JWT bearer authentication
- Protected dashboard routes, Helmet security headers, strict normalized CORS, reverse-proxy `trust proxy`, rate limiting, `express-validator` backend validation, Zod + React Hook Form frontend validation, and explicit mass-assignment protection
- Settings workspace with profile editing, password change, live workspace metrics, Theme Studio, and keyboard shortcut guide

### Executive Dashboard & Analytics
- Full-width Graphite hero banner with dynamic greeting, live pipeline counters, and date-range filters (`All time`, `90 days`, `30 days`, `7 days`)
- 7 KPI cards with GSAP `AnimatedNumber` counters
- Interactive **Recruitment Journey Flow** (`New → Shortlisted → Interview → Hired` with `On Hold` and `Rejected` branch cards and live conversion rates)
- **Recruiter Productivity Center** with MongoDB-backed follow-up tasks and overdue alerts
- Real-time Recharts visualizations derived strictly from MongoDB aggregations: Status Distribution, Applications Over Time, Experience Distribution, Pipeline Funnel, Interview Activity, Location CTC Benchmarks, Sources, and Round Types
- **Top Candidates Spotlight**, Recent Applicants, Upcoming Interviews, Recently Updated Candidates, and Activity Timeline

### Applicants Management (Core Module)
- All 8 mandatory candidate fields prominently displayed: **Name**, **Total Experience**, **Current Company**, **Current Designation**, **Location**, **Current CTC**, **Current Tenure**, and **Reason for Job Change** — plus Role Applied, Rating, Status, and Actions
- **Table View** and **Card Grid View** switcher
- **Saved Views / Filter Presets** persisted in MongoDB (`/api/filter-presets`)
- Debounced search across name, company, designation, location, email, role, skills, and tags
- Multi-facet filtering (status, starred, min rating, city, experience range, CTC range), multi-column sorting, server-side pagination (`10`/`20`/`50`), and clear-all
- **Bulk Selection & Bulk Status Bar** (`PATCH /api/candidates/bulk-status`) for Shortlist, Hold, and Reject
- **Side-by-Side Candidate Comparison Matrix** (2–3 candidates) with difference highlighting
- **Filtered CSV Export**

### Candidate Profile (Slide-Over Drawer & Full Page `/applicants/:id`)
- Profile Completeness meter calculated dynamically from filled fields
- Interactive 5-star rating, favorite bookmark star, and **Talent Tags Editor**
- **Structured Evaluation Scorecard** (`Technical Skills`, `Communication`, `Relevant Experience`, `Problem Solving`, `Overall Fit`, recommendation, summary) stored in MongoDB
- **Follow-Up Tasks** CRUD linked directly to each candidate
- Dynamic server-generated **PDF Resume Preview & Download** (`GET /api/candidates/:id/resume`)
- Private categorized **Recruiter Notes** with author-only edit/delete authorization
- Chronological Status History, Interview History, and Activity Timeline

### Recruitment Pipeline & Interviews
- **6-Stage Kanban Pipeline** with drag-and-drop, accessible stage selectors, optimistic updates with rollback on error, and live Pipeline Summary Ribbon
- **Internal Interview Scheduler** supporting Screening, Technical, HR, Managerial, and Final Round across Online, Offline, and Phone modes
- **Weekly Calendar View**, **Day-Grouped Agenda View**, and **List View** toggles
- Structured interview feedback (`technicalScore`, `communicationScore`, `recommendation`, `decision`, notes)
- Validates future dates and required URLs for Online interviews; internal scheduling only (no external calendar invites sent)

### Theme Studio & Motion
- 4 switchable themes (`Graphite & Emerald`, `Warm Editorial`, `Nordic Sage`, `Midnight Graphite`)
- Subtle GSAP page/section/KPI motion with `ScrollTrigger` cleanup and `prefers-reduced-motion` support
- Route-level `React.lazy` code splitting and Vite `manualChunks` optimization

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, JavaScript, Vite 6, Tailwind CSS 3, React Router 6, GSAP, Recharts, Lucide React, React Hook Form, Zod, Axios, React Hot Toast |
| Backend | Node.js, Express 4, MongoDB, Mongoose 8, JWT, bcryptjs, express-validator, helmet, cors, express-rate-limit, morgan |
| Testing | Vitest, React Testing Library, Supertest, Playwright |

---

## Local Development Setup

### Prerequisites
- Node.js `>= 18.x`
- npm `>= 9.x`
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI)

### Installation & Seed

```bash
npm run install:all
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
npm run seed
```

### Start Development Servers

```bash
npm run dev:backend
npm run dev:frontend
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5001/api`
- Health check: `http://localhost:5001/api/health`

### Verification Commands

```bash
npm run test:backend
npm run test:frontend
npm run lint:frontend
npm run build:frontend
npx playwright test
```

---

## Demo Recruiter Credentials

| Role | Email | Password |
| --- | --- | --- |
| Lead Recruiter (Admin) | `recruiter@talentdesk.demo` | `TalentDesk@2026` |
| Hiring Manager | `manager@talentdesk.demo` | `Manager@2026` |

*(Demo seed data is completely fictional. Click **Use demo** on `/login` for quick access.)*

---

## Production Deployment (Render + MongoDB Atlas)

This repository includes a ready-to-use [`render.yaml`](render.yaml) Blueprint and SPA fallback [`frontend/public/_redirects`](frontend/public/_redirects).

### 1. Provision MongoDB Atlas
1. Create a free M0 cluster on [MongoDB Atlas](https://cloud.mongodb.com/).
2. Create a dedicated database user with a strong password.
3. Add network access (`0.0.0.0/0` for Render dynamic egress IPs, or Render outbound IPs if on a dedicated plan).
4. Copy the connection string (`mongodb+srv://<user>:<password>@<cluster>.mongodb.net/talentdesk?retryWrites=true&w=majority`).

### 2. Deploy via Render Blueprint (`render.yaml`)
1. Open [Render Dashboard](https://dashboard.render.com/) → **New** → **Blueprint**.
2. Connect the GitHub repository `talentdesk-recruiter-dashboard`.
3. Render automatically provisions:
   - **`talentdesk-backend`** (Node Web Service, `rootDir: backend`, `buildCommand: npm install`, `startCommand: npm start`, `healthCheckPath: /api/health`, auto-generated `JWT_SECRET`, `NODE_ENV=production`).
   - **`talentdesk-frontend`** (Static Site, `rootDir: frontend`, `buildCommand: npm install && npm run build`, `staticPublishPath: dist`, SPA rewrite `/* -> /index.html`).
4. Set the synced environment variables:
   - On **`talentdesk-backend`**: `MONGODB_URI` (your Atlas string) and `CLIENT_URL` (your deployed frontend URL, e.g. `https://talentdesk-frontend.onrender.com`).
   - On **`talentdesk-frontend`**: `VITE_API_URL` (your deployed backend API URL including `/api`, e.g. `https://talentdesk-backend.onrender.com/api`).
5. Trigger a redeploy on the frontend once `VITE_API_URL` is saved.

### 3. Seed the Production Database (One-Time)
From your local machine (without committing secrets), run:

```bash
MONGODB_URI="<your-atlas-uri>" npm run seed --prefix backend
```

### 4. Verify Live Endpoints
- Backend health check: `GET https://<backend-url>/api/health`
- Frontend SPA routes: `/login`, `/`, `/applicants`, `/pipeline`, `/interviews`, `/analytics`, `/settings`

---

## API Overview

- **Health:** `GET /api/health`
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `GET /api/auth/me`, `PUT /api/auth/profile`, `PUT /api/auth/change-password`
- **Candidates:** `GET /api/candidates`, `POST /api/candidates`, `PATCH /api/candidates/bulk-status`, `GET /api/candidates/:id`, `PUT /api/candidates/:id`, `PATCH /api/candidates/:id/status`, `PATCH /api/candidates/:id/evaluate`, `PATCH /api/candidates/:id/scorecard`, `DELETE /api/candidates/:id`, `GET /api/candidates/:id/resume`
- **Interviews:** `GET /api/interviews`, `POST /api/interviews`, `GET /api/interviews/:id`, `PUT /api/interviews/:id`, `DELETE /api/interviews/:id`
- **Notes:** `GET /api/candidates/:id/notes`, `POST /api/candidates/:id/notes`, `PUT /api/notes/:id`, `DELETE /api/notes/:id`
- **Tasks:** `GET /api/tasks`, `POST /api/tasks`, `PATCH /api/tasks/:id`, `DELETE /api/tasks/:id`
- **Filter Presets:** `GET /api/filter-presets`, `POST /api/filter-presets`, `DELETE /api/filter-presets/:id`
- **Dashboard & Activity:** `GET /api/dashboard/overview`, `GET /api/dashboard/analytics`, `GET /api/activity`, `GET /api/candidates/:id/activity`

---

## Known Limitations
- Password reset generates hashed expiring tokens in MongoDB; configure an SMTP provider for production email delivery.
- Interview scheduling is internal only (no external Google Calendar or Zoom OAuth integration).
- Resumes are dynamically generated as PDFs from stored candidate records rather than uploaded to S3/cloud object storage.
