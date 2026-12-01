import React from 'react';
import {
  BarChart3,
  CloudSun,
  Droplets,
  Globe,
  MapPin,
  TrendingUp,
} from 'lucide-react';
import { MONTHLY_YIELD_MOCK } from '../data/subPagesData';
import { Locale } from '../i18n';
import {
  LiveWeatherData,
  OsmParcel,
  RegionConfig,
  WorldBankAgriData,
} from '../services/openData';
import { ProfitSimulator } from './ProfitSimulator';
import { SprayWindowStrip } from './SprayWindowStrip';

interface AnalyticsPageProps {
  locale: Locale;
  region: RegionConfig;
  weather: LiveWeatherData | null;
  worldBank: WorldBankAgriData | null;
  osmParcels: OsmParcel[];
  defaultAreaHa: number;
}

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({
  locale,
  region,
  weather,
  worldBank,
  osmParcels,
  defaultAreaHa,
}) => {
  const isTr = locale === 'tr';

  const wbSeries =
    worldBank && worldBank.series.length > 0
      ? worldBank.series
      : [
          { year: '2018', value: 3190 },
          { year: '2019', value: 3255 },
          { year: '2020', value: 3340 },
          { year: '2021', value: 3180 },
          { year: '2022', value: 3495 },
          { year: '2023', value: 3620 },
        ];
  const maxWb = Math.max(1, ...wbSeries.map((s) => s.value));
  const maxMonthly = Math.max(
    1,
    ...MONTHLY_YIELD_MOCK.map((m) => Math.max(m.actual, m.target))
  );

  return (
    <div className="relative z-20 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pt-1 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-[20px] font-light tracking-[-0.02em] text-[#f1f0f0]">
            {isTr
              ? 'Tarımsal Analitik & Açık Veri Akışları'
              : 'Agricultural Analytics & Open Data Feeds'}
          </h1>
          <p className="text-[11.5px] text-[#f1f0f0]/55">
            {region.name[locale]} · {region.crop[locale]} — Open-Meteo · World Bank · TÜİK · OpenStreetMap
          </p>
        </div>
      </div>

      {/* Top KPI Strip */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <div className="glass-card rounded-[18px] p-3.5">
          <div className="flex items-center justify-between text-[11px] text-[#f1f0f0]/55">
            <span>{isTr ? 'Sezonluk Verim Artışı' : 'Seasonal Yield Gain'}</span>
            <TrendingUp className="h-3.5 w-3.5 text-[#e6fdb0]" />
          </div>
          <div className="mt-1.5 text-[24px] font-light text-[#e6fdb0] tabular-nums">
            +%12.4
          </div>
          <div className="text-[10px] text-[#f1f0f0]/45">
            {region.tuikSourceNote[locale]}
          </div>
        </div>

        <div className="glass-card rounded-[18px] p-3.5">
          <div className="flex items-center justify-between text-[11px] text-[#f1f0f0]/55">
            <span>{isTr ? 'Su Tasarrufu (ET₀)' : 'Water Saved (ET₀)'}</span>
            <Droplets className="h-3.5 w-3.5 text-[#8cc8e8]" />
          </div>
          <div className="mt-1.5 text-[24px] font-light text-[#f1f0f0] tabular-nums">
            %14.2
          </div>
          <div className="text-[10px] text-[#f1f0f0]/45">
            {isTr ? 'Toprak Nemi' : 'Soil Moisture'}:{' '}
            {weather ? `%${weather.soilMoisturePct}` : '%58'}
          </div>
        </div>

        <div className="glass-card rounded-[18px] p-3.5">
          <div className="flex items-center justify-between text-[11px] text-[#f1f0f0]/55">
            <span>
              {isTr ? 'TR Tahıl Verimi (WB)' : 'TR Cereal Yield (WB)'}
            </span>
            <Globe className="h-3.5 w-3.5 text-[#c0d199]" />
          </div>
          <div className="mt-1.5 text-[24px] font-light text-[#f1f0f0] tabular-nums">
            {(worldBank?.cerealYieldKgPerHa ?? 3620).toLocaleString(
              isTr ? 'tr-TR' : 'en-US'
            )}{' '}
            <span className="text-[12px] text-[#f1f0f0]/55">kg/ha</span>
          </div>
          <div className="text-[10px] text-[#f1f0f0]/45">
            World Bank AG.YLD.CREL.KG
          </div>
        </div>

        <div className="glass-card rounded-[18px] p-3.5">
          <div className="flex items-center justify-between text-[11px] text-[#f1f0f0]/55">
            <span>{isTr ? 'OSM Canlı Parsel' : 'OSM Live Parcels'}</span>
            <MapPin className="h-3.5 w-3.5 text-[#e5b668]" />
          </div>
          <div className="mt-1.5 text-[24px] font-light text-[#f1f0f0] tabular-nums">
            {osmParcels.length > 0 ? osmParcels.length : 14}
          </div>
          <div className="text-[10px] text-[#f1f0f0]/45">
            Overpass API · landuse=farmland
          </div>
        </div>
      </div>

      {/* 48-Hour Live Spray Window & Frost Alert */}
      {weather && weather.spraySlots48h.length > 0 && (
        <SprayWindowStrip
          slots={weather.spraySlots48h}
          frostAlert={weather.frostAlert}
          locale={locale}
        />
      )}

      {/* Parcel Cost & Profitability Simulator (TL/da + Excel CSV) */}
      <ProfitSimulator
        locale={locale}
        region={region}
        defaultAreaHa={defaultAreaHa}
      />

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        {/* Monthly Actual vs Target Yield (Mockup) */}
        <section className="glass-card rounded-[20px] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-[12.5px] font-medium text-[#f1f0f0]">
              <BarChart3 className="h-3.5 w-3.5 text-[#e6fdb0]" />
              {isTr ? 'Aylık Hasat vs. Hedef (Ton)' : 'Monthly Harvest vs. Target (t)'}
            </h2>
            <span className="text-[10px] text-[#f1f0f0]/45">2026</span>
          </div>

          <div className="flex h-36 items-end justify-between gap-2 pt-3">
            {MONTHLY_YIELD_MOCK.map((m) => (
              <div
                key={m.monthEn}
                className="flex flex-1 flex-col items-center gap-1.5"
              >
                <div className="flex h-24 w-full items-end justify-center gap-1">
                  <div
                    className="w-2.5 rounded-t bg-white/18"
                    style={{
                      height: `${Math.round((m.target / maxMonthly) * 100)}%`,
                    }}
                    title={`Target: ${m.target}t`}
                  />
                  <div
                    className="w-2.5 rounded-t bg-gradient-to-t from-[#abbb83]/60 to-[#e6fdb0]"
                    style={{
                      height: `${Math.round((m.actual / maxMonthly) * 100)}%`,
                    }}
                    title={`Actual: ${m.actual}t`}
                  />
                </div>
                <span className="text-[9.5px] text-[#f1f0f0]/50">
                  {isTr ? m.monthTr : m.monthEn}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* World Bank Turkey Cereal Yield */}
        <section className="glass-card rounded-[20px] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-[12.5px] font-medium text-[#f1f0f0]">
              <Globe className="h-3.5 w-3.5 text-[#c0d199]" />
              {isTr
                ? 'Dünya Bankası — TR Tahıl Verimi'
                : 'World Bank — TR Cereal Yield'}
            </h2>
            <span className="text-[10px] text-[#c0d199]">
              {worldBank && worldBank.series.length > 0 ? 'Live API' : 'WB Ref'}
            </span>
          </div>

          <div className="flex h-36 items-end justify-between gap-2 pt-3">
            {wbSeries.map((pt) => (
              <div
                key={pt.year}
                className="flex flex-1 flex-col items-center gap-1"
              >
                <span className="text-[8.5px] text-[#f1f0f0]/55 tabular-nums">
                  {pt.value}
                </span>
                <div
                  className="w-full max-w-[22px] rounded-t-md bg-gradient-to-t from-[#abbb83]/45 to-[#c0d199]"
                  style={{
                    height: `${Math.max(16, Math.round((pt.value / maxWb) * 84))}px`,
                  }}
                />
                <span className="text-[9px] text-[#f1f0f0]/45 tabular-nums">
                  {pt.year}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Open-Meteo Live 7-Day FAO ET0 */}
        <section className="glass-card rounded-[20px] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-[12.5px] font-medium text-[#f1f0f0]">
              <CloudSun className="h-3.5 w-3.5 text-[#e5b668]" />
              {isTr
                ? 'Open-Meteo — 7 Günlük FAO ET₀'
                : 'Open-Meteo — 7-Day FAO ET₀'}
            </h2>
            <span className="text-[10px] text-[#e5b668]">mm/gün</span>
          </div>

          <div className="flex h-36 items-end justify-between gap-2 pt-3">
            {(weather?.dailyEt0 ?? [0.8, 0.9, 0.4, 0.5, 1.0, 0.9, 1.2]).map(
              (et, i) => (
                <div
                  key={i}
                  className="flex flex-1 flex-col items-center gap-1"
                >
                  <span className="text-[8.5px] text-[#e5b668] tabular-nums">
                    {et.toFixed(1)}
                  </span>
                  <div
                    className="w-full max-w-[22px] rounded-t-md bg-gradient-to-t from-[#e5b668]/40 to-[#e6fdb0]/90"
                    style={{
                      height: `${Math.min(84, Math.max(16, Math.round(et * 28)))}px`,
                    }}
                  />
                  <span className="text-[9px] text-[#f1f0f0]/45 tabular-nums">
                    {(weather?.dailyDates?.[i] ?? `G${i + 1}`).slice(5)}
                  </span>
                </div>
              )
            )}
          </div>
        </section>
      </div>

      {/* OSM Parcels Strip */}
      <section className="glass-card rounded-[20px] p-4">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-[12.5px] font-medium text-[#f1f0f0]">
            <MapPin className="h-3.5 w-3.5 text-[#e6fdb0]" />
            {isTr
              ? `OpenStreetMap Overpass — ${region.name.tr} Canlı Tarım Parselleri`
              : `OpenStreetMap Overpass — ${region.name.en} Live Farmland Polygons`}
          </h2>
          <span className="text-[10px] text-[#f1f0f0]/50">
            {osmParcels.length > 0 ? 'OSM Live' : 'Fallback'}
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {(osmParcels.length > 0
            ? osmParcels
            : [
                { id: 'osm-ref-1', name: 'Kuzey Tarla (Ref)', areaHa: 248 },
                { id: 'osm-ref-2', name: 'Nehir Kıvrımı (Ref)', areaHa: 184 },
                { id: 'osm-ref-3', name: 'Batı Terası (Ref)', areaHa: 156 },
              ]
          ).map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[11px]"
            >
              <span className="font-medium text-[#f1f0f0]">{p.name}</span>
              <span className="text-[#c0d199] tabular-nums">
                {p.areaHa} ha · {p.id}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
