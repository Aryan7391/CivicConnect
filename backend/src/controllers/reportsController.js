const {
  PutCommand,
  GetCommand,
  QueryCommand,
  ScanCommand,
  UpdateCommand,
  DeleteCommand,
} = require('@aws-sdk/lib-dynamodb');
const { v4: uuidv4 } = require('uuid');
const dynamo = require('../config/dynamo');
const logger = require('../utils/logger');

const REPORTS_TABLE = process.env.DYNAMODB_REPORTS_TABLE || 'amakachra-reports';
const UPVOTES_TABLE = process.env.DYNAMODB_UPVOTES_TABLE || 'amakachra-upvotes';

const VALID_TYPES = ['Mixed dump', 'Construction debris', 'Plastic waste', 'Food waste', 'Drain blockage'];
const VALID_SEVERITY = ['high', 'medium', 'low'];
const VALID_STATUS = ['active', 'in_progress', 'resolved'];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function generateReportId() {
  // Format: BBSR-XXXX (matching frontend convention)
  const num = Math.floor(1000 + Math.random() * 9000);
  return `BBSR-${num}-${uuidv4().split('-')[0]}`;
}

function getFingerprint(req) {
  // Device fingerprint from headers; fallback to IP
  return (
    req.headers['x-device-fingerprint'] ||
    req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
    req.socket.remoteAddress ||
    'unknown'
  );
}

// ─── CREATE Report ────────────────────────────────────────────────────────────

async function createReport(req, res) {
  try {
    const {
      wardId, wardName, zone, constituency,
      type, severity, description,
      lat, lng, reporter,
    } = req.body;

    // Validation
    if (!wardId || !wardName || !type || !severity || !lat || !lng) {
      return res.status(400).json({
        error: 'Missing required fields: wardId, wardName, type, severity, lat, lng',
      });
    }
    if (!VALID_TYPES.includes(type)) {
      return res.status(400).json({ error: `Invalid type. Must be one of: ${VALID_TYPES.join(', ')}` });
    }
    if (!VALID_SEVERITY.includes(severity)) {
      return res.status(400).json({ error: `Invalid severity. Must be: high, medium, low` });
    }

    const photoUrl = req.file?.location || null; // S3 URL from multer-s3

    const report = {
      id: generateReportId(),
      wardId: Number(wardId),
      wardName,
      zone: zone || '',
      constituency: constituency || '',
      type,
      severity,
      status: 'active',
      description: description || 'No description provided.',
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      photo: photoUrl,
      upvotes: 0,
      reporter: reporter || 'Anonymous',
      reportedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await dynamo.send(new PutCommand({ TableName: REPORTS_TABLE, Item: report }));

    logger.info(`Report created: ${report.id} | Ward: ${wardName} | Type: ${type}`);
    return res.status(201).json({ success: true, report });
  } catch (err) {
    logger.error('createReport error:', err);
    return res.status(500).json({ error: 'Failed to create report', details: err.message });
  }
}

// ─── GET Single Report ────────────────────────────────────────────────────────

async function getReport(req, res) {
  try {
    const { id } = req.params;
    const result = await dynamo.send(new GetCommand({ TableName: REPORTS_TABLE, Key: { id } }));

    if (!result.Item) {
      return res.status(404).json({ error: 'Report not found' });
    }
    return res.json({ report: result.Item });
  } catch (err) {
    logger.error('getReport error:', err);
    return res.status(500).json({ error: 'Failed to fetch report' });
  }
}

// ─── LIST Reports (with filters) ─────────────────────────────────────────────

async function listReports(req, res) {
  try {
    const { wardId, severity, status, from, to, limit = 100 } = req.query;

    // DynamoDB Scan with filter expressions
    // For production with large data, set up GSIs on wardId, status, severity
    const filterParts = [];
    const expressionValues = {};
    const expressionNames = {};

    if (wardId) {
      filterParts.push('wardId = :wardId');
      expressionValues[':wardId'] = Number(wardId);
    }
    if (severity && severity !== 'all') {
      filterParts.push('severity = :severity');
      expressionValues[':severity'] = severity;
    }
    if (status && status !== 'all') {
      filterParts.push('#status = :status');
      expressionValues[':status'] = status;
      expressionNames['#status'] = 'status'; // 'status' is a reserved word in DynamoDB
    }
    if (from) {
      filterParts.push('reportedAt >= :from');
      expressionValues[':from'] = from;
    }
    if (to) {
      filterParts.push('reportedAt <= :to');
      expressionValues[':to'] = to;
    }

    const params = {
      TableName: REPORTS_TABLE,
      Limit: Math.min(Number(limit), 500),
    };
    if (filterParts.length > 0) {
      params.FilterExpression = filterParts.join(' AND ');
      params.ExpressionAttributeValues = expressionValues;
    }
    if (Object.keys(expressionNames).length > 0) {
      params.ExpressionAttributeNames = expressionNames;
    }

    const result = await dynamo.send(new ScanCommand(params));

    // Sort by reportedAt desc (newest first)
    const sorted = (result.Items || []).sort(
      (a, b) => new Date(b.reportedAt) - new Date(a.reportedAt)
    );

    return res.json({
      reports: sorted,
      count: sorted.length,
    });
  } catch (err) {
    logger.error('listReports error:', err);
    return res.status(500).json({ error: 'Failed to list reports' });
  }
}

// ─── UPDATE Status (Admin only) ───────────────────────────────────────────────

async function updateStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!VALID_STATUS.includes(status)) {
      return res.status(400).json({ error: `Invalid status. Must be: ${VALID_STATUS.join(', ')}` });
    }

    const existing = await dynamo.send(new GetCommand({ TableName: REPORTS_TABLE, Key: { id } }));
    if (!existing.Item) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Handle optional resolved photo upload
    const resolvedPhotoUrl = req.file?.location || null;

    const updateExpr = resolvedPhotoUrl
      ? 'SET #status = :status, updatedAt = :updatedAt, resolvedPhoto = :resolvedPhoto'
      : 'SET #status = :status, updatedAt = :updatedAt';

    const exprValues = {
      ':status': status,
      ':updatedAt': new Date().toISOString(),
    };
    if (resolvedPhotoUrl) exprValues[':resolvedPhoto'] = resolvedPhotoUrl;

    await dynamo.send(new UpdateCommand({
      TableName: REPORTS_TABLE,
      Key: { id },
      UpdateExpression: updateExpr,
      ExpressionAttributeNames: { '#status': 'status' },
      ExpressionAttributeValues: exprValues,
    }));

    logger.info(`Report ${id} status updated to ${status} by admin`);
    return res.json({ success: true, id, status, resolvedPhoto: resolvedPhotoUrl });
  } catch (err) {
    logger.error('updateStatus error:', err);
    return res.status(500).json({ error: 'Failed to update status' });
  }
}

