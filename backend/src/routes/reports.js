const express = require('express');
const upload = require('../middleware/upload');
const auth = require('../middleware/auth');
const {
  createReport,
  getReport,
  listReports,
  updateStatus,
  deleteReport,
  upvoteReport,
  getStats,
  getWardCounts,
} = require('../controllers/reportsController');

const router = express.Router();

// ─── Public endpoints ─────────────────────────────────

// GET  /api/reports              → list reports (with optional filters)
// GET  /api/reports/stats        → dashboard stats
// GET  /api/reports/ward-counts  → per-ward aggregated counts (for map bubbles)
// GET  /api/reports/:id          → single report detail
// POST /api/reports              → submit new report (with optional photo)
// POST /api/reports/:id/upvote   → upvote a report

router.get('/stats', getStats);
router.get('/ward-counts', getWardCounts);
router.get('/', listReports);
router.get('/:id', getReport);
router.post('/', upload.single('photo'), createReport);
router.post('/:id/upvote', upvoteReport);

// ─── Admin-only endpoints (require JWT) ──────────────

// PATCH  /api/reports/:id/status  → change status
// DELETE /api/reports/:id         → delete report

router.patch('/:id/status', auth, upload.single('resolvedPhoto'), updateStatus);
router.delete('/:id', auth, deleteReport);

module.exports = router;