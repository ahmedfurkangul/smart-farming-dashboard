import { MapLayer, Timeframe } from './data/farmData';

export type Locale = 'tr' | 'en';

export interface Translations {
  pageTitle: string;
  navTabs: Record<string, string>;
  searchPlaceholder: string;
  kpiPills: string[];
  cropHealth: string;
  totalArea: string;
  healthTrend: string;
  timeframes: Record<Timeframe, string>;
  daysShort: Record<Timeframe, string[]>;
  healthMap: string;
  healthMapDate: string;
  stressZones: string;
  stressLevels: [string, string, string, string];
  aiInsights: string;
  aiAgronomist: string;
  avgHumidity: string;
  avgTemperature: string;
  maxMinHumidity: string;
  maxMinTemp: string;
  fieldManagement: string;
  clearSky: string;
  windDir: string;
  humidityLabel: string;
  healthWord: string;
  layers: Record<MapLayer, string>;
  tractorName: string;
  sprayerName: string;
  online: string;
  working: string;
  fuel: string;
  tank: string;
  area: string;
  speed: string;
  irrigationOffset: string;
  avgVariance: string;
  zoneHeader: string;
  zoneLabel: (letter: string) => string;
  liveYieldVolume: string;
  kgHarvestedToday: string;
  fields: Record<
    string,
    {
      name: string;
      statusLabel: string;
      projectionNote: string;
      aiSummary: string;
    }
  >;
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  tr: {
    pageTitle: 'Akıllı Tarım Paneli — Tarla Yönetimi',
    navTabs: {
      'Live Map': 'Canlı Harita',
      Fields: 'Tarlalar',
      Analytics: 'Analitik',
      Reports: 'Raporlar',
      Farmers: 'Çiftçiler',
    },
    searchPlaceholder: 'Tarla ara...',
    kpiPills: ['14 Tarla', '170 sensör', '13 sistem', '12 traktör'],
    cropHealth: 'Ürün Sağlığı',
    totalArea: 'Toplam alan',
    healthTrend: 'Sağlık Eğilimi',
    timeframes: {
      '7 Days': '7 Gün',
      '14 Days': '14 Gün',
      '30 Days': '30 Gün',
    },
    daysShort: {
      '7 Days': ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'],
      '14 Days': ['H1 Pz', 'H1 Çr', 'H1 Cm', 'H2 Pz', 'H2 Çr', 'H2 Cm', 'Paz'],
      '30 Days': ['30 Ek', '5 Ka', '10 Ka', '15 Ka', '20 Ka', '25 Ka', 'Bugün'],
    },
    healthMap: 'Sağlık Haritası',
    healthMapDate: '26 Kasım',
    stressZones: 'Stres Bölgeleri',
    stressLevels: ['Optimal', 'Hafif', 'İzle', 'Stres'],
    aiInsights: 'YZ Öngörü',
    aiAgronomist: 'YZ Ziraat Uzmanı',
    avgHumidity: 'Ort. Nem',
    avgTemperature: 'Ort. Sıcaklık',
    maxMinHumidity: 'Maks %80 · Min %35',
    maxMinTemp: 'Maks 42°C · Min 18°C',
    fieldManagement: 'Tarla Yönetimi',
    clearSky: 'Açık Hava',
    windDir: 'KD',
    humidityLabel: 'Nem',
    healthWord: 'Sağlık',
    layers: {
      satellite: 'Uydu',
      ndvi: 'NDVI',
      soil: 'Toprak',
    },
    tractorName: 'Traktör T-04',
    sprayerName: 'Pülverizatör S-01',
    online: 'Çevrimiçi',
    working: 'Çalışıyor',
    fuel: 'Yakıt',
    tank: 'Depo',
    area: 'Alan',
    speed: 'Hız',
    irrigationOffset: 'Sulama Sapması',
    avgVariance: 'Ortalama sapma',
    zoneHeader: 'Bölge',
    zoneLabel: (letter) => `Bölge ${letter}`,
    liveYieldVolume: 'Canlı Verim Hacmi',
    kgHarvestedToday: 'bugün hasat edilen kg',
    fields: {
      'north-field': {
        name: 'Kuzey Tarla',
        statusLabel: 'Ekim İçin Uygun',
        projectionNote: 'Tahmine göre %12 verim artışı',
        aiSummary:
          'Kuzey Tarla klorofil yoğunluğu son 48 saatte +%2,1 arttı. Sağ alt stres kümesi (Z3–Z4) hafif buharlaşma açığına işaret ediyor; 18:00’de +1,5 dk damla sulama sapması öngörülen kaybı giderir.',
      },
      'river-bend': {
        name: 'Nehir Kıvrımı',
        statusLabel: 'Optimal Nem',
        projectionNote: 'Tahmine göre %8 verim artışı',
        aiSummary:
          'Nehir kıvrımı çevresindeki alüvyal nem tutulumu dengeli seyrediyor. Pülverizatör S-01 yaprak uygulaması %64 tamamlandı, sürüklenme anomalisi yok.',
      },
      'west-terrace': {
        name: 'Batı Terası',
        statusLabel: 'Stres İzleniyor',
        projectionNote: 'Tahmine göre %5 verim artışı',
        aiSummary:
          'Batı yamacında yaprak yüzeyi sıcaklığı yükseldi. Traktör T-04 toprak işleme turunu sabah erken pencereye kaydırmanız ve Bölge B2 sulamasını artırmanız önerilir.',
      },
    },
  },
  en: {
    pageTitle: 'Smart Farming Dashboard — Field Management',
    navTabs: {
      'Live Map': 'Live Map',
      Fields: 'Fields',
      Analytics: 'Analytics',
      Reports: 'Reports',
      Farmers: 'Farmers',
    },
    searchPlaceholder: 'Search',
    kpiPills: ['14 Fields', '170 sensors', '13 systems', '12 tractors'],
    cropHealth: 'Crop Health',
    totalArea: 'Total area',
    healthTrend: 'Health Trend',
    timeframes: {
      '7 Days': '7 Days',
      '14 Days': '14 Days',
      '30 Days': '30 Days',
    },
    daysShort: {
      '7 Days': ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      '14 Days': ['W1 M', 'W1 W', 'W1 F', 'W2 M', 'W2 W', 'W2 F', 'Sun'],
      '30 Days': ['Oct 30', 'Nov 5', 'Nov 10', 'Nov 15', 'Nov 20', 'Nov 25', 'Now'],
    },
    healthMap: 'Health Map',
    healthMapDate: 'November 26',
    stressZones: 'Stress Zones',
    stressLevels: ['Optimal', 'Mild', 'Watch', 'Stress'],
    aiInsights: 'AI Insights',
    aiAgronomist: 'AI Agronomist',
    avgHumidity: 'Avg. Humidity',
    avgTemperature: 'Avg. Temperature',
    maxMinHumidity: 'Max 80% · Min 35%',
    maxMinTemp: 'Max 42°C · Min 18°C',
    fieldManagement: 'Field Management',
    clearSky: 'Clear Sky',
    windDir: 'NE',
    humidityLabel: 'Humidity',
    healthWord: 'Health',
    layers: {
      satellite: 'Satellite',
      ndvi: 'NDVI',
      soil: 'Soil',
    },
    tractorName: 'Tractor T-04',
    sprayerName: 'Sprayer S-01',
    online: 'Online',
    working: 'Working',
    fuel: 'Fuel',
    tank: 'Tank',
    area: 'Area',
    speed: 'Speed',
    irrigationOffset: 'Irrigation Offset',
    avgVariance: 'Average variance',
    zoneHeader: 'Zone',
    zoneLabel: (letter) => `Zone ${letter}`,
    liveYieldVolume: 'Live Yield Volume',
    kgHarvestedToday: 'kg harvested today',
    fields: {
      'north-field': {
        name: 'North Field',
        statusLabel: 'Good for Planting',
        projectionNote: '12% yield increase based on projection',
        aiSummary:
          'Chlorophyll density in North Field rose +2.1% over 48h. Lower-right stress cluster (Z3–Z4) indicates mild evapotranspiration deficit; scheduling +1.5m drip offset at 18:00 resolves projected loss.',
      },
      'river-bend': {
        name: 'River Bend',
        statusLabel: 'Optimal Moisture',
        projectionNote: '8% yield increase based on projection',
        aiSummary:
          'Alluvial moisture retention near the river bend remains balanced. Sprayer S-01 foliar pass is 64% complete with zero drift anomalies.',
      },
      'west-terrace': {
        name: 'West Terrace',
        statusLabel: 'Monitor Stress',
        projectionNote: '5% yield increase based on projection',
        aiSummary:
          'Elevated canopy temperature on the western slope. Recommend shifting Tractor T-04 tillage pass to early morning window and increasing Zone B2 irrigation.',
      },
    },
  },
};
