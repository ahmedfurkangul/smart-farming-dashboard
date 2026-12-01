import { Locale } from '../i18n';

export type RegionId = 'konya' | 'cukurova' | 'trakya';

export interface RegionConfig {
  id: RegionId;
  lat: number;
  lon: number;
  name: Record<Locale, string>;
  crop: Record<Locale, string>;
  // Official TÜİK regional benchmark yield (kg/ha) & typical irrigated area
  tuikYieldKgPerHa: number;
  tuikYear: string;
  tuikSourceNote: Record<Locale, string>;
  tmoPriceTlPerKg: number;
}

export const TURKEY_REGIONS: RegionConfig[] = [
  {
    id: 'konya',
    lat: 37.8746,
    lon: 32.4932,
    name: { tr: 'Konya Ovası', en: 'Konya Plain' },
    crop: { tr: 'Buğday', en: 'Wheat' },
    tuikYieldKgPerHa: 3680,
    tuikYear: 'TÜİK 2024',
    tuikSourceNote: {
      tr: 'TÜİK Konya buğday ort. 368 kg/da',
      en: 'TÜİK Konya wheat avg. 3,680 kg/ha',
    },
    tmoPriceTlPerKg: 11.2,
  },
  {
    id: 'cukurova',
    lat: 36.9914,
    lon: 35.3308,
    name: { tr: 'Çukurova', en: 'Çukurova Basin' },
    crop: { tr: 'Mısır / Pamuk', en: 'Maize / Cotton' },
    tuikYieldKgPerHa: 10850,
    tuikYear: 'TÜİK 2024',
    tuikSourceNote: {
      tr: 'TÜİK Adana mısır ort. 1.085 kg/da',
      en: 'TÜİK Adana maize avg. 10,850 kg/ha',
    },
    tmoPriceTlPerKg: 9.8,
  },
  {
    id: 'trakya',
    lat: 41.6771,
    lon: 26.5557,
    name: { tr: 'Trakya', en: 'Thrace Basin' },
    crop: { tr: 'Ayçiçeği', en: 'Sunflower' },
    tuikYieldKgPerHa: 2420,
    tuikYear: 'TÜİK 2024',
    tuikSourceNote: {
      tr: 'TÜİK Edirne ayçiçeği ort. 242 kg/da',
      en: 'TÜİK Edirne sunflower avg. 2,420 kg/ha',
    },
    tmoPriceTlPerKg: 21.5,
  },
];

export interface SprayWindowSlot {
  time: string; // ISO string
  hourLabel: string; // "09:00"
  tempC: number;
  windKmh: number;
  rainProb: number;
  humidity: number;
  status: 'good' | 'caution' | 'avoid';
  reasonTr: string;
  reasonEn: string;
}

export interface FrostAlertSummary {
  hasFrostRisk: boolean;
  minTemp48h: number;
  frostHoursCount: number;
  firstFrostLabel: string | null;
}

export interface LiveWeatherData {
  tempC: number;
  humidity: number;
  windKmh: number;
  windDirDeg: number;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  humidityMax: number;
  humidityMin: number;
  soilMoisturePct: number;
  dailyEt0: number[]; // 7 days mm/day
  dailyDates: string[];
  spraySlots48h: SprayWindowSlot[];
  frostAlert: FrostAlertSummary;
  fetchedAt: string;
}

export interface DrawnParcel {
  id: string;
  name: string;
  regionId: RegionId;
  coords: [number, number][]; // [lon, lat]
  areaHa: number;
  createdAt: string;
}

// Geodesic area of a [lon, lat] polygon ring in hectares (spherical excess approximation)
export function computeGeodesicAreaHa(coords: [number, number][]): number {
  if (coords.length < 3) return 0;
  const R = 6378137; // WGS84 Earth radius in meters
  const rad = Math.PI / 180;
  let area = 0;
  for (let i = 0; i < coords.length; i++) {
    const [lon1, lat1] = coords[i];
    const [lon2, lat2] = coords[(i + 1) % coords.length];
    area +=
      (lon2 - lon1) *
      rad *
      (2 + Math.sin(lat1 * rad) + Math.sin(lat2 * rad));
  }
  const areaM2 = Math.abs((area * R * R) / 2);
  return Number((areaM2 / 10000).toFixed(2));
}

export interface WorldBankAgriData {
  cerealYieldKgPerHa: number | null;
  cerealYieldYear: string | null;
  agriLandPct: number | null;
  agriLandYear: string | null;
  series: { year: string; value: number }[];
}

