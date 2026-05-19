require('dotenv').config();
const { PutCommand } = require('@aws-sdk/lib-dynamodb');
const { v4: uuidv4 } = require('uuid');
const dynamo = require('./src/config/dynamo');

const REPORTS_TABLE = process.env.DYNAMODB_REPORTS_TABLE || 'amakachra-reports';

// ── Paste your generated JSON array here ──────────────────
const TRIAL_DATA = [
  
  {
    "wardId": 3,
    "wardName": "Old Town",
    "zone": "Central #1",
    "constituency": "ekamra",
    "type": "Drain blockage",
    "severity": "high",
    "description": "Drain near Lingaraj Temple backside is clogged with plastic and sludge for the last four days. Water is overflowing onto the road and causing foul smell in the locality.",
    "lat": 20.2378,
    "lng": 85.8331,
    "reporter": "Anonymous",
    "status": "active"
  },
  {
    "wardId": 12,
    "wardName": "Saheed Nagar",
    "zone": "Central #2",
    "constituency": "central",
    "type": "Plastic waste",
    "severity": "medium",
    "description": "Large amount of plastic cups and food packets dumped near market complex after evening street food stalls. Garbage has not been cleared since yesterday.",
    "lat": 20.2934,
    "lng": 85.8412,
    "reporter": "Anonymous",
    "status": "in_progress"
  },
  {
    "wardId": 18,
    "wardName": "Nayapalli",
    "zone": "West",
    "constituency": "central",
    "type": "Mixed dump",
    "severity": "high",
    "description": "Vacant plot near IRC Village road is being used as an open dumping ground by nearby shops and apartments. Stray dogs and cattle are spreading the waste across the street.",
    "lat": 20.2869,
    "lng": 85.8045,
    "reporter": "Anonymous",
    "status": "active"
  },
  {
    "wardId": 7,
    "wardName": "Kharavela Nagar",
    "zone": "Central #1",
    "constituency": "central",
    "type": "Food waste",
    "severity": "medium",
    "description": "Food waste from nearby hotels is accumulating beside the roadside drain near Janpath area. Strong odor is affecting pedestrians and nearby residents.",
    "lat": 20.2715,
    "lng": 85.8459,
    "reporter": "Anonymous",
    "status": "in_progress"
  },
  {
    "wardId": 24,
    "wardName": "Bomikhal",
    "zone": "East",
    "constituency": "bhubaneswar",
    "type": "Construction debris",
    "severity": "high",
    "description": "Broken concrete, sand and bricks are dumped beside the main road near Bomikhal flyover construction stretch. Vehicles are facing difficulty during peak hours.",
    "lat": 20.2838,
    "lng": 85.8617,
    "reporter": "Anonymous",
    "status": "active"
  },
  {
    "wardId": 26,
    "wardName": "Rasulgarh",
    "zone": "East",
    "constituency": "bhubaneswar",
    "type": "Mixed dump",
    "severity": "high",
    "description": "Garbage pile near Rasulgarh market area has increased after weekend market activity. Waste includes plastic, rotten vegetables and packaging materials.",
    "lat": 20.2916,
    "lng": 85.8725,
    "reporter": "Anonymous",
    "status": "active"
  },
  {
    "wardId": 9,
    "wardName": "Laxmisagar",
    "zone": "South",
    "constituency": "ekamra",
    "type": "Drain blockage",
    "severity": "medium",
    "description": "Drain near canal road in Laxmisagar is blocked with polythene and household waste. Rainwater is not draining properly causing mosquito breeding.",
    "lat": 20.2541,
    "lng": 85.8538,
    "reporter": "Anonymous",
    "status": "in_progress"
  },
  {
    "wardId": 21,
    "wardName": "Patia",
    "zone": "North",
    "constituency": "north",
    "type": "Plastic waste",
    "severity": "medium",
    "description": "Disposable plates and plastic bottles are scattered near Patia railway crossing after local vendor activity. Area looks unattended for multiple days.",
    "lat": 20.3561,
    "lng": 85.8193,
    "reporter": "Anonymous",
    "status": "active"
  },
  {
    "wardId": 14,
    "wardName": "Chandrasekharpur",
    "zone": "North",
    "constituency": "north",
    "type": "Construction debris",
    "severity": "high",
    "description": "Debris from apartment renovation work is occupying half of the service lane near Damana Square. Dust and broken tiles are creating problems for commuters.",
    "lat": 20.3228,
    "lng": 85.8204,
    "reporter": "Anonymous",
    "status": "active"
  },
  {
    "wardId": 5,
    "wardName": "Unit-4",
    "zone": "Central #2",
    "constituency": "central",
    "type": "Food waste",
    "severity": "low",
    "description": "Small garbage accumulation near local fish market due to delayed collection vehicle. Smell is noticeable during afternoon hours.",
    "lat": 20.2679,
    "lng": 85.8424,
    "reporter": "Anonymous",
    "status": "resolved"
  },
  {
    "wardId": 19,
    "wardName": "Nayapalli",
    "zone": "West",
    "constituency": "central",
    "type": "Drain blockage",
    "severity": "high",
    "description": "Drain beside HIG colony road is blocked with silt and plastic wrappers causing waterlogging after evening rain. Residents are unable to walk properly.",
    "lat": 20.2892,
    "lng": 85.7981,
    "reporter": "Anonymous",
    "status": "active"
  },
  {
    "wardId": 11,
    "wardName": "Saheed Nagar",
    "zone": "Central #2",
    "constituency": "central",
    "type": "Mixed dump",
    "severity": "medium",
    "description": "Garbage from nearby commercial shops is dumped beside the internal lane near Ram Mandir area. Waste collection has been irregular this week.",
    "lat": 20.2871,
    "lng": 85.8476,
    "reporter": "Anonymous",
    "status": "in_progress"
  },
  {
    "wardId": 27,
    "wardName": "Mancheswar",
    "zone": "East",
    "constituency": "bhubaneswar",
    "type": "Plastic waste",
    "severity": "medium",
    "description": "Industrial area roadside has accumulated plastic packaging waste and disposable material near drainage channel. Wind is spreading the litter nearby.",
    "lat": 20.3127,
    "lng": 85.8684,
    "reporter": "Anonymous",
    "status": "active"
  },
  {
    "wardId": 8,
    "wardName": "Jharpada",
    "zone": "South",
    "constituency": "ekamra",
    "type": "Construction debris",
    "severity": "low",
    "description": "Minor pile of sand and broken cement blocks left beside roadside after drain repair work. Passage is partially affected for two-wheelers.",
    "lat": 20.2524,
    "lng": 85.8579,
    "reporter": "Anonymous",
    "status": "resolved"
  },
  {
    "wardId": 22,
    "wardName": "Sailashree Vihar",
    "zone": "North",
    "constituency": "north",
    "type": "Mixed dump",
    "severity": "high",
    "description": "Open dumping near community park has increased with household garbage and garden waste. Residents have complained about foul smell during early mornings.",
    "lat": 20.3308,
    "lng": 85.8135,
    "reporter": "Anonymous",
    "status": "in_progress"
  }

];

