const crypto = require('crypto');
const express = require('express');
const Report = require('../models/Report');
const Activity = require('../models/Activity');
const { requirePermission } = require('../middleware/auth');
const { asyncHandler, httpError, parsePagination, sendPage, escapeRegex } = require('../utils/http');

const router = express.Router();

// Fields needed by list views. The heavy `reportData` payload is excluded.
const LIST_FIELDS = 'reportId reportName category description reportingPeriod status downloadCount createdAt';

// GET /api/reports?category=&status=&search=&page=&limit=
router.get('/', requirePermission('viewReports', 'viewDashboard'), asyncHandler(async (req, res) => {
  const { category, search, status } = req.query;
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};

  if (category && category !== 'All') filter.category = String(category);
  if (status && status !== 'All') filter.status = String(status);
  if (search) {
    const pattern = new RegExp(escapeRegex(String(search).slice(0, 100)), 'i');
    filter.$or = [{ reportName: pattern }, { reportId: pattern }, { description: pattern }];
  }

  const [items, total] = await Promise.all([
    Report.find(filter).select(LIST_FIELDS).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Report.countDocuments(filter)
  ]);

  sendPage(res, items, { total, page, limit });
}));

// GET /api/reports/stats - Summary for Dashboard (single aggregation instead of 5 queries)
router.get('/stats', requirePermission('viewDashboard'), asyncHandler(async (req, res) => {
  const groups = await Report.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 }, downloads: { $sum: '$downloadCount' } } }
  ]);

  const byStatus = Object.fromEntries(groups.map((g) => [g._id, g.count]));
  res.json({
    totalReports: groups.reduce((sum, g) => sum + g.count, 0),
    completedReports: byStatus.Completed || 0,
    processingReports: byStatus.Processing || 0,
    pendingReports: byStatus.Pending || 0,
    totalDownloads: groups.reduce((sum, g) => sum + (g.downloads || 0), 0),
    dataAccuracy: '99.8%',
    avgGenTime: '1.4s'
  });
}));

/** Collision-resistant id (count-based ids collided after deletes and raced under load). */
const generateReportId = () =>
  `REP-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

// POST /api/reports - Create new report
router.post('/', requirePermission('createReports'), asyncHandler(async (req, res) => {
  const { reportName, category, description, reportingPeriod, status } = req.body;
  if (!reportName || !category) {
    throw httpError(400, 'Report name and category are required');
  }

  let saved;
  for (let attempt = 0; !saved; attempt++) {
    try {
      saved = await Report.create({
        reportId: generateReportId(),
        reportName,
        category,
        description: description || 'No detailed description provided.',
        reportingPeriod: reportingPeriod || 'Monthly',
        status: status || 'Pending',
        createdBy: req.user.id,
        downloadCount: 0
      });
    } catch (err) {
      const isIdCollision = err.code === 11000 && err.keyPattern && err.keyPattern.reportId;
      if (!isIdCollision || attempt >= 2) throw err;
    }
  }

  Activity.log({
    userId: req.user.id,
    activityType: 'REPORT_CREATED',
    description: `Report "${saved.reportName}" (${saved.reportId}) created in ${saved.category} category.`,
    relatedReport: saved._id
  });

  res.status(201).json(saved);
}));

// DELETE /api/reports/:id - Delete a report
router.delete('/:id', requirePermission('deleteReports'), asyncHandler(async (req, res) => {
  const deleted = await Report.findByIdAndDelete(req.params.id).select('reportName reportId').lean();
  if (!deleted) throw httpError(404, 'Report not found');

  Activity.log({
    userId: req.user.id,
    activityType: 'REPORT_DELETED',
    description: `Report "${deleted.reportName}" (${deleted.reportId}) was deleted.`
  });

  res.json({ message: 'Report deleted successfully', id: req.params.id });
}));

module.exports = router;
