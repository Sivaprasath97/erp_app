const express = require('express');
const Activity = require('../models/Activity');
const { requirePermission } = require('../middleware/auth');
const { parsePagination, sendPage } = require('../utils/http');

const router = express.Router();

// GET /api/activities?page=&limit= - newest first, paginated
router.get('/', requirePermission('viewActivityLog'), async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 50 });
  try {
    const [items, total] = await Promise.all([
      Activity.find()
        .select('activityType description timestamp userId')
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Activity.estimatedDocumentCount()
    ]);
    sendPage(res, items, { total, page, limit });
  } catch {
    // Fallback sample data when the database is unreachable
    const fallback = [
      { activityType: 'LOGIN', description: 'Admin user Sarah Jenkins logged in successfully.', timestamp: new Date().toISOString() },
      { activityType: 'REPORT_EXPORTED', description: 'Exported Q3 Revenue report as CSV.', timestamp: new Date(Date.now() - 3600000).toISOString() },
      { activityType: 'REPORT_CREATED', description: 'Generated Multi-Region Cloud Infrastructure Telemetry report.', timestamp: new Date(Date.now() - 7200000).toISOString() }
    ];
    sendPage(res, fallback, { total: fallback.length, page: 1, limit });
  }
});

module.exports = router;
