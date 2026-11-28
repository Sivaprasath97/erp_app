# Enterprise Analytics & Reporting Hub (Stitch Project 2965689806838540537)

UI designs pulled from **Google Stitch** (`projects/2965689806838540537`).

## 📁 Screens & Mockups
The exported screens are located in [`screens/`](screens/):

| Screen | File | Description |
|---|---|---|
| **Login** | [`screens/login.html`](screens/login.html) | Authentication screen with IBM Carbon design language |
| **Executive Dashboard** | [`screens/executive-dashboard.html`](screens/executive-dashboard.html) | Primary KPI overview, trends, and quick actions |
| **Reports Management** | [`screens/reports-management.html`](screens/reports-management.html) | Filter, create, search, and manage data reports |
| **Analytics** | [`screens/analytics.html`](screens/analytics.html) | Deep-dive telemetry, metrics, charts & distributions |
| **Activity Log & Audit Trail** | [`screens/activity-log.html`](screens/activity-log.html) | Historical audit logs, system events, user activities |
| **Settings & Administration** | [`screens/settings-administration.html`](screens/settings-administration.html) | User management, preferences, integrations |

## 🎨 Design System & Theme (Carbon Enterprise System)
- **Primary Color:** `#0f62fe` (IBM Blue)
- **Background:** `#ffffff` (Pure White) with `#f4f4f4` layered containers
- **Typography:** IBM Plex Sans (`300`, `400`, `600` weight hierarchy)
- **Elevation:** Level 1 (`0 2px 6px rgba(0,0,0,0.1)`), Level 2 (`0 4px 12px rgba(0,0,0,0.12)`)
- **Spacing:** Strict 8px grid

## 🏗 Architecture Specification
See [`docs/architecture-spec.md`](docs/architecture-spec.md) for full-stack data models (MongoDB/Mongoose), REST endpoints, and seeding details specified in the Stitch design.
