# Database Management: Enterprise Analytics & Reporting Hub

This directory manages database schemas, seeding scripts, and migrations.

## 📁 Structure
- `schemas/`: Contains JSON / schema definitions for MongoDB collections:
  - `User.schema.json`: System users, roles (`admin`, `analyst`, `viewer`), and preferences.
  - `Report.schema.json`: Business intelligence reports, statuses, and metric schemas.
  - `Activity.schema.json`: Audit log entries, event timestamps, and IP metadata.
- `seeds/`:
  - `seedData.json`: Initial dataset containing default admin (`admin@acmereporting.io`), 25 pre-populated reports, and historical activity events.

## 🚀 Running Seeds
To seed a local or cloud MongoDB instance:
```bash
cd backend
npm run seed # or node src/utils/seedData.js
```
