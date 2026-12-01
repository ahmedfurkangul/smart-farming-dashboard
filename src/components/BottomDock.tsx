import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Clock, Radio } from 'lucide-react';
import { IRRIGATION_MATRIX, YIELD_BARS } from '../data/farmData';
import { Locale, Translations } from '../i18n';
import { LiveWeatherData, RegionConfig } from '../services/openData';
import { SprayWindowStrip } from './SprayWindowStrip';

interface BottomDockProps {
  t: Translations;
  locale: Locale;
  region: RegionConfig;
  weather: LiveWeatherData | null;
  solarWindow: { sunrise: string; sunset: string; daylightHours: string };
  areaHa: number;
}

const TractorWireframe: React.FC = () => (
  <svg
    viewBox="0 0 120 62"
    className="h-12 w-24 text-[#f1f0f0]/70"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {/* Cabin */}
    <path d="M40 14 L64 14 L68 32 L36 32 Z" fill="rgba(255,255,255,0.04)" />
    <path d="M44 18 L60 18 L63 29 L41 29 Z" strokeOpacity="0.55" />
    {/* Hood */}
    <path d="M68 24 L94 26 L96 38 L68 38 Z" fill="rgba(255,255,255,0.03)" />
    {/* Exhaust */}
    <path d="M74 24 L74 11 L78 9" />
    {/* Rear large wheel */}
    <circle cx="44" cy="42" r="14" fill="rgba(20,24,22,0.5)" />
    <circle cx="44" cy="42" r="7" strokeOpacity="0.65" />
    <circle cx="44" cy="42" r="2.2" fill="currentColor" />
    {/* Front smaller wheel */}
    <circle cx="88" cy="46" r="9.5" fill="rgba(20,24,22,0.5)" />
    <circle cx="88" cy="46" r="4.5" strokeOpacity="0.65" />
    {/* Chassis bar */}
    <path d="M58 43 L78 45" />
  </svg>
);

const SprayerWireframe: React.FC = () => (
  <svg
    viewBox="0 0 128 62"
    className="h-12 w-26 text-[#f1f0f0]/70"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {/* Spray boom wings */}
    <path d="M12 22 L116 22" strokeOpacity="0.65" />
    <path d="M22 22 L22 26 M36 22 L36 26 M92 22 L92 26 M106 22 L106 26" strokeOpacity="0.45" />
    {/* Tank & body */}
    <rect x="44" y="16" width="32" height="16" rx="4" fill="rgba(255,255,255,0.04)" />
    {/* Front cab */}
    <path d="M76 18 L92 18 L97 32 L76 32 Z" fill="rgba(255,255,255,0.05)" />
    {/* High-clearance legs & wheels */}
    <path d="M48 32 L44 45 M86 32 L90 45" />
    <circle cx="44" cy="45" r="10" fill="rgba(20,24,22,0.5)" />
    <circle cx="44" cy="45" r="4.5" strokeOpacity="0.65" />
    <circle cx="90" cy="45" r="10" fill="rgba(20,24,22,0.5)" />
    <circle cx="90" cy="45" r="4.5" strokeOpacity="0.65" />
  </svg>
);

