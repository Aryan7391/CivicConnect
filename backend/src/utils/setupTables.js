/**
 * Run once to create DynamoDB tables in your AWS account.
 * Usage: node src/utils/setupTables.js
 */
require('dotenv').config();
const { DynamoDBClient, CreateTableCommand, DescribeTableCommand } = require('@aws-sdk/client-dynamodb');

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || 'ap-south-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

async function tableExists(tableName) {
  try {
    await client.send(new DescribeTableCommand({ TableName: tableName }));
    return true;
  } catch {
    return false;
  }
}

async function createReportsTable() {
  const tableName = process.env.DYNAMODB_REPORTS_TABLE || 'amakachra-reports';
  if (await tableExists(tableName)) {
    console.log(`✅ Table "${tableName}" already exists, skipping.`);
    return;
  }

  await client.send(new CreateTableCommand({
    TableName: tableName,
    BillingMode: 'PAY_PER_REQUEST', // Serverless — no provisioned capacity needed
    AttributeDefinitions: [
      { AttributeName: 'id', AttributeType: 'S' },
      // GSI attributes
      { AttributeName: 'wardId_status', AttributeType: 'S' }, // composite: "wardId#status"
      { AttributeName: 'reportedAt', AttributeType: 'S' },
    ],
    KeySchema: [
      { AttributeName: 'id', KeyType: 'HASH' },
    ],
    GlobalSecondaryIndexes: [
      {
        // Allows querying: "all reports for wardId X ordered by date"
        IndexName: 'wardId_status-reportedAt-index',
        KeySchema: [
          { AttributeName: 'wardId_status', KeyType: 'HASH' },
          { AttributeName: 'reportedAt', KeyType: 'RANGE' },
        ],
        Projection: { ProjectionType: 'ALL' },
      },
    ],
  }));

  console.log(`✅ Created table: ${tableName}`);
}

async function createUpvotesTable() {
  const tableName = process.env.DYNAMODB_UPVOTES_TABLE || 'amakachra-upvotes';
  if (await tableExists(tableName)) {
    console.log(`✅ Table "${tableName}" already exists, skipping.`);
    return;
  }

  await client.send(new CreateTableCommand({
    TableName: tableName,
    BillingMode: 'PAY_PER_REQUEST',
    AttributeDefinitions: [
      { AttributeName: 'upvoteKey', AttributeType: 'S' },
    ],
    KeySchema: [
      { AttributeName: 'upvoteKey', KeyType: 'HASH' },
    ],
    // Enable TTL so old upvote records auto-delete after 1 year
    // (TTL field: "ttl" — enable via AWS console or CLI after creation)
  }));

  console.log(`✅ Created table: ${tableName}`);
  console.log(`ℹ️  Enable TTL on "${tableName}" via AWS Console → DynamoDB → Tables → Additional settings → Time to Live → attribute: "ttl"`);
}

async function main() {
  console.log('🔧 Setting up DynamoDB tables for AmaKachra...\n');
  try {
    await createReportsTable();
    await createUpvotesTable();
    console.log('\n🎉 Setup complete! Your DynamoDB tables are ready.');
    console.log('\nNext steps:');
    console.log('  1. Create an S3 bucket named:', process.env.S3_BUCKET_NAME || 'amakachra-photos');
    console.log('  2. Enable public read on the bucket (or use pre-signed URLs)');
    console.log('  3. Set CORS on the S3 bucket for your frontend domain');
    console.log('  4. Run: npm run dev');
  } catch (err) {
    console.error('❌ Setup failed:', err.message);
    process.exit(1);
  }
}

main();
