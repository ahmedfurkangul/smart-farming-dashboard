import { Locale } from '../i18n';

export interface MockFieldRow {
  id: string;
  linkedParcelId?: string;
  name: Record<Locale, string>;
  crop: Record<Locale, string>;
  areaHa: number;
  ndvi: number;
  health: number;
  soilMoisture: number;
  status: 'optimal' | 'watch' | 'stress';
  irrigation: Record<Locale, string>;
  machine: string;
  lastScan: string;
}

export const MOCK_FIELDS_LIST: MockFieldRow[] = [
  {
    id: 'f-north',
    linkedParcelId: 'north-field',
    name: { tr: 'Kuzey Tarla', en: 'North Field' },
    crop: { tr: 'Kışlık Buğday', en: 'Winter Wheat' },
    areaHa: 248,
    ndvi: 0.84,
    health: 92,
    soilMoisture: 62,
    status: 'optimal',
    irrigation: { tr: 'Damla · Aktif', en: 'Drip · Active' },
    machine: 'Traktör T-04',
    lastScan: '10 dk önce',
  },
  {
    id: 'f-river',
    linkedParcelId: 'river-bend',
    name: { tr: 'Nehir Kıvrımı', en: 'River Bend' },
    crop: { tr: 'Silajlık Mısır', en: 'Silage Maize' },
    areaHa: 184,
    ndvi: 0.79,
    health: 87,
    soilMoisture: 68,
    status: 'optimal',
    irrigation: { tr: 'Pivot · Planlı 18:00', en: 'Pivot · Sched. 18:00' },
    machine: 'Pülverizatör S-01',
    lastScan: '18 dk önce',
  },
  {
    id: 'f-west',
    linkedParcelId: 'west-terrace',
    name: { tr: 'Batı Terası', en: 'West Terrace' },
    crop: { tr: 'Yağlık Ayçiçeği', en: 'Oil Sunflower' },
    areaHa: 156,
    ndvi: 0.68,
    health: 78,
    soilMoisture: 44,
    status: 'watch',
    irrigation: { tr: 'Damla · +1.5dk Sapma', en: 'Drip · +1.5m Offset' },
    machine: 'Traktör T-07',
    lastScan: '25 dk önce',
  },
  {
    id: 'f-south',
    name: { tr: 'Güney Ovası', en: 'South Plain' },
    crop: { tr: 'Şeker Pancarı', en: 'Sugar Beet' },
    areaHa: 210,
    ndvi: 0.81,
    health: 90,
    soilMoisture: 64,
    status: 'optimal',
    irrigation: { tr: 'Yağmurlama · Beklemede', en: 'Sprinkler · Idle' },
    machine: 'Biçerdöver H-02',
    lastScan: '34 dk önce',
  },
  {
    id: 'f-east',
    name: { tr: 'Doğu Parseli', en: 'East Parcel' },
    crop: { tr: 'Arpa', en: 'Barley' },
    areaHa: 128,
    ndvi: 0.54,
    health: 64,
    soilMoisture: 31,
    status: 'stress',
    irrigation: { tr: 'Acil Sulama Önerisi', en: 'Urgent Irrigation' },
    machine: 'Drone D-03',
    lastScan: '42 dk önce',
  },
  {
    id: 'f-valley',
    name: { tr: 'Merkez Vadi', en: 'Central Valley' },
    crop: { tr: 'Yonca', en: 'Alfalfa' },
    areaHa: 162,
    ndvi: 0.76,
    health: 85,
    soilMoisture: 59,
    status: 'optimal',
    irrigation: { tr: 'Pivot · Aktif', en: 'Pivot · Active' },
    machine: 'Traktör T-04',
    lastScan: '51 dk önce',
  },
];

export interface MockReportItem {
  id: string;
  title: Record<Locale, string>;
  category: Record<Locale, string>;
  date: string;
  size: string;
  status: 'ready' | 'automated' | 'review';
  summary: Record<Locale, string>;
  metrics: { label: Record<Locale, string>; value: string }[];
}