export const BottomDock: React.FC<BottomDockProps> = ({
  t,
  locale,
  region,
  weather,
  solarWindow,
  areaHa,
}) => {
  // Base harvested volume derived from official TÜİK regional kg/ha × parcel area (15% harvested today)
  const regionalBase = Math.round(region.tuikYieldKgPerHa * areaHa * 0.155);
  const [yieldOffset, setYieldOffset] = useState(0);
  const [scrubberPhase, setScrubberPhase] = useState(0);

  useEffect(() => {
    setYieldOffset(0);
  }, [region.id, areaHa]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setYieldOffset((prev) => prev + Math.floor(Math.random() * 14 + 4));
      setScrubberPhase((p) => (p + 1) % 100);
    }, 1800);
    return () => window.clearInterval(id);
  }, []);

  const yieldKg = regionalBase + yieldOffset;
  const formatted = yieldKg.toLocaleString(locale === 'tr' ? 'tr-TR' : 'en-US');
  const sepIdx = locale === 'tr' ? formatted.indexOf('.') : formatted.indexOf(',');
  const leadingDigits = sepIdx >= 0 ? formatted.slice(0, sepIdx + 1) : formatted;
  const trailingDigits = sepIdx >= 0 ? formatted.slice(sepIdx + 1) : '';

  const tractorProgress = 64 + Math.sin(scrubberPhase * 0.25) * 4;
  const sprayerProgress = 42 + Math.cos(scrubberPhase * 0.25) * 4;
  const highWindDrift = (weather?.windKmh ?? 12) >= 18;
  const avgEt0 =
    weather && weather.dailyEt0.length
      ? (
          weather.dailyEt0.reduce((a, b) => a + b, 0) /
          weather.dailyEt0.length
        ).toFixed(1)
      : '2.5';

  return (
    <section
      aria-label="Fleet and live yield telemetry"
      className="relative z-20 grid shrink-0 grid-cols-1 gap-2 lg:grid-cols-[1fr_1fr_1.45fr]"
    >
      {/* 1. Tractor T-04 */}
      <article className="glass-card flex flex-col justify-between rounded-[20px] px-3.5 py-2.5">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-[12px] font-medium text-[#f1f0f0]">
              {t.tractorName}
            </h3>
            <div className="text-[9px] text-[#f1f0f0]/42 tabular-nums">
              18.11.2026, 09:42
            </div>
          </div>
          <ArrowUpRight className="h-3.5 w-3.5 text-[#f1f0f0]/50" />
        </div>

        <div className="my-0.5 flex justify-center">
          <TractorWireframe />
        </div>

        <div className="mb-1 flex items-center justify-between text-[9.5px]">
          <span className="flex items-center gap-1.5 rounded-full border border-[#c0d199]/30 bg-[#c0d199]/14 px-2 py-0.5 text-[#d7e8ac]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#e6fdb0]" />
            {t.online}
          </span>
          <span className="flex items-center gap-1 text-[#f1f0f0]/45">
            <Radio className="h-3 w-3" />
            GPS · LTE
          </span>
        </div>

        {/* Stepped timeline */}
        <svg viewBox="0 0 180 32" className="h-7 w-full overflow-visible">
          <path
            d="M 2 26 L 28 26 L 28 15 L 68 15 L 68 22 L 106 22 L 106 9 L 146 9 L 146 15 L 178 15"
            fill="none"
            stroke="#c0d199"
            strokeWidth="1.2"
          />
          <circle cx="146" cy="9" r="2.2" fill="#e6fdb0" />
        </svg>

        <div className="flex items-center justify-between text-[8.5px] text-[#f1f0f0]/40 tabular-nums">
          <span>{solarWindow.sunrise}</span>
          <span>{solarWindow.sunset}</span>
        </div>

        {/* Animated scrubber */}
        <div className="relative my-1 h-[3px] w-full rounded-full bg-white/12">
          <div
            className="h-full rounded-full bg-[#e6fdb0] transition-all duration-700"
            style={{ width: `${tractorProgress}%` }}
          />
          <span
            className="absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full border border-[#182014] bg-[#e6fdb0] shadow-[0_0_8px_#e6fdb0] transition-all duration-700"
            style={{ left: `calc(${tractorProgress}% - 4px)` }}
          />
        </div>

        <div className="mt-1 grid grid-cols-3 gap-1 border-t border-white/8 pt-1 text-[10px] tabular-nums">
          <div>
            <div className="text-[8.5px] text-[#f1f0f0]/42">{t.fuel}</div>
            <div className="font-medium text-[#f1f0f0]">64%</div>
          </div>
          <div>
            <div className="text-[8.5px] text-[#f1f0f0]/42">{t.area}</div>
            <div className="font-medium text-[#f1f0f0]">12.4 ha</div>
          </div>
          <div>
            <div className="text-[8.5px] text-[#f1f0f0]/42">{t.speed}</div>
            <div className="font-medium text-[#f1f0f0]">8 km/h</div>
          </div>
        </div>
      </article>

      {/* 2. Sprayer S-01 */}
      <article className="glass-card flex flex-col justify-between rounded-[20px] px-3.5 py-2.5">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-[12px] font-medium text-[#f1f0f0]">
              {t.sprayerName}
            </h3>
            <div className="text-[9px] text-[#f1f0f0]/42 tabular-nums">
              18.11.2026, 09:40
            </div>
          </div>
          <ArrowUpRight className="h-3.5 w-3.5 text-[#f1f0f0]/50" />
        </div>

        <div className="my-0.5 flex justify-center">
          <SprayerWireframe />
        </div>

        <div className="mb-1 flex items-center justify-between text-[9.5px]">
          <span
            className={`flex items-center gap-1.5 rounded-full border px-2 py-0.5 ${
              highWindDrift
                ? 'border-[#d4705f]/40 bg-[#d4705f]/18 text-[#f4a598]'
                : 'border-[#e5b668]/30 bg-[#e5b668]/14 text-[#ebd096]'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                highWindDrift ? 'bg-[#d4705f]' : 'bg-[#e5b668]'
              }`}
            />
            {highWindDrift
              ? locale === 'tr'
                ? 'Rüzgar Uyarısı'
                : 'Wind Drift'
              : t.working}
          </span>
          <span className="flex items-center gap-1 text-[#f1f0f0]/45">
            <Radio className="h-3 w-3" />
            GPS · LTE
          </span>
        </div>

        {/* Stepped timeline */}
        <svg viewBox="0 0 180 32" className="h-7 w-full overflow-visible">
          <path
            d="M 2 13 L 46 13 L 46 24 L 92 24 L 92 15 L 136 15 L 136 26 L 178 26"
            fill="none"
            stroke="#e5b668"
            strokeWidth="1.2"
          />
          <circle cx="136" cy="26" r="2.2" fill="#e5b668" />
        </svg>

        <div className="flex items-center justify-between text-[8.5px] text-[#f1f0f0]/40 tabular-nums">
          <span>{solarWindow.sunrise}</span>
          <span>{solarWindow.sunset}</span>
        </div>

        {/* Animated scrubber */}
        <div className="relative my-1 h-[3px] w-full rounded-full bg-white/12">
          <div
            className="h-full rounded-full bg-[#e5b668] transition-all duration-700"
            style={{ width: `${sprayerProgress}%` }}
          />
          <span
            className="absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full border border-[#182014] bg-[#e5b668] shadow-[0_0_8px_#e5b668] transition-all duration-700"
            style={{ left: `calc(${sprayerProgress}% - 4px)` }}
          />
        </div>

        <div className="mt-1 grid grid-cols-3 gap-1 border-t border-white/8 pt-1 text-[10px] tabular-nums">
          <div>
            <div className="text-[8.5px] text-[#f1f0f0]/42">{t.tank}</div>
            <div className="font-medium text-[#f1f0f0]">41%</div>
          </div>
          <div>
            <div className="text-[8.5px] text-[#f1f0f0]/42">{t.area}</div>
            <div className="font-medium text-[#f1f0f0]">6.8 ha</div>
          </div>
          <div>
            <div className="text-[8.5px] text-[#f1f0f0]/42">{t.speed}</div>
            <div className="font-medium text-[#f1f0f0]">6 km/h</div>
          </div>
        </div>

        {weather && weather.spraySlots48h.length > 0 && (
          <SprayWindowStrip
            slots={weather.spraySlots48h}
            frostAlert={null}
            locale={locale}
            compact
          />
        )}
      </article>

      {/* 3. Right Stacked Column: Irrigation Offset + Live Yield Volume */}
      <div className="flex flex-col gap-2">
        {/* Irrigation Offset */}
        <article className="glass-card flex-1 rounded-[20px] px-3.5 py-2.5">
          <div className="mb-1 flex items-center justify-between">
            <h3 className="text-[12px] font-medium text-[#f1f0f0]">
              {t.irrigationOffset}
            </h3>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#f1f0f0]/50" />
          </div>

          <div className="flex items-end justify-between gap-3">
            <div className="shrink-0">
              <div className="text-[20px] font-light tracking-[-0.03em] text-[#f1f0f0] tabular-nums">
                <span className="text-[#f1f0f0]/55">± </span>
                {avgEt0}
                <span className="ml-1 text-[10px] text-[#f1f0f0]/45">
                  {locale === 'tr' ? 'dk' : 'min'}
                </span>
              </div>
              <div className="text-[9px] text-[#f1f0f0]/45">
                {t.avgVariance}
              </div>
            </div>

            {/* Zone Matrix */}
            <div className="grid flex-1 grid-cols-[auto_repeat(4,1fr)] items-center gap-x-2 gap-y-0.5 text-[9px] tabular-nums">
              <span className="text-[#f1f0f0]/40">{t.zoneHeader}</span>
              {['Z1', 'Z2', 'Z3', 'Z4'].map((z) => (
                <span key={z} className="text-center text-[#f1f0f0]/40">
                  {z}
                </span>
              ))}

              {IRRIGATION_MATRIX.map((row) => (
                <React.Fragment key={row.zone}>
                  <span className="text-[#f1f0f0]/55">
                    {t.zoneLabel(row.zone.slice(-1))}
                  </span>
                  {row.cells.map((cell) => (
                    <span
                      key={cell.id}
                      className={`flex items-center justify-center gap-0.5 ${
                        cell.positive
                          ? 'font-medium text-[#e5b668]'
                          : 'text-[#f1f0f0]/55'
                      }`}
                    >
                      {cell.positive && <Clock className="h-2.5 w-2.5" />}
                      {locale === 'tr'
                        ? cell.value.replace('m', 'dk')
                        : cell.value}
                    </span>
                  ))}
                </React.Fragment>
              ))}
            </div>
          </div>
        </article>

        {/* Live Yield Volume */}
        <article className="glass-card flex-1 rounded-[20px] px-3.5 py-2.5">
          <div className="mb-1 flex items-center justify-between">
            <h3 className="text-[12px] font-medium text-[#f1f0f0]">
              {t.liveYieldVolume}
            </h3>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#f1f0f0]/50" />
          </div>

          <div className="flex items-end justify-between gap-3">
            <div className="shrink-0">
              <div className="text-[20px] font-light tracking-[-0.03em] tabular-nums">
                <span className="text-[#f1f0f0]">{leadingDigits}</span>
                <span className="text-[#f1f0f0]/48">{trailingDigits}</span>
              </div>
              <div className="text-[9px] text-[#f1f0f0]/45">
                {t.kgHarvestedToday}
              </div>
            </div>

            {/* Vertical Tick Bar Chart with Glowing Active Bars */}
            <div className="relative flex h-10 flex-1 items-end justify-between gap-[3px] pb-0.5">
              {/* Subtle dashed midline */}
              <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-white/18" />
              {YIELD_BARS.map((h, i) => {
                const isActive = i === 18 || i === 19;
                return (
                  <div
                    key={i}
                    className="relative flex h-full flex-1 items-end justify-center"
                  >
                    <div
                      className={`w-full rounded-t-[2px] transition-all duration-300 ${
                        isActive
                          ? 'bg-gradient-to-t from-[#c0d199]/65 to-[#e6fdb0] shadow-[0_0_12px_rgba(230,253,176,0.55)]'
                          : 'bg-white/14'
                      }`}
                      style={{
                        height: `${Math.round(h * 100)}%`,
                        maxWidth: isActive ? '7px' : '2px',
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
};