export interface UsgsQuakeAlert {
  id: string;
  mag: number;
  place: string;
  time: number;
}

export interface OsmParcel {
  id: string;
  name: string;
  areaHa: number;
  polygon: string;
  pin: { x: number; y: number };
}

export function windDegToCompass(deg: number, locale: Locale): string {
  const dirsTr = ['K', 'KD', 'D', 'GD', 'G', 'GB', 'B', 'KB'];
  const dirsEn = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return locale === 'tr' ? dirsTr[idx] : dirsEn[idx];
}

export function weatherCodeToLabel(code: number, locale: Locale): string {
  if (code === 0) return locale === 'tr' ? 'Açık Hava' : 'Clear Sky';
  if (code <= 3) return locale === 'tr' ? 'Parçalı Bulutlu' : 'Partly Cloudy';
  if (code <= 48) return locale === 'tr' ? 'Sisli' : 'Foggy';
  if (code <= 67) return locale === 'tr' ? 'Yağmurlu' : 'Rain';
  if (code <= 77) return locale === 'tr' ? 'Karlı' : 'Snow';
  if (code <= 82) return locale === 'tr' ? 'Sağanak' : 'Showers';
  return locale === 'tr' ? 'Fırtına' : 'Thunderstorm';
}

// Pure-JS astronomical sunrise/sunset calculation (replaces paid Timeanddate API)
export function computeSolarWindow(lat: number, lon: number, date = new Date()): {
  sunrise: string;
  sunset: string;
  daylightHours: string;
} {
  const rad = Math.PI / 180;
  const start = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor(
    (date.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );
  const decl = -23.44 * Math.cos(rad * ((360 / 365) * (dayOfYear + 10)));
  const cosH =
    (Math.cos(90.833 * rad) - Math.sin(lat * rad) * Math.sin(decl * rad)) /
    (Math.cos(lat * rad) * Math.cos(decl * rad));
  const clamped = Math.max(-1, Math.min(1, cosH));
  const halfDayHours = (Math.acos(clamped) / rad) / 15;
  // Turkey is UTC+3 year-round
  const solarNoonUtc = 12 - lon / 15;
  const sunriseLocal = solarNoonUtc - halfDayHours + 3;
  const sunsetLocal = solarNoonUtc + halfDayHours + 3;

  const fmt = (h: number) => {
    const norm = ((h % 24) + 24) % 24;
    const hh = Math.floor(norm);
    const mm = Math.round((norm - hh) * 60) % 60;
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  };

  return {
    sunrise: fmt(sunriseLocal),
    sunset: fmt(sunsetLocal),
    daylightHours: (halfDayHours * 2).toFixed(1),
  };
}

// 1. Open-Meteo Live Weather + Agricultural Soil Moisture, ET0 & 48h Spray Window
export async function fetchOpenMeteo(
  lat: number,
  lon: number
): Promise<LiveWeatherData> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,weather_code` +
    `&daily=temperature_2m_max,temperature_2m_min,et0_fao_evapotranspiration` +
    `&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation_probability,soil_moisture_0_to_1cm` +
    `&forecast_days=7&timezone=Europe%2FIstanbul`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
  const data = await res.json();

  const hourlyTimes: string[] = (data.hourly?.time ?? []).slice(0, 48);
  const hourlyTemp: number[] = (data.hourly?.temperature_2m ?? []).slice(0, 48);
  const hourlyHum: number[] = (data.hourly?.relative_humidity_2m ?? []).slice(
    0,
    48
  );
  const hourlyWind: number[] = (data.hourly?.wind_speed_10m ?? []).slice(0, 48);
  const hourlyRain: number[] = (
    data.hourly?.precipitation_probability ?? []
  ).slice(0, 48);
  const soilArr: number[] = (data.hourly?.soil_moisture_0_to_1cm ?? []).filter(
    (v: number | null) => typeof v === 'number'
  );
  const soilRaw = soilArr.length > 0 ? soilArr[0] : 0.28;

  const spraySlots48h: SprayWindowSlot[] = hourlyTimes.map((iso, i) => {
    const temp = Math.round(hourlyTemp[i] ?? 15);
    const wind = Math.round(hourlyWind[i] ?? 8);
    const rain = Math.round(hourlyRain[i] ?? 0);
    const hum = Math.round(hourlyHum[i] ?? 60);

    let status: SprayWindowSlot['status'] = 'good';
    let reasonTr = 'İlaçlama için uygun';
    let reasonEn = 'Optimal for spraying';

    if (temp <= 2) {
      status = 'avoid';
      reasonTr = `Don riski (${temp}°C)`;
      reasonEn = `Frost risk (${temp}°C)`;
    } else if (wind > 20) {
      status = 'avoid';
      reasonTr = `Yüksek rüzgar (${wind} km/h)`;
      reasonEn = `High wind drift (${wind} km/h)`;
    } else if (rain >= 50) {
      status = 'avoid';
      reasonTr = `Yağış olasılığı %${rain}`;
      reasonEn = `Rain probability ${rain}%`;
    } else if (temp >= 32) {
      status = 'avoid';
      reasonTr = `Yüksek buharlaşma (${temp}°C)`;
      reasonEn = `High evaporation (${temp}°C)`;
    } else if (wind >= 14 || rain >= 25 || temp < 5 || temp > 28) {
      status = 'caution';
      reasonTr =
        wind >= 14
          ? `Orta rüzgar (${wind} km/h)`
          : rain >= 25
            ? `Hafif yağış riski (%${rain})`
            : `Sınır sıcaklık (${temp}°C)`;
      reasonEn =
        wind >= 14
          ? `Moderate wind (${wind} km/h)`
          : rain >= 25
            ? `Light rain risk (${rain}%)`
            : `Marginal temp (${temp}°C)`;
    }

    return {
      time: iso,
      hourLabel: iso.slice(11, 16),
      tempC: temp,
      windKmh: wind,
      rainProb: rain,
      humidity: hum,
      status,
      reasonTr,
      reasonEn,
    };
  });

  const frostSlots = spraySlots48h.filter((s) => s.tempC <= 2);
  const minTemp48h =
    spraySlots48h.length > 0
      ? Math.min(...spraySlots48h.map((s) => s.tempC))
      : Math.round(data.daily?.temperature_2m_min?.[0] ?? 10);

  const frostAlert: FrostAlertSummary = {
    hasFrostRisk: frostSlots.length > 0,
    minTemp48h,
    frostHoursCount: frostSlots.length,
    firstFrostLabel: frostSlots[0]
      ? `${frostSlots[0].time.slice(5, 10)} ${frostSlots[0].hourLabel}`
      : null,
  };

  return {
    tempC: Math.round(data.current?.temperature_2m ?? 18),
    humidity: Math.round(data.current?.relative_humidity_2m ?? 60),
    windKmh: Math.round(data.current?.wind_speed_10m ?? 12),
    windDirDeg: Math.round(data.current?.wind_direction_10m ?? 45),
    weatherCode: data.current?.weather_code ?? 0,
    tempMax: Math.round(data.daily?.temperature_2m_max?.[0] ?? 26),
    tempMin: Math.round(data.daily?.temperature_2m_min?.[0] ?? 10),
    humidityMax: hourlyHum.length ? Math.round(Math.max(...hourlyHum.slice(0, 24))) : 80,
    humidityMin: hourlyHum.length ? Math.round(Math.min(...hourlyHum.slice(0, 24))) : 35,
    soilMoisturePct: Math.min(99, Math.max(10, Math.round(soilRaw * 100))),
    dailyEt0: data.daily?.et0_fao_evapotranspiration ?? [2.4, 2.8, 3.1, 2.2, 2.9, 2.5, 2.7],
    dailyDates: data.daily?.time ?? [],
    spraySlots48h,
    frostAlert,
    fetchedAt: new Date().toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
}

// 2. World Bank Open Data API (via Vite dev proxy in dev; static build falls back cleanly to WB Ref)
export async function fetchWorldBankTurkeyAgri(): Promise<WorldBankAgriData> {
  if (!import.meta.env.DEV) {
    return {
      cerealYieldKgPerHa: null,
      cerealYieldYear: null,
      agriLandPct: null,
      agriLandYear: null,
      series: [],
    };
  }
  const [yieldRes, landRes] = await Promise.all([
    fetch(
      '/api/worldbank/v2/country/TUR/indicator/AG.YLD.CREL.KG?format=json&per_page=10'
    ),
    fetch(
      '/api/worldbank/v2/country/TUR/indicator/AG.LND.AGRI.ZS?format=json&per_page=10'
    ),
  ]);

  const yieldJson = yieldRes.ok ? await yieldRes.json() : null;
  const landJson = landRes.ok ? await landRes.json() : null;

  const yieldRows: { date: string; value: number | null }[] =
    Array.isArray(yieldJson) && Array.isArray(yieldJson[1]) ? yieldJson[1] : [];
  const landRows: { date: string; value: number | null }[] =
    Array.isArray(landJson) && Array.isArray(landJson[1]) ? landJson[1] : [];

  const validYield = yieldRows.filter(
    (r): r is { date: string; value: number } => typeof r.value === 'number'
  );
  const validLand = landRows.filter(
    (r): r is { date: string; value: number } => typeof r.value === 'number'
  );

  return {
    cerealYieldKgPerHa: validYield[0] ? Math.round(validYield[0].value) : null,
    cerealYieldYear: validYield[0]?.date ?? null,
    agriLandPct: validLand[0] ? Number(validLand[0].value.toFixed(1)) : null,
    agriLandYear: validLand[0]?.date ?? null,
    series: validYield
      .slice(0, 7)
      .reverse()
      .map((r) => ({ year: r.date, value: Math.round(r.value) })),
  };
}

// 3. USGS Earthquake Live JSON Feed (Turkey Bounding Box, M >= 2.5, last 7 days)
export async function fetchUsgsTurkeyQuakes(): Promise<UsgsQuakeAlert[]> {
  const start = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
  const url =
    `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson` +
    `&starttime=${start}&minmagnitude=2.5` +
    `&minlatitude=35.8&maxlatitude=42.2&minlongitude=25.6&maxlongitude=44.9&limit=6`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`USGS HTTP ${res.status}`);
  const data = await res.json();
  const features = Array.isArray(data.features) ? data.features : [];

  return features.map(
    (f: {
      id: string;
      properties: { mag: number; place: string; time: number };
    }) => ({
      id: f.id,
      mag: Number((f.properties?.mag ?? 0).toFixed(1)),
      place: f.properties?.place ?? 'Türkiye',
      time: f.properties?.time ?? Date.now(),
    })
  );
}

// 4. OpenStreetMap Overpass API — Real Farmland Polygons near region
export async function fetchOsmFarmlands(
  lat: number,
  lon: number
): Promise<OsmParcel[]> {
  const query = `[out:json][timeout:8];way["landuse"="farmland"](around:4500,${lat},${lon});out geom 6;`;
  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    body: `data=${encodeURIComponent(query)}`,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
  if (!res.ok) throw new Error(`Overpass HTTP ${res.status}`);
  const json = await res.json();
  const ways: {
    id: number;
    tags?: { name?: string };
    geometry?: { lat: number; lon: number }[];
  }[] = (json.elements ?? []).filter(
    (e: { geometry?: { lat: number; lon: number }[] }) =>
      Array.isArray(e.geometry) && e.geometry.length >= 4
  );

  if (ways.length === 0) return [];

  // Project bounding box of returned ways into our 1000x600 SVG viewport (safe central region x: 140..660, y: 150..490)
  const allPts = ways.flatMap((w) => w.geometry!);
  const minLat = Math.min(...allPts.map((p) => p.lat));
  const maxLat = Math.max(...allPts.map((p) => p.lat));
  const minLon = Math.min(...allPts.map((p) => p.lon));
  const maxLon = Math.max(...allPts.map((p) => p.lon));
  const dLat = Math.max(0.002, maxLat - minLat);
  const dLon = Math.max(0.002, maxLon - minLon);

  const cosLat = Math.cos((lat * Math.PI) / 180);

  return ways.slice(0, 3).map((w, idx) => {
    const geom = w.geometry!;
    // Approximate real area in hectares using shoelace on meters
    let areaM2 = 0;
    for (let i = 0; i < geom.length; i++) {
      const p1 = geom[i];
      const p2 = geom[(i + 1) % geom.length];
      const x1 = p1.lon * 111320 * cosLat;
      const y1 = p1.lat * 110540;
      const x2 = p2.lon * 111320 * cosLat;
      const y2 = p2.lat * 110540;
      areaM2 += x1 * y2 - x2 * y1;
    }
    const areaHa = Math.max(12, Math.round(Math.abs(areaM2) / 20000));

    const svgPts = geom.map((p) => {
      const x = 160 + ((p.lon - minLon) / dLon) * 460;
      const y = 470 - ((p.lat - minLat) / dLat) * 300;
      return { x: Math.round(x), y: Math.round(y) };
    });

    const cx = Math.round(
      svgPts.reduce((s, p) => s + p.x, 0) / svgPts.length
    );
    const cy = Math.round(
      svgPts.reduce((s, p) => s + p.y, 0) / svgPts.length
    );

    return {
      id: `osm-${w.id}`,
      name: w.tags?.name || `OSM Parsel #${idx + 1}`,
      areaHa,
      polygon: svgPts.map((p) => `${p.x},${p.y}`).join(' '),
      pin: { x: cx, y: cy },
    };
  });
}