export const MOCK_REPORTS: MockReportItem[] = [
  {
    id: 'rep-ndvi',
    title: {
      tr: 'Haftalık Sentinel-2 NDVI & Klorofil Raporu',
      en: 'Weekly Sentinel-2 NDVI & Chlorophyll Report',
    },
    category: { tr: 'Uydu & Bitki Sağlığı', en: 'Satellite & Health' },
    date: '29.11.2026',
    size: '2.4 MB',
    status: 'ready',
    summary: {
      tr: 'Tüm 14 parselde ortalama NDVI 0,77 olarak ölçüldü. Doğu Parseli güneydoğu köşesinde lokal su stresi tespit edildi.',
      en: 'Mean NDVI across all 14 parcels measured 0.77. Localized water stress detected in the SE corner of East Parcel.',
    },
    metrics: [
      { label: { tr: 'Ort. NDVI', en: 'Avg NDVI' }, value: '0.77' },
      { label: { tr: 'Stresli Alan', en: 'Stressed Area' }, value: '18.4 ha' },
    ],
  },
  {
    id: 'rep-irrig',
    title: {
      tr: 'Kasım 2026 Sulama Sapması & ET₀ Optimizasyonu',
      en: 'Nov 2026 Irrigation Offset & ET₀ Optimization',
    },
    category: { tr: 'Su Yönetimi', en: 'Water Management' },
    date: '28.11.2026',
    size: '1.8 MB',
    status: 'automated',
    summary: {
      tr: 'Open-Meteo FAO ET₀ tahmini ile damla sulama çevrimleri yeniden dengelendi; aylık %14,2 su tasarrufu sağlandı.',
      en: 'Drip cycles rebalanced via Open-Meteo FAO ET₀ forecasts, achieving 14.2% monthly water savings.',
    },
    metrics: [
      { label: { tr: 'Su Tasarrufu', en: 'Water Saved' }, value: '%14.2' },
      { label: { tr: 'Ort. Sapma', en: 'Avg Offset' }, value: '± 1.8 dk' },
    ],
  },
  {
    id: 'rep-spray',
    title: {
      tr: 'Pülverizatör S-01 İlaçlama & Rüzgar Sürüklenme Kaydı',
      en: 'Sprayer S-01 Application & Wind Drift Log',
    },
    category: { tr: 'Filo Operasyonu', en: 'Fleet Operations' },
    date: '27.11.2026',
    size: '960 KB',
    status: 'ready',
    summary: {
      tr: 'Nehir Kıvrımı ve Kuzey Tarla uygulamaları <10 km/h rüzgar penceresinde %98,6 hedef isabetiyle tamamlandı.',
      en: 'River Bend and North Field passes completed under <10 km/h wind with 98.6% target accuracy.',
    },
    metrics: [
      { label: { tr: 'İşlenen Alan', en: 'Covered Area' }, value: '112 ha' },
      { label: { tr: 'Sürüklenme', en: 'Drift Loss' }, value: '< %1.4' },
    ],
  },
  {
    id: 'rep-yield',
    title: {
      tr: 'TÜİK Kıyaslamalı Sezon Sonu Verim Projeksiyonu',
      en: 'TÜİK-Benchmarked End-of-Season Yield Projection',
    },
    category: { tr: 'Verim & Finans', en: 'Yield & Finance' },
    date: '26.11.2026',
    size: '3.1 MB',
    status: 'review',
    summary: {
      tr: 'Bölgesel TÜİK ortalamasının +%12 üzerinde hasat öngörülüyor; tahmini toplam hacim 4.180 ton.',
      en: 'Projected harvest sits +12% above regional TÜİK average with an estimated total of 4,180 metric tons.',
    },
    metrics: [
      { label: { tr: 'Öngörülen Tonaj', en: 'Projected Volume' }, value: '4.180 t' },
      { label: { tr: 'TÜİK Farkı', en: 'vs TÜİK' }, value: '+%12.0' },
    ],
  },
];

