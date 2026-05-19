# AmaKachra Backend — Setup Guide

Full AWS backend for the BMC garbage reporting app.

## Stack
- **Runtime**: Node.js 18+ / Express
- **Database**: AWS DynamoDB (serverless, pay-per-request)
- **Storage**: AWS S3 (photo uploads)
- **Auth**: JWT with hardcoded admin credentials
- **Deploy**: Railway / Render / any Node host

---

## 1. AWS Setup

### IAM User
Create an IAM user with programmatic access and attach this policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:PutItem", "dynamodb:GetItem", "dynamodb:UpdateItem",
        "dynamodb:DeleteItem", "dynamodb:Scan", "dynamodb:Query",
        "dynamodb:CreateTable", "dynamodb:DescribeTable"
      ],
      "Resource": [
        "arn:aws:dynamodb:ap-south-1:*:table/amakachra-reports",
        "arn:aws:dynamodb:ap-south-1:*:table/amakachra-reports/index/*",
        "arn:aws:dynamodb:ap-south-1:*:table/amakachra-upvotes"
      ]
    },
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::amakachra-photos/*"
    }
  ]
}
```

### S3 Bucket
1. Create bucket: `amakachra-photos` in `ap-south-1`
2. Uncheck "Block all public access"
3. Add bucket policy for public read:
```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": "*",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::amakachra-photos/*"
  }]
}
```
4. Paste `s3-cors.json` contents into the bucket's CORS configuration

---

## 2. Local Development

```bash
# Clone and install
cd amakachra-backend
npm install

# Configure environment
cp .env.example .env
# Edit .env with your actual AWS credentials

# Create DynamoDB tables (run once)
node src/utils/setupTables.js

# Start dev server
npm run dev
```

Server starts at `http://localhost:5000`

---

## 3. API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Admin login → returns JWT |

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"bmc_admin","password":"SecureAdminPass@2024"}'
```

### Reports (Public)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports` | List reports (filterable) |
| GET | `/api/reports/stats` | Dashboard stats |
| GET | `/api/reports/ward-counts` | Per-ward counts for map bubbles |
| GET | `/api/reports/:id` | Single report detail |
| POST | `/api/reports` | Submit new report (multipart/form-data) |
| POST | `/api/reports/:id/upvote` | Upvote a report |

#### Query filters for GET /api/reports
```
?wardId=9&severity=high&status=active&from=2024-01-01&to=2024-12-31
```

#### Submit report (with photo)
```bash
curl -X POST http://localhost:5000/api/reports \
  -F "wardId=9" \
  -F "wardName=Old Town" \
  -F "zone=Central #1" \
  -F "constituency=central" \
  -F "type=Mixed dump" \
  -F "severity=high" \
  -F "description=Large garbage pile near temple road" \
  -F "lat=20.2412" \
  -F "lng=85.8330" \
  -F "photo=@/path/to/photo.jpg"
```

### Reports (Admin — requires Bearer token)
| Method | Endpoint | Description |
|--------|----------|-------------|
| PATCH | `/api/reports/:id/status` | Update status |
| DELETE | `/api/reports/:id` | Delete report |

```bash
# Update status
curl -X PATCH http://localhost:5000/api/reports/BBSR-1234-abc/status \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"status":"in_progress"}'
```

---

## 4. Frontend Integration

Add to your frontend `.env`:
```
REACT_APP_API_URL=http://localhost:5000/api
```

Then replace mock data calls using `src/api.js`:

```js
import { fetchReports, fetchStats, fetchWardCounts } from './api';

// In App.js — replace static REPORTS/STATS with:
const [reports, setReports] = useState([]);
const [stats, setStats] = useState({});

useEffect(() => {
  fetchReports().then(d => setReports(d.reports));
  fetchStats().then(setStats);
}, []);

// For map bubbles — replace wardCounts useMemo with:
useEffect(() => {
  fetchWardCounts().then(d => setWardCounts(d.wardCounts));
}, []);
```

Pass `defaultWard` to `ReportSubmitModal` for ward context:
```jsx
<ReportSubmitModal
  open={showSubmit}
  onClose={() => setShowSubmit(false)}
  defaultWard={WARDS.find(w => w.id === selectedWardId)}
/>
```

---

## 5. Deploy to Railway

```bash
# Install Railway CLI
npm install -g @railway/cli
railway login
railway init
railway up

# Set env vars in Railway dashboard or:
railway variables set AWS_ACCESS_KEY_ID=xxx
railway variables set AWS_SECRET_ACCESS_KEY=xxx
# ... (all vars from .env.example)
```

---

## 6. DynamoDB Table Schema

### `amakachra-reports`
| Attribute | Type | Notes |
|-----------|------|-------|
| `id` | String (PK) | e.g. `BBSR-1234-abc` |
| `wardId` | Number | 1–67 |
| `wardName` | String | |
| `zone` | String | |
| `constituency` | String | |
| `type` | String | One of 5 types |
| `severity` | String | high / medium / low |
| `status` | String | active / in_progress / resolved |
| `lat` | Number | |
| `lng` | Number | |
| `photo` | String | S3 public URL |
| `description` | String | |
| `upvotes` | Number | |
| `reporter` | String | |
| `reportedAt` | String | ISO 8601 |
| `updatedAt` | String | ISO 8601 |

### `amakachra-upvotes`
| Attribute | Type | Notes |
|-----------|------|-------|
| `upvoteKey` | String (PK) | `{reportId}#{fingerprint}` |
| `reportId` | String | |
| `fingerprint` | String | Device fingerprint |
| `ttl` | Number | Unix timestamp — enable TTL in console |
