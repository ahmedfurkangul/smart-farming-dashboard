export type MapLayer = 'satellite' | 'ndvi' | 'soil';
export type Timeframe = '7 Days' | '14 Days' | '30 Days';

export interface FieldParcel {
  id: string;
  name: string;
  health: number;
  delta: string;
  areaHa: number;
  humidity: number;
  tempC: number;
  statusLabel: string;
  projectionNote: string;
  aiSummary: string;
  // SVG coordinates on a 1000x600 overlay coordinate space aligned with aerial-farm.jpg
  polygon: string;
  pin: { x: number; y: number };
  calloutOffset: { dx: number; dy: number };
}

export const FIELD_PARCELS: FieldParcel[] = [
  {
    id: 'north-field',
    name: 'North Field',
    health: 92,
    delta: '+2%',
    areaHa: 248,
    humidity: 62,
    tempC: 28,
    statusLabel: 'Good for Planting',
    projectionNote: '12% yield increase based on projection',
    aiSummary:
      'Chlorophyll density in North Field rose +2.1% over 48h. Lower-right stress cluster (Z3–Z4) indicates mild evapotranspiration deficit; scheduling +1.5m drip offset at 18:00 resolves projected loss.',
    polygon: '245,280 452,292 415,465 162,385',
    pin: { x: 322, y: 356 },
    calloutOffset: { dx: 36, dy: -22 },
  },
  {
    id: 'river-bend',
    name: 'River Bend',
    health: 87,
    delta: '+1%',
    areaHa: 184,
    humidity: 68,
    tempC: 26,
    statusLabel: 'Optimal Moisture',
    projectionNote: '8% yield increase based on projection',
    aiSummary:
      'Alluvial moisture retention near the river bend remains balanced. Sprayer S-01 foliar pass is 64% complete with zero drift anomalies.',
    polygon: '286,168 486,178 452,284 248,274',
    pin: { x: 372, y: 226 },
    calloutOffset: { dx: 34, dy: -20 },
  },
  {
    id: 'west-terrace',
    name: 'West Terrace',
    health: 84,
    delta: '-1%',
    areaHa: 156,
    humidity: 54,
    tempC: 29,
    statusLabel: 'Monitor Stress',
    projectionNote: '5% yield increase based on projection',
    aiSummary:
      'Elevated canopy temperature on the western slope. Recommend shifting Tractor T-04 tillage pass to early morning window and increasing Zone B2 irrigation.',
    polygon: '74,368 232,412 318,522 148,548 54,448',
    pin: { x: 175, y: 458 },
    calloutOffset: { dx: 34, dy: -22 },
  },
];

export const HEALTH_TREND_SERIES: Record<
  Timeframe,
  { labels: string[]; values: number[]; highlights: number[] }
> = {
  '7 Days': {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    values: [48, 43, 45, 72, 54, 65, 58],
    highlights: [3, 5],
  },
  '14 Days': {
    labels: ['W1 M', 'W1 W', 'W1 F', 'W2 M', 'W2 W', 'W2 F', 'Sun'],
    values: [52, 58, 50, 68, 61, 74, 69],
    highlights: [3, 5],
  },
  '30 Days': {
    labels: ['Oct 30', 'Nov 5', 'Nov 10', 'Nov 15', 'Nov 20', 'Nov 25', 'Now'],
    values: [44, 51, 59, 63, 70, 66, 76],
    highlights: [4, 6],
  },
};

// 16 columns x 6 rows stress zone matrix (0 = healthy lime, 1 = mid yellow, 2 = warm amber, 3 = stress coral)
export const STRESS_HEATMAP: number[][] = [
  [0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1],
  [0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1],
  [0, 1, 1, 1, 2, 1, 1, 1, 0, 0, 0, 1, 1, 2, 1, 1],
  [0, 1, 1, 2, 2, 1, 1, 1, 1, 0, 1, 2, 2, 2, 2, 1],
  [1, 1, 1, 2, 2, 2, 1, 1, 1, 2, 2, 3, 3, 3, 2, 2],
  [0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 3, 3, 3, 3, 2, 2],
];

export const IRRIGATION_MATRIX = [
  {
    zone: 'Zone A',
    cells: [
      { id: 'Z1', value: '-2m', positive: false },
      { id: 'Z2', value: '+1m', positive: true },
      { id: 'Z3', value: '+1.5m', positive: true },
      { id: 'Z4', value: '-1m', positive: false },
    ],
  },
  {
    zone: 'Zone B',
    cells: [
      { id: 'Z1', value: '-1m', positive: false },
      { id: 'Z2', value: '-2m', positive: false },
      { id: 'Z3', value: '+2m', positive: true },
      { id: 'Z4', value: '-2.5m', positive: false },
    ],
  },
];

export const YIELD_BARS = [
  0.28, 0.34, 0.26, 0.42, 0.36, 0.30, 0.46, 0.38, 0.32, 0.40, 0.50, 0.35, 0.44,
  0.48, 0.36, 0.42, 0.34, 0.46, 0.88, 0.96, 0.44, 0.38, 0.32, 0.40, 0.35, 0.28,
];
