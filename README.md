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
