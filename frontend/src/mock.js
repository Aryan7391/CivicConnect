// Mock data for AmaKachra - Bhubaneswar garbage map

export const BHUBANESWAR_CENTER = [20.2961, 85.8245];

// Real-ish Bhubaneswar constituencies and representatives (mock for demo)
export const CONSTITUENCIES = {
  central: {
    name: 'Bhubaneswar Central',
    mla: { name: 'Jagannath Pradhan', party: 'BJP', term: '2024–', photo: null },
    mp: { name: 'Aparajita Sarangi', party: 'BJP', constituency: 'Bhubaneswar Lok Sabha' },
  },
  north: {
    name: 'Bhubaneswar North',
    mla: { name: 'Priyadarshi Mishra', party: 'BJP', term: '2024–', photo: null },
    mp: { name: 'Aparajita Sarangi', party: 'BJP', constituency: 'Bhubaneswar Lok Sabha' },
  },
  ekamra: {
    name: 'Ekamra-Bhubaneswar',
    mla: { name: 'Babu Singh', party: 'BJP', term: '2024–', photo: null },
    mp: { name: 'Aparajita Sarangi', party: 'BJP', constituency: 'Bhubaneswar Lok Sabha' },
  },
  jatani: {
    name: 'Jatani',
    mla: { name: 'Suresh Kumar Routray', party: 'INC', term: '2024–', photo: null },
    mp: { name: 'Aparajita Sarangi', party: 'BJP', constituency: 'Bhubaneswar Lok Sabha' },
  },
};

// Bhubaneswar wards with approximate coordinates and severity
// BMC has ~67 wards. Mocking a representative set.
export const WARDS = [
  { id: 1, name: 'Saheed Nagar', zone: 'North #1', constituency: 'north', center: [20.2890, 85.8410], reports: 47, severity: 'high' },
  { id: 2, name: 'Jaydev Vihar', zone: 'North #2', constituency: 'north', center: [20.3010, 85.8210], reports: 34, severity: 'high' },
  { id: 3, name: 'Nayapalli', zone: 'North #3', constituency: 'north', center: [20.2935, 85.8155], reports: 28, severity: 'medium' },
  { id: 4, name: 'Chandrasekharpur', zone: 'North #4', constituency: 'north', center: [20.3340, 85.8055], reports: 62, severity: 'high' },
  { id: 5, name: 'Patia', zone: 'North #5', constituency: 'north', center: [20.3540, 85.8205], reports: 51, severity: 'high' },
  { id: 6, name: 'KIIT Square', zone: 'North #6', constituency: 'north', center: [20.3530, 85.8200], reports: 18, severity: 'medium' },
  { id: 7, name: 'Damana', zone: 'North #7', constituency: 'north', center: [20.3415, 85.8118], reports: 12, severity: 'low' },
  { id: 8, name: 'Niladri Vihar', zone: 'North #8', constituency: 'north', center: [20.3280, 85.8088], reports: 9, severity: 'low' },
  { id: 9, name: 'Old Town', zone: 'Central #1', constituency: 'central', center: [20.2412, 85.8330], reports: 88, severity: 'high' },
  { id: 10, name: 'Kharvel Nagar', zone: 'Central #2', constituency: 'central', center: [20.2660, 85.8410], reports: 41, severity: 'high' },
  { id: 11, name: 'Bapuji Nagar', zone: 'Central #3', constituency: 'central', center: [20.2585, 85.8345], reports: 33, severity: 'medium' },
  { id: 12, name: 'Ashok Nagar', zone: 'Central #4', constituency: 'central', center: [20.2710, 85.8400], reports: 26, severity: 'medium' },
  { id: 13, name: 'Unit-1 Market', zone: 'Central #5', constituency: 'central', center: [20.2685, 85.8340], reports: 19, severity: 'medium' },
  { id: 14, name: 'Unit-4', zone: 'Central #6', constituency: 'central', center: [20.2735, 85.8295], reports: 22, severity: 'medium' },
  { id: 15, name: 'Acharya Vihar', zone: 'Central #7', constituency: 'central', center: [20.2950, 85.8280], reports: 14, severity: 'low' },
  { id: 16, name: 'Khandagiri', zone: 'West #1', constituency: 'ekamra', center: [20.2620, 85.7780], reports: 56, severity: 'high' },
  { id: 17, name: 'Baramunda', zone: 'West #2', constituency: 'ekamra', center: [20.2745, 85.7895], reports: 38, severity: 'high' },
  { id: 18, name: 'Pokhariput', zone: 'West #3', constituency: 'ekamra', center: [20.2475, 85.7920], reports: 24, severity: 'medium' },
  { id: 19, name: 'Sundarpada', zone: 'West #4', constituency: 'ekamra', center: [20.2230, 85.8095], reports: 16, severity: 'medium' },
  { id: 20, name: 'Aiginia', zone: 'West #5', constituency: 'ekamra', center: [20.2380, 85.7980], reports: 11, severity: 'low' },
  { id: 21, name: 'Lingipur', zone: 'South #1', constituency: 'jatani', center: [20.2055, 85.8420], reports: 29, severity: 'medium' },
  { id: 22, name: 'Jatani Town', zone: 'South #2', constituency: 'jatani', center: [20.1670, 85.7035], reports: 42, severity: 'high' },
  { id: 23, name: 'Tamando', zone: 'South #3', constituency: 'jatani', center: [20.2180, 85.7720], reports: 18, severity: 'medium' },
  { id: 24, name: 'Mancheswar', zone: 'East #1', constituency: 'central', center: [20.3075, 85.8520], reports: 35, severity: 'medium' },
  { id: 25, name: 'Rasulgarh', zone: 'East #2', constituency: 'central', center: [20.3020, 85.8635], reports: 44, severity: 'high' },
  { id: 26, name: 'Vani Vihar', zone: 'East #3', constituency: 'central', center: [20.2855, 85.8470], reports: 21, severity: 'medium' },
  { id: 27, name: 'Lakshmi Sagar', zone: 'East #4', constituency: 'central', center: [20.2780, 85.8540], reports: 27, severity: 'medium' },
  { id: 28, name: 'Pandara', zone: 'East #5', constituency: 'central', center: [20.3140, 85.8680], reports: 8, severity: 'low' },
];

