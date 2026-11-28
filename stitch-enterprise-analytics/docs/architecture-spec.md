# Full-Stack Reporting & Dashboard Architecture Specification

## Overview
A high-performance, modular Business Intelligence & Internal Reporting web application built with React, Vite, Tailwind CSS, Lucide icons, Recharts, Express.js, MongoDB, Mongoose, and JWT authentication.

---

## 1. Database Schemas (MongoDB / Mongoose)

### `models/User.js`
```javascript
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['admin', 'analyst', 'viewer'], default: 'analyst' },
  avatar: { type: String, default: '' },
  preferences: {
    notifications: { type: Boolean, default: true },
    defaultExportFormat: { type: String, default: 'csv' },
    theme: { type: String, default: 'light' }
  }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
```

### `models/Report.js`
```javascript
const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reportId: { type: String, required: true, unique: true },
  reportName: { type: String, required: true, trim: true },
  category: { 
    type: String, 
    required: true, 
    enum: ['Financial', 'Operations', 'Marketing', 'Sales', 'Human Resources', 'Compliance'] 
  },
  description: { type: String, required: true },
  reportingPeriod: { 
    type: String, 
    required: true, 
    enum: ['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Annual'] 
  },
  status: { 
    type: String, 
    required: true, 
    enum: ['Draft', 'Pending', 'Processing', 'Completed', 'Failed'],
    default: 'Pending'
  },
  reportData: {
    metrics: [{ name: String, value: Number, benchmark: Number, unit: String }],
    summary: { totalRecords: Number, processedTimeMs: Number, accuracyRate: Number },
    tableHeaders: [String],
    tableRows: [[mongoose.Schema.Types.Mixed]]
  },
  notes: { type: String, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  downloadCount: { type: Number, default: 0 }
}, { timestamps: true });

reportSchema.index({ reportName: 'text', description: 'text' });
reportSchema.index({ category: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('Report', reportSchema);
```

### `models/Activity.js`
```javascript
const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  activityType: { 
    type: String, 
    required: true, 
    enum: ['LOGIN', 'LOGOUT', 'REPORT_CREATED', 'REPORT_UPDATED', 'REPORT_DELETED', 'REPORT_EXPORTED', 'PASSWORD_CHANGED'] 
  },
  description: { type: String, required: true },
  relatedReport: { type: mongoose.Schema.Types.ObjectId, ref: 'Report', default: null },
  metadata: { ipAddress: String, userAgent: String, extraInfo: mongoose.Schema.Types.Mixed },
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

activitySchema.index({ userId: 1, timestamp: -1 });
activitySchema.index({ activityType: 1 });

module.exports = mongoose.model('Activity', activitySchema);
```

---

## 2. Backend API Architecture & Routes

```
server/
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── dashboardController.js
│   │   ├── reportController.js
│   │   ├── analyticsController.js
│   │   ├── activityController.js
│   │   └── settingsController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Report.js
│   │   └── Activity.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── reportRoutes.js
│   │   ├── analyticsRoutes.js
│   │   ├── activityRoutes.js
│   │   └── settingsRoutes.js
│   ├── utils/
│   │   ├── csvExporter.js
│   │   └── seedData.js
│   ├── app.js
│   └── server.js
├── .env.example
└── package.json
```
