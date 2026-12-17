# SmartHire — Recruitment & Resume Management Platform

SmartHire is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) recruitment and resume management platform designed to connect job seekers with hiring teams through structured, role-based workflows.

---

## Features

### Candidate Portal
- Register and sign in securely with HTTP-only JWT cookies.
- Build and update candidate profile (contact info, location, skills, bio).
- Upload and replace PDF resumes (strict `.pdf` extension, `application/pdf` MIME, magic-byte `%PDF` check, 5 MB limit).
- Browse active job vacancies with keyword search (title, company, location, skills), filters (employment type, experience level), and pagination.
- View full job descriptions, requirements, responsibilities, and apply with an optional cover letter.
- Prevent duplicate applications per job via database compound unique indexing (`candidate + job`).
- Track live application statuses (`Applied`, `Under Review`, `Shortlisted`, `Rejected`, `Hired`) and withdraw non-final applications.
- View real-time application analytics on the Candidate Dashboard powered by Recharts.

### Recruiter Portal
- Register and manage company/recruiter profile.
- Publish, edit, activate/close, and delete job postings.
- View all applicants across all postings or per specific job, and filter by application status.
- Inspect candidate profiles, cover letters, and view/download PDF resumes through authorized API routes only.
- Update applicant statuses in real time.
- Monitor real-time hiring KPIs and pipeline charts on the Recruiter Dashboard.

### Security & Architecture
- Passwords hashed with `bcryptjs` and excluded from all API responses (`select: false` + `toSafeObject()`).
- JWT tokens stored in `httpOnly` cookies (`cookie-parser` + CORS `credentials: true`), with Bearer token fallback for API clients.
- Role-based authorization middleware (`candidate` vs `recruiter`) and strict resource ownership checks (only the job-owning recruiter can edit/delete jobs, view job applicants, update statuses, or access applicant resumes).
- Private resumes stored outside public static directories and served strictly through authenticated, authorized endpoints.
- Centralized error middleware handling invalid ObjectIds, duplicate keys, validation errors, and 404 routes.

---

## Technology Stack

- **Frontend:** React 18 (Vite), JavaScript, Tailwind CSS, React Router DOM v6, Axios, Lucide React, Recharts
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, Multer, Helmet, CORS, Cookie Parser
- **Database:** MongoDB with Mongoose ODM

---

## Architecture & Folder Structure

```text
SmartHire/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── applicationController.js
│   │   ├── authController.js
│   │   ├── dashboardController.js
│   │   ├── jobController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   ├── roleMiddleware.js
│   │   └── uploadMiddleware.js
│   ├── models/
│   │   ├── Application.js
│   │   ├── Job.js
│   │   └── User.js
│   ├── routes/
│   │   ├── applicationRoutes.js
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── jobRoutes.js
│   │   └── userRoutes.js
│   ├── tests/
│   │   └── api.test.js
│   ├── uploads/
│   ├── utils/
│   │   └── generateToken.js
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── common/
    │   │   ├── jobs/
    │   │   └── layout/
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── hooks/
    │   │   └── useAuth.js
    │   ├── pages/
    │   │   ├── candidate/
    │   │   ├── public/
    │   │   └── recruiter/
    │   ├── services/
    │   │   └── api.js
    │   ├── utils/
    │   │   └── constants.js
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
```

---

## Installation & Setup

### 1. Prerequisites
- Node.js (v18+ recommended)
- npm
- MongoDB (local MongoDB instance or MongoDB Atlas connection string)

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env` and set your `MONGODB_URI` and a strong `JWT_SECRET`.

### 3. Frontend Setup
```bash
cd frontend
npm install
```

---

## Environment Variables

### `backend/.env`
| Variable | Description | Example |
|---|---|---|
| `PORT` | Backend server port | `5000` |
| `NODE_ENV` | Runtime environment | `development` |
| `MONGODB_URI` | MongoDB connection URI | `mongodb://127.0.0.1:27017/smarthire` |
| `JWT_SECRET` | Secret key for signing JWTs | `your_long_random_secret` |
| `JWT_EXPIRES_IN` | Token expiration window | `7d` |
| `CLIENT_URL` | Allowed frontend origin for CORS | `http://localhost:5173` |

### `frontend/.env` (Optional in dev; Vite proxies `/api` to `http://localhost:5000`)
| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `/api` |

---

## Running the Application

### Start Backend
```bash
cd backend
npm run dev
```
*(Or `npm start` for production mode.)*

### Start Frontend
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

### Run Backend Integration Tests
```bash
cd backend
npm test
```

---

## API Endpoint Documentation

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register candidate or recruiter (`name`, `email`, `password`, `role`, optional `companyName`)
- `POST /api/auth/login` — Authenticate and set HTTP-only `token` cookie
- `POST /api/auth/logout` — Clear authentication cookie
- `GET /api/auth/me` — Return currently authenticated user

### Users (`/api/users`)
- `GET /api/users/profile` — Get authenticated user's profile
- `PUT /api/users/profile` — Update profile details
- `POST /api/users/resume` — Upload or replace candidate PDF resume (`multipart/form-data`, field `resume`, max 5 MB)
- `GET /api/users/resume` — Securely view/download candidate's own resume

### Jobs (`/api/jobs`)
- `GET /api/jobs` — Search, filter, and paginate active jobs (`search`, `location`, `employmentType`, `experienceLevel`, `page`, `limit`, `mine=true`)
- `GET /api/jobs/:id` — Get full job details
- `POST /api/jobs` — Create job posting (Recruiter only)
- `PUT /api/jobs/:id` — Update job posting (Job owner recruiter only)
- `DELETE /api/jobs/:id` — Delete job posting and associated applications (Job owner recruiter only)

### Applications (`/api/applications`)
- `POST /api/applications` — Apply to a job (Candidate only, prevents duplicates)
- `GET /api/applications/my-applications` — List candidate's submitted applications (filterable by `status`)
- `GET /api/applications/recruiter` — List all applications across recruiter's jobs (filterable by `jobId`, `status`)
- `GET /api/applications/job/:jobId` — List applicants for a specific job (Job owner recruiter only)
- `PUT /api/applications/:id/status` — Update application status (Job owner recruiter only)
- `PUT /api/applications/:id/withdraw` — Withdraw non-final application (Candidate owner only)
- `GET /api/applications/:id/resume` — Securely view/download applicant PDF resume (Candidate owner or Job owner recruiter only)

### Dashboard (`/api/dashboard`)
- `GET /api/dashboard/candidate` — Candidate summary metrics, status chart data, and recent applications
- `GET /api/dashboard/recruiter` — Recruiter summary metrics, pipeline breakdown, applicants-per-job data, and recent applications

---

## Screenshots

*(Add screenshots after running locally: Landing Page, Browse Jobs, Candidate Dashboard, Recruiter Dashboard, and View Applicants.)*

---

## Future Improvements
- Email notifications when application statuses change.
- Saved/bookmarked jobs for candidates.
- Interview scheduling integration with calendar invites.
- Full-text resume parsing and skill-match scoring.