const photoUrls = [
  'https://images.unsplash.com/photo-1604187351574-c75ca79f5807?w=800&q=70',
  'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800&q=70',
  'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=800&q=70',
  'https://images.unsplash.com/photo-1567393528677-d6adae7d4a0a?w=800&q=70',
];

const typeOptions = ['Mixed dump', 'Construction debris', 'Plastic waste', 'Food waste', 'Drain blockage'];
const statusOptions = ['active', 'in_progress', 'resolved'];
const severityOptions = ['high', 'medium', 'low'];

function seededRand(seed) {
  let x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

export const REPORTS = (() => {
  const list = [];
  let id = 1001;
  WARDS.forEach((w, idx) => {
    const count = Math.min(w.reports, 15); // cap individual reports per ward to keep mock light
    for (let i = 0; i < count; i++) {
      const r1 = seededRand(id * 7 + i);
      const r2 = seededRand(id * 11 + i * 3);
      const r3 = seededRand(id * 13 + i * 5);
      const lat = w.center[0] + (r1 - 0.5) * 0.012;
      const lng = w.center[1] + (r2 - 0.5) * 0.012;
      const sev = severityOptions[Math.floor(r3 * 3)];
      const st = i === 0 && idx % 6 === 0 ? 'resolved' : statusOptions[Math.floor(r1 * 3)];
      list.push({
        id: `BBSR-${id}`,
        wardId: w.id,
        wardName: w.name,
        zone: w.zone,
        constituency: w.constituency,
        type: typeOptions[Math.floor(r2 * typeOptions.length)],
        severity: sev,
        status: st,
        lat, lng,
        reportedAt: new Date(Date.now() - Math.floor(r1 * 30) * 86400000).toISOString(),
        reporter: 'Anonymous',
        photo: photoUrls[Math.floor(r3 * photoUrls.length)],
        upvotes: Math.floor(r1 * 60) + 1,
        description: 'Garbage dumped on roadside. Has been there for days. Needs immediate attention from BMC.',
      });
      id++;
    }
  });
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(seededRand(i * 17) * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
})();


export const STATS = {
  active: REPORTS.filter((r) => r.status !== 'resolved').length,
  total: REPORTS.length,
  resolved: REPORTS.filter((r) => r.status === 'resolved').length,
  wards: WARDS.length,
  mlas: Object.keys(CONSTITUENCIES).length,
  mps: 1,
  subscribers: 412,
};

export const SEVERITY_OPTIONS = [
  { value: 'all', label: 'All Severity' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

export const STATUS_OPTIONS = [
  { value: 'all', label: 'All Status' },
  { value: 'active', label: 'Active' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'resolved', label: 'Resolved' },
];