export interface MockFarmer {
  id: string;
  name: string;
  initials: string;
  role: Record<Locale, string>;
  status: 'field' | 'online' | 'break';
  assignedField: Record<Locale, string>;
  equipment: string;
  tasksDone: number;
  tasksTotal: number;
  shiftProgress: number;
  phone: string;
}

export const MOCK_FARMERS: MockFarmer[] = [
  {
    id: 'u-1',
    name: 'Ahmet Yılmaz',
    initials: 'AY',
    role: { tr: 'Baş Ziraat Mühendisi', en: 'Lead Agronomist' },
    status: 'field',
    assignedField: { tr: 'Kuzey Tarla · Doğu Parseli', en: 'North Field · East Parcel' },
    equipment: 'Drone D-03 · NDVI Sensör',
    tasksDone: 7,
    tasksTotal: 8,
    shiftProgress: 88,
    phone: '+90 532 410 22 18',
  },
  {
    id: 'u-2',
    name: 'Zeynep Kaya',
    initials: 'ZK',
    role: { tr: 'Filo & RTK Operatörü', en: 'Fleet & RTK Operator' },
    status: 'field',
    assignedField: { tr: 'Kuzey Tarla', en: 'North Field' },
    equipment: 'Traktör T-04 (RTK-GPS)',
    tasksDone: 5,
    tasksTotal: 6,
    shiftProgress: 74,
    phone: '+90 533 822 19 04',
  },
  {
    id: 'u-3',
    name: 'Mehmet Demir',
    initials: 'MD',
    role: { tr: 'Sulama Sistemleri Uzmanı', en: 'Irrigation Specialist' },
    status: 'online',
    assignedField: { tr: 'Bölge A · Bölge B (Z1–Z4)', en: 'Zone A · Zone B (Z1–Z4)' },
    equipment: 'SCADA Vana Kontrol',
    tasksDone: 6,
    tasksTotal: 6,
    shiftProgress: 100,
    phone: '+90 535 612 44 90',
  },
  {
    id: 'u-4',
    name: 'Elif Arslan',
    initials: 'EA',
    role: { tr: 'Uydu & Veri Analisti', en: 'Satellite & Data Analyst' },
    status: 'online',
    assignedField: { tr: 'Tüm 14 Parsel', en: 'All 14 Parcels' },
    equipment: 'Sentinel-2 / Open-Meteo',
    tasksDone: 4,
    tasksTotal: 5,
    shiftProgress: 80,
    phone: '+90 542 308 77 12',
  },
  {
    id: 'u-5',
    name: 'Mustafa Çelik',
    initials: 'MÇ',
    role: { tr: 'İlaçlama Operatörü', en: 'Sprayer Operator' },
    status: 'field',
    assignedField: { tr: 'Nehir Kıvrımı', en: 'River Bend' },
    equipment: 'Pülverizatör S-01',
    tasksDone: 3,
    tasksTotal: 5,
    shiftProgress: 60,
    phone: '+90 536 914 55 21',
  },
  {
    id: 'u-6',
    name: 'Selin Öztürk',
    initials: 'SÖ',
    role: { tr: 'Toprak & Besleme Danışmanı', en: 'Soil & Nutrition Advisor' },
    status: 'break',
    assignedField: { tr: 'Batı Terası · Merkez Vadi', en: 'West Terrace · Central Valley' },
    equipment: 'NPK Mobil Kit',
    tasksDone: 3,
    tasksTotal: 4,
    shiftProgress: 65,
    phone: '+90 539 740 88 33',
  },
];

export const MONTHLY_YIELD_MOCK = [
  { monthTr: 'Haz', monthEn: 'Jun', actual: 520, target: 480 },
  { monthTr: 'Tem', monthEn: 'Jul', actual: 690, target: 640 },
  { monthTr: 'Ağu', monthEn: 'Aug', actual: 840, target: 790 },
  { monthTr: 'Eyl', monthEn: 'Sep', actual: 760, target: 750 },
  { monthTr: 'Eki', monthEn: 'Oct', actual: 680, target: 650 },
  { monthTr: 'Kas', monthEn: 'Nov', actual: 745, target: 690 },
];
