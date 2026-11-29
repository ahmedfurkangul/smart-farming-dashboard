import React from 'react';
import {
  Activity,
  CloudSun,
  Database,
  Globe,
  MapPin,
  Wind,
  X,
} from 'lucide-react';
import { Locale } from '../i18n';
import {
  LiveWeatherData,
  OsmParcel,
  RegionConfig,
  TURKEY_REGIONS,
  UsgsQuakeAlert,
  WorldBankAgriData,
} from '../services/openData';

interface AnalyticsOverlayProps {
  mode: 'Analytics' | 'Reports' | 'Alerts';
  locale: Locale;
  region: RegionConfig;
  weather: LiveWeatherData | null;
  worldBank: WorldBankAgriData | null;
  quakes: UsgsQuakeAlert[];
  osmParcels: OsmParcel[];
  onClose: () => void;
}

export const AnalyticsOverlay: React.FC<AnalyticsOverlayProps> = ({
  mode,
  locale,
  region,
  weather,
  worldBank,
  quakes,
  osmParcels,
  onClose,
}) => {
  const isTr = locale === 'tr';

  const title =
    mode === 'Analytics'
      ? isTr
        ? 'Açık Veri Analitiği (World Bank · TÜİK · Open-Meteo)'
        : 'Open Data Analytics (World Bank · TÜİK · Open-Meteo)'
      : mode === 'Reports'
        ? isTr
          ? 'Canlı Rüzgar (Windy) & Bölgesel Verim Raporu'
          : 'Live Wind (Windy) & Regional Yield Report'
        : isTr
          ? 'USGS Canlı Deprem & Altyapı Uyarıları (Türkiye)'
          : 'USGS Live Seismic & Irrigation Infrastructure Alerts (Turkey)';

  const maxWb = Math.max(
    1,
    ...(worldBank?.series.map((s) => s.value) ?? [3500])
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="glass-card relative flex max-h-[84vh] w-full max-w-4xl flex-col overflow-hidden rounded-[24px] border border-white/20 p-5 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e6fdb0]/15 text-[#e6fdb0]">
              {mode === 'Alerts' ? (
                <Activity className="h-4 w-4" />
              ) : mode === 'Reports' ? (
                <Wind className="h-4 w-4" />
              ) : (
                <Database className="h-4 w-4" />
              )}
            </span>
            <div>
              <h2 className="text-[15px] font-medium text-[#f1f0f0]">{title}</h2>
              <p className="text-[11px] text-[#f1f0f0]/55">
                {region.name[locale]} · {region.crop[locale]} ({region.lat.toFixed(2)}°N, {region.lon.toFixed(2)}°E)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="glass-pill flex h-8 w-8 items-center justify-center rounded-full text-[#f1f0f0]/70 hover:text-[#f1f0f0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto pr-1">
          {mode === 'Alerts' && (
            <div className="space-y-3">
              <div className="rounded-2xl border border-white/10 bg-black/25 p-3.5 text-[12px] text-[#f1f0f0]/75">
                {isTr
                  ? 'Kaynak: USGS Earthquake Live GeoJSON API (son 7 gün, Türkiye sınırları, M ≥ 2.5). Sulama barajları ve hat güvenliği için izlenir.'
                  : 'Source: USGS Earthquake Live GeoJSON API (last 7 days, Turkey bounds, M ≥ 2.5). Monitored for dam & irrigation line safety.'}
              </div>

              {quakes.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-black/20 p-6 text-center text-[12px] text-[#f1f0f0]/60">
                  {isTr
                    ? 'Son 7 günde M ≥ 2.5 kayıt bulunmadı veya akış yükleniyor.'
                    : 'No M ≥ 2.5 events in the last 7 days or feed loading.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {quakes.map((q) => (
                    <div
                      key={q.id}
                      className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2.5"
                    >
                      <div className="min-w-0 pr-3">
                        <div className="truncate text-[12px] font-medium text-[#f1f0f0]">
                          {q.place}
                        </div>
                        <div className="text-[10px] text-[#f1f0f0]/50 tabular-nums">
                          {new Date(q.time).toLocaleString(
                            isTr ? 'tr-TR' : 'en-US'
                          )}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums ${
                          q.mag >= 4
                            ? 'bg-[#d4705f]/25 text-[#f4a598]'
                            : 'bg-[#e5b668]/20 text-[#ebd096]'
                        }`}
                      >
                        M {q.mag}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {mode === 'Reports' && (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-black/30">
                <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2 text-[11px] text-[#f1f0f0]/75">
                  <span className="flex items-center gap-1.5">
                    <Wind className="h-3.5 w-3.5 text-[#e6fdb0]" />
                    Windy.com —{' '}
                    {isTr
                      ? `${region.name.tr} Canlı Rüzgar & Sürüklenme Haritası`
                      : `${region.name.en} Live Wind & Spray Drift Map`}
                  </span>
                  <span className="text-[#e6fdb0] tabular-nums">
                    {weather
                      ? `${weather.windKmh} km/h`
                      : '12 km/h'}
                  </span>
                </div>
                <iframe
                  title="Windy Live Weather Map"
                  src={`https://embed.windy.com/embed.html?type=map&location=coordinates&metricRain=mm&metricTemp=%C2%B0C&metricWind=km/h&zoom=8&overlay=wind&product=ecmwf&level=surface&lat=${region.lat}&lon=${region.lon}`}
                  className="h-[340px] w-full border-0"
                  loading="lazy"
                />
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {TURKEY_REGIONS.map((r) => (
                  <div
                    key={r.id}
                    className={`rounded-2xl border p-3 ${
                      r.id === region.id
                        ? 'border-[#e6fdb0]/45 bg-[#e6fdb0]/8'
                        : 'border-white/10 bg-white/4'
                    }`}
                  >
                    <div className="text-[11px] text-[#f1f0f0]/55">
                      {r.name[locale]} · {r.crop[locale]}
                    </div>
                    <div className="mt-1 text-[20px] font-light text-[#f1f0f0] tabular-nums">
                      {r.tuikYieldKgPerHa.toLocaleString(
                        isTr ? 'tr-TR' : 'en-US'
                      )}{' '}
                      <span className="text-[11px] text-[#f1f0f0]/55">
                        kg/ha
                      </span>
                    </div>
                    <div className="mt-0.5 text-[10px] text-[#c0d199]">
                      {r.tuikSourceNote[locale]}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {mode === 'Analytics' && (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {/* World Bank Live Turkey Cereal Yield */}
              <div className="rounded-2xl border border-white/12 bg-black/25 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[12px] font-medium text-[#f1f0f0]">
                    <Globe className="h-3.5 w-3.5 text-[#e6fdb0]" />
                    {isTr
                      ? 'Dünya Bankası — Türkiye Tahıl Verimi'
                      : 'World Bank — Turkey Cereal Yield'}
                  </span>
                  <span className="text-[10px] text-[#c0d199]">
                    AG.YLD.CREL.KG
                  </span>
                </div>

                <div className="mb-3 flex items-baseline gap-3">
                  <span className="text-[26px] font-light text-[#f1f0f0] tabular-nums">
                    {worldBank?.cerealYieldKgPerHa
                      ? `${worldBank.cerealYieldKgPerHa.toLocaleString(
                          isTr ? 'tr-TR' : 'en-US'
                        )} kg/ha`
                      : '—'}
                  </span>
                  {worldBank?.agriLandPct && (
                    <span className="text-[11px] text-[#f1f0f0]/55">
                      {isTr ? 'Tarım Arazisi' : 'Agri Land'}: %
                      {worldBank.agriLandPct} ({worldBank.agriLandYear})
                    </span>
                  )}
                </div>

                <div className="flex h-28 items-end gap-2 pt-2">
                  {(worldBank?.series ?? []).map((pt) => (
                    <div
                      key={pt.year}
                      className="flex flex-1 flex-col items-center gap-1"
                    >
                      <span className="text-[9px] text-[#f1f0f0]/55 tabular-nums">
                        {pt.value}
                      </span>
                      <div
                        className="w-full rounded-t-md bg-gradient-to-t from-[#abbb83]/50 to-[#e6fdb0]"
                        style={{
                          height: `${Math.max(
                            18,
                            Math.round((pt.value / maxWb) * 72)
                          )}px`,
                        }}
                      />
                      <span className="text-[9px] text-[#f1f0f0]/45 tabular-nums">
                        {pt.year}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Open-Meteo FAO ET0 + Soil Moisture */}
              <div className="rounded-2xl border border-white/12 bg-black/25 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[12px] font-medium text-[#f1f0f0]">
                    <CloudSun className="h-3.5 w-3.5 text-[#e5b668]" />
                    {isTr
                      ? 'Open-Meteo — 7 Günlük FAO ET₀ (mm/gün)'
                      : 'Open-Meteo — 7-Day FAO ET₀ (mm/day)'}
                  </span>
                  <span className="text-[10px] text-[#c0d199]">
                    {isTr ? 'Toprak Nemi' : 'Soil Moisture'}:{' '}
                    {weather ? `%${weather.soilMoisturePct}` : '—'}
                  </span>
                </div>

                <div className="mt-4 flex h-28 items-end gap-2">
                  {(weather?.dailyEt0 ?? []).map((et, i) => (
                    <div
                      key={i}
                      className="flex flex-1 flex-col items-center gap-1"
                    >
                      <span className="text-[9px] text-[#e5b668] tabular-nums">
                        {et.toFixed(1)}
                      </span>
                      <div
                        className="w-full rounded-t-md bg-gradient-to-t from-[#e5b668]/40 to-[#e6fdb0]/90"
                        style={{
                          height: `${Math.min(78, Math.max(12, Math.round(et * 14)))}px`,
                        }}
                      />
                      <span className="text-[9px] text-[#f1f0f0]/45 tabular-nums">
                        {(weather?.dailyDates?.[i] ?? '').slice(5)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* OpenStreetMap Overpass Parcels */}
              <div className="rounded-2xl border border-white/12 bg-black/25 p-4 md:col-span-2">
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[12px] font-medium text-[#f1f0f0]">
                    <MapPin className="h-3.5 w-3.5 text-[#e6fdb0]" />
                    {isTr
                      ? 'OpenStreetMap (Overpass API) — Bölgedeki Gerçek Tarım Parselleri'
                      : 'OpenStreetMap (Overpass API) — Live Farmland Polygons'}
                  </span>
                  <span className="text-[10px] text-[#f1f0f0]/50">
                    landuse=farmland
                  </span>
                </div>

                {osmParcels.length === 0 ? (
                  <p className="text-[11px] text-[#f1f0f0]/55">
                    {isTr
                      ? 'Overpass API sorgusu tamamlanamadı veya bölgede etiketli parsel bulunamadı; küratörlü bölge poligonları aktif.'
                      : 'Overpass query unavailable or no tagged farmland ways found nearby; curated basin polygons active.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {osmParcels.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[11px]"
                      >
                        <div className="font-medium text-[#f1f0f0]">
                          {p.name}
                        </div>
                        <div className="text-[#c0d199] tabular-nums">
                          {p.areaHa} ha · {p.id}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