// ─── DELETE Report (Admin only) ───────────────────────────────────────────────

async function deleteReport(req, res) {
  try {
    const { id } = req.params;

    const existing = await dynamo.send(new GetCommand({ TableName: REPORTS_TABLE, Key: { id } }));
    if (!existing.Item) {
      return res.status(404).json({ error: 'Report not found' });
    }

    await dynamo.send(new DeleteCommand({ TableName: REPORTS_TABLE, Key: { id } }));

    logger.info(`Report ${id} deleted by admin`);
    return res.json({ success: true, message: `Report ${id} deleted` });
  } catch (err) {
    logger.error('deleteReport error:', err);
    return res.status(500).json({ error: 'Failed to delete report' });
  }
}

// ─── UPVOTE Report ────────────────────────────────────────────────────────────

async function upvoteReport(req, res) {
  try {
    const { id } = req.params;
    const fingerprint = getFingerprint(req);
    const upvoteKey = `${id}#${fingerprint}`;

    // Check if already upvoted
    const existing = await dynamo.send(new GetCommand({
      TableName: UPVOTES_TABLE,
      Key: { upvoteKey },
    }));

    if (existing.Item) {
      return res.status(409).json({ error: 'You have already upvoted this report' });
    }

    // Check report exists
    const report = await dynamo.send(new GetCommand({ TableName: REPORTS_TABLE, Key: { id } }));
    if (!report.Item) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Record the upvote fingerprint (TTL: 1 year)
    const ttl = Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60;
    await dynamo.send(new PutCommand({
      TableName: UPVOTES_TABLE,
      Item: { upvoteKey, reportId: id, fingerprint, createdAt: new Date().toISOString(), ttl },
    }));

    // Increment upvote count on report
    const result = await dynamo.send(new UpdateCommand({
      TableName: REPORTS_TABLE,
      Key: { id },
      UpdateExpression: 'SET upvotes = upvotes + :inc',
      ExpressionAttributeValues: { ':inc': 1 },
      ReturnValues: 'UPDATED_NEW',
    }));

    return res.json({ success: true, upvotes: result.Attributes.upvotes });
  } catch (err) {
    logger.error('upvoteReport error:', err);
    return res.status(500).json({ error: 'Failed to upvote report' });
  }
}

// ─── STATS ────────────────────────────────────────────────────────────────────

async function getStats(req, res) {
  try {
    const result = await dynamo.send(new ScanCommand({
      TableName: REPORTS_TABLE,
      ProjectionExpression: '#status, wardId',
      ExpressionAttributeNames: { '#status': 'status' },
    }));

    const reports = result.Items || [];
    const total = reports.length;
    const resolved = reports.filter((r) => r.status === 'resolved').length;
    const inProgress = reports.filter((r) => r.status === 'in_progress').length;
    const active = reports.filter((r) => r.status === 'active').length;
    const wards = new Set(reports.map((r) => r.wardId)).size;

    return res.json({
      total,
      active,
      in_progress: inProgress,
      resolved,
      wards,
      // Static civic data matching frontend mock
      mlas: 4,
      mps: 1,
    });
  } catch (err) {
    logger.error('getStats error:', err);
    return res.status(500).json({ error: 'Failed to fetch stats' });
  }
}

// ─── WARD COUNTS (aggregated per ward) ───────────────────────────────────────

async function getWardCounts(req, res) {
  try {
    const result = await dynamo.send(new ScanCommand({
      TableName: REPORTS_TABLE,
      ProjectionExpression: 'wardId, #status, severity',
      ExpressionAttributeNames: { '#status': 'status' },
    }));

    const counts = {};
    (result.Items || []).forEach((r) => {
      if (!counts[r.wardId]) {
        counts[r.wardId] = { total: 0, resolved: 0, active: 0, in_progress: 0 };
      }
      counts[r.wardId].total += 1;
      counts[r.wardId][r.status] = (counts[r.wardId][r.status] || 0) + 1;
    });

    return res.json({ wardCounts: counts });
  } catch (err) {
    logger.error('getWardCounts error:', err);
    return res.status(500).json({ error: 'Failed to fetch ward counts' });
  }
}

module.exports = {
  createReport,
  getReport,
  listReports,
  updateStatus,
  deleteReport,
  upvoteReport,
  getStats,
  getWardCounts,
};