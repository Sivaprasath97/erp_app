# Enterprise Analytics & Reporting Hub

Full-stack repository organized into clean tiers: **`frontend/`**, **`backend/`**, and **`db/`**.

## 📁 Project Architecture

```
project/
├── logo.png                          # Core project logo asset
├── frontend/                         # Client-side user interface
│   ├── public/
│   │   ├── index.html                # Interactive screen viewer with brand logo
│   │   ├── logo.png                  # Hosted public logo
│   │   └── screens/                  # 6 Production UI screens (Tailwind + Carbon design)
│   │       ├── login.html
│   │       ├── executive-dashboard.html
│   │       ├── reports-management.html
│   │       ├── analytics.html
│   │       ├── activity-log.html
│   │       └── settings-administration.html
│   ├── src/
│   │   └── assets/
│   │       └── logo.png              # Source logo asset for React/bundler components
│   └── package.json
│
├── backend/                          # REST API & Express microservice
│   ├── src/
│   │   ├── config/db.js              # MongoDB Mongoose connection
│   │   ├── controllers/              # Request handlers
│   │   ├── models/                   # Schemas (User, Report, Activity)
│   │   ├── routes/                   # Endpoint routers
│   │   ├── app.js                    # Express app & middleware
│   │   └── server.js                 # Server entry point
│   ├── .env.example
│   └── package.json
│
├── db/                               # Database schemas, seeds & migrations
│   ├── schemas/                      # Data dictionaries
│   ├── seeds/
│   │   └── seedData.json             # Seed records for Admin, Reports & Activities
│   └── README.md
│
└── stitch-enterprise-analytics/      # Raw pulled Stitch design export
    ├── assets/logo.png
    ├── screens/
    └── index.html
```

## 🚀 Running the Application
The frontend preview server runs on port 3000:
- Open [http://localhost:3000](http://localhost:3000) in your browser.

## ✅ Phase 0 — Authentication CI/CD

Workflow: [`.github/workflows/phase0-auth-ci-cd.yml`](.github/workflows/phase0-auth-ci-cd.yml) — runs on every push and pull request to `main`.

| Stage | Job | What it does |
|-------|-----|--------------|
| CI | **Backend – lint & auth tests** | ESLint + 29 authentication/RBAC tests (`backend/tests/auth.test.js`) against an in-memory MongoDB — no real database or secrets needed |
| CI | **Frontend – lint & build** | ESLint + Vite production build (uploaded as the `frontend-dist` artifact) |
| CD | **Docker – build & publish** | Builds the backend and frontend images. On `main` they are pushed to GHCR as `ghcr.io/<owner>/erp_app-backend` / `-frontend` (tags `latest` + short SHA). Pull requests only verify the images build. |

Covered by the auth tests: registration (hashing, duplicate emails, no self-assigned admin), login (valid/invalid/deactivated), JWT validation (missing, malformed, forged, expired), protected routes, role permissions, and revoking a deleted user's token.

### Run the checks locally
```bash
cd backend  && npm ci && npm run lint && npm test
cd frontend && npm ci && npm run lint && npm run build
```

### Run the published images
```bash
docker run -d --name backend -p 5000:5000 \
  -e MONGO_URI="<your connection string>" -e JWT_SECRET="<long random secret>" \
  -e CORS_ORIGIN="http://localhost:8080" ghcr.io/<owner>/erp_app-backend:latest
docker run -d -p 8080:80 --link backend -e BACKEND_URL=http://backend:5000 \
  ghcr.io/<owner>/erp_app-frontend:latest
```