function generateId() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `BBSR-${num}-${uuidv4().split('-')[0]}`;
}

async function insertAll() {
  if (TRIAL_DATA.length === 0) {
    console.error('❌ TRIAL_DATA is empty. Paste your generated records first.');
    process.exit(1);
  }

  console.log(`\n🚀 Inserting ${TRIAL_DATA.length} records into DynamoDB...\n`);
  let success = 0;
  let failed = 0;

  for (const record of TRIAL_DATA) {
    const item = {
      id: generateId(),
      wardId: Number(record.wardId),
      wardName: record.wardName,
      zone: record.zone || '',
      constituency: record.constituency || '',
      type: record.type,
      severity: record.severity,
      status: record.status || 'active',
      description: record.description || '',
      lat: parseFloat(record.lat),
      lng: parseFloat(record.lng),
      photo: null,
      upvotes: Math.floor(Math.random() * 20), // random upvotes for realism
      reporter: record.reporter || 'Anonymous',
      reportedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(), // random time in last 7 days
      updatedAt: new Date().toISOString(),
    };

    try {
      await dynamo.send(new PutCommand({ TableName: REPORTS_TABLE, Item: item }));
      console.log(`✅ ${item.id} — ${item.wardName} — ${item.type} (${item.severity})`);
      success++;
    } catch (err) {
      console.error(`❌ Failed: ${item.wardName} — ${err.message}`);
      failed++;
    }
  }

  console.log(`\n─────────────────────────────`);
  console.log(`✅ Inserted: ${success}`);
  console.log(`❌ Failed:   ${failed}`);
  console.log(`📦 Total:    ${TRIAL_DATA.length}`);
  console.log(`─────────────────────────────\n`);
}

insertAll();
