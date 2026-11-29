import React, { useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  Droplets,
  Sparkles,
  Thermometer,
  X,
} from 'lucide-react';
import {
  FieldParcel,
  HEALTH_TREND_SERIES,
  STRESS_HEATMAP,
  Timeframe,
} from '../data/farmData';
import { Translations } from '../i18n';
import { LiveWeatherData } from '../services/openData';

interface LeftSidebarProps {
  field: FieldParcel;
  weather: LiveWeatherData | null;
  t: Translations;
}

const HEATMAP_COLORS: Record<number, string> = {
  0: '#c7d996',
  1: '#e4d889',
  2: '#e5b668',
  3: '#d4705f',
};

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  field,
  weather,
  t,
}) => {
  const [timeframe, setTimeframe] = useState<Timeframe>('7 Days');
  const [showAiDrawer, setShowAiDrawer] = useState(false);
  const [hoveredCell, setHoveredCell] = useState<{
    r: number;
    c: number;
    level: number;
  } | null>(null);
  const [hoveredTrendIdx, setHoveredTrendIdx] = useState<number | null>(null);

  const fieldCopy = t.fields[field.id] ?? {
    name: field.name,
    statusLabel: field.statusLabel,
    projectionNote: field.projectionNote,
    aiSummary: field.aiSummary,
  };
  const totalSegments = 26;
  const activeSegments = Math.round((field.health / 100) * totalSegments);

  const baseTrend = HEALTH_TREND_SERIES[timeframe];
  // For 7 Days, modulate health trend dynamically using live Open-Meteo FAO ET0!
  const trendValues =
    timeframe === '7 Days' && weather && weather.dailyEt0.length === 7
      ? weather.dailyEt0.map((et) =>
          Math.max(38, Math.min(94, Math.round(92 - et * 7.5)))
        )
      : baseTrend.values;
  const trendData = { ...baseTrend, values: trendValues };
  const localizedLabels = t.daysShort[timeframe];
  const chartW = 248;
  const chartH = 74;
  const padL = 22;
  const padR = 8;
  const padT = 8;
  const padB = 14;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  const trendPoints = trendData.values.map((v, i) => {
    const x = padL + (i / (trendData.values.length - 1)) * innerW;
    const y = padT + (1 - v / 100) * innerH;
    return { x, y, v, label: localizedLabels[i] };
  });

  const detailedPath = (() => {
    const pts: string[] = [];
    for (let i = 0; i < trendPoints.length; i++) {
      const p = trendPoints[i];
      if (i === 0) {
        pts.push(`M ${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
      } else {
        const prev = trendPoints[i - 1];
        const midX1 = prev.x + (p.x - prev.x) * 0.35;
        const midY1 = prev.y + (p.y - prev.y) * 0.25 + (i % 2 === 0 ? 4 : -4);
        const midX2 = prev.x + (p.x - prev.x) * 0.7;
        const midY2 = prev.y + (p.y - prev.y) * 0.8 + (i % 2 === 0 ? -3 : 3);
        pts.push(
          `L ${midX1.toFixed(1)} ${midY1.toFixed(1)} L ${midX2.toFixed(1)} ${midY2.toFixed(1)} L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`
        );
      }
    }
    return pts.join(' ');
  })();

  const cycleTimeframe = () => {
    const order: Timeframe[] = ['7 Days', '14 Days', '30 Days'];
    const next = order[(order.indexOf(timeframe) + 1) % order.length];
    setTimeframe(next);
  };

  return (
    <aside className="relative z-20 flex w-[316px] shrink-0 flex-col justify-between gap-2">
      {/* KPI Summary Pill Row */}
      <div className="grid grid-cols-4 gap-1.5">
        {t.kpiPills.map((label) => (
          <div
            key={label}
            className="glass-pill flex items-center justify-center rounded-full px-1.5 py-1.5 text-[10px] font-medium whitespace-nowrap text-[#f1f0f0]/80 tabular-nums"
          >
            {label}
          </div>
        ))}
      </div>

      {/* 1. Crop Health Card */}
      <section className="glass-card rounded-[20px] px-4 py-3">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-[12.5px] font-normal text-[#f1f0f0]/90">
            {t.cropHealth}
          </h2>
          <button
            type="button"
            aria-label={t.cropHealth}
            className="text-[#f1f0f0]/50 transition-colors hover:text-[#e6fdb0]"
          >
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-end justify-between gap-2">
          <div className="relative h-[78px] w-[144px] shrink-0">
            <svg viewBox="0 0 160 92" className="h-full w-full overflow-visible">
              {Array.from({ length: totalSegments }).map((_, idx) => {
                const angleDeg = -180 + (idx / (totalSegments - 1)) * 180;
                const rad = (angleDeg * Math.PI) / 180;
                const rInner = 48;
                const rOuter = 64;
                const cx = 80;
                const cy = 78;
                const x1 = cx + rInner * Math.cos(rad);
                const y1 = cy + rInner * Math.sin(rad);
                const x2 = cx + rOuter * Math.cos(rad);
                const y2 = cy + rOuter * Math.sin(rad);
                const isLit = idx < activeSegments;
                return (
                  <line
                    key={idx}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={isLit ? '#c0d199' : 'rgba(255,255,255,0.14)'}
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    style={{
                      transition: 'stroke 320ms ease',
                      opacity: isLit ? 0.72 + (idx / totalSegments) * 0.28 : 1,
                    }}
                  />
                );
              })}
            </svg>
            <div className="pointer-events-none absolute inset-x-0 bottom-1 text-center">
              <span className="text-[26px] font-light tracking-[-0.03em] text-[#f1f0f0] tabular-nums">
                {field.health}%
              </span>
            </div>
          </div>

          <div className="pb-2 text-right">
            <div className="text-[19px] font-light tracking-[-0.02em] text-[#f1f0f0] tabular-nums">
              {field.areaHa}{' '}
              <span className="text-[14px] text-[#f1f0f0]/75">ha</span>
            </div>
            <div className="text-[10.5px] text-[#f1f0f0]/45">{t.totalArea}</div>
          </div>
        </div>
      </section>

      {/* 2. Health Trend Card */}
      <section className="glass-card rounded-[20px] px-4 py-3">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-[12.5px] font-normal text-[#f1f0f0]/90">
            {t.healthTrend}
          </h2>
          <button
            type="button"
            onClick={cycleTimeframe}
            className="flex items-center gap-1 rounded-full border border-white/10 bg-white/6 px-2.5 py-0.5 text-[10.5px] text-[#f1f0f0]/75 transition-colors hover:bg-white/12 hover:text-[#f1f0f0]"
          >
            {t.timeframes[timeframe]}
            <ChevronDown className="h-3 w-3 opacity-70" />
          </button>
        </div>

        <div className="relative">
          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="h-[100px] w-full overflow-visible"
          >
            <defs>
              <linearGradient id="colHighlight" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e6fdb0" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#e6fdb0" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {[100, 75, 50, 25, 0].map((tick) => {
              const y = padT + (1 - tick / 100) * innerH;
              return (
                <text
                  key={tick}
                  x="0"
                  y={y + 3}
                  fill="rgba(241,240,240,0.40)"
                  fontSize="7.5"
                  className="tabular-nums"
                >
                  {tick}
                </text>
              );
            })}

            {[62, 48].map((level) => {
              const y = padT + (1 - level / 100) * innerH;
              return (
                <line
                  key={level}
                  x1={padL}
                  y1={y}
                  x2={chartW - padR}
                  y2={y}
                  stroke="rgba(241,240,240,0.22)"
                  strokeWidth="0.6"
                  strokeDasharray="2.5 2.5"
                />
              );
            })}

            {trendData.highlights.map((hIdx) => {
              const pt = trendPoints[hIdx];
              if (!pt) return null;
              return (
                <rect
                  key={hIdx}
                  x={pt.x - 13}
                  y={pt.y}
                  width={26}
                  height={padT + innerH - pt.y}
                  fill="url(#colHighlight)"
                  rx="2"
                />
              );
            })}

            <path
              d={detailedPath}
              fill="none"
              stroke="rgba(235, 244, 210, 0.72)"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />

            {trendPoints.map((pt, idx) => {
              const isHighlighted =
                trendData.highlights.includes(idx) || hoveredTrendIdx === idx;
              return (
                <g
                  key={idx}
                  onMouseEnter={() => setHoveredTrendIdx(idx)}
                  onMouseLeave={() => setHoveredTrendIdx(null)}
                  className="cursor-pointer"
                >
                  <circle cx={pt.x} cy={pt.y} r="8" fill="transparent" />
                  {isHighlighted && (
                    <>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="4.5"
                        fill="#e6fdb0"
                        opacity="0.22"
                      />
                      <circle cx={pt.x} cy={pt.y} r="2" fill="#e6fdb0" />
                    </>
                  )}
                  <text
                    x={pt.x}
                    y={chartH - 1}
                    textAnchor="middle"
                    fill={
                      isHighlighted
                        ? 'rgba(241,240,240,0.85)'
                        : 'rgba(241,240,240,0.42)'
                    }
                    fontSize="7.5"
                  >
                    {pt.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {hoveredTrendIdx !== null && (
            <div className="pointer-events-none absolute top-0 right-1 rounded-md border border-white/15 bg-[#1b1f1c]/90 px-2 py-0.5 text-[10px] text-[#e6fdb0] tabular-nums">
              {trendPoints[hoveredTrendIdx].label}:{' '}
              {trendPoints[hoveredTrendIdx].v}%
            </div>
          )}
        </div>
      </section>

      {/* 3. Health Map (Stress Zones Dot-Matrix) */}
      <section className="glass-card relative rounded-[20px] px-4 py-3">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-[12.5px] font-normal text-[#f1f0f0]/90">
            {t.healthMap}
          </h2>
          <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/6 px-2.5 py-0.5 text-[10.5px] text-[#f1f0f0]/75">
            {t.healthMapDate}
            <ChevronDown className="h-3 w-3 opacity-70" />
          </div>
        </div>

        <div className="mb-2 flex items-center justify-between">
          <span className="text-[10.5px] text-[#f1f0f0]/55">
            {hoveredCell
              ? `R${hoveredCell.r + 1}·C${hoveredCell.c + 1} — ${
                  t.stressLevels[hoveredCell.level]
                }`
              : t.stressZones}
          </span>
          <span className="rounded-full border border-[#abbb83]/30 bg-[#abbb83]/14 px-2 py-0.5 text-[9.5px] font-medium text-[#d8e8b0]">
            {fieldCopy.statusLabel}
          </span>
        </div>

        <div
          className="grid grid-cols-16 gap-[3px] rounded-xl bg-black/20 p-2"
          onMouseLeave={() => setHoveredCell(null)}
        >
          {STRESS_HEATMAP.flatMap((row, rIdx) =>
            row.map((level, cIdx) => (
              <button
                key={`${rIdx}-${cIdx}`}
                type="button"
                aria-label={`R${rIdx + 1} C${cIdx + 1}`}
                onMouseEnter={() =>
                  setHoveredCell({ r: rIdx, c: cIdx, level })
                }
                className="aspect-square w-full rounded-[3px] transition-transform duration-150 hover:scale-125"
                style={{
                  backgroundColor: HEATMAP_COLORS[level],
                  opacity:
                    hoveredCell &&
                    (hoveredCell.r !== rIdx || hoveredCell.c !== cIdx)
                      ? 0.72
                      : 0.94,
                }}
              />
            ))
          )}
        </div>

        <div className="mt-2 flex items-center justify-between gap-1.5">
          <span className="text-[9.5px] whitespace-nowrap text-[#f1f0f0]/52">
            {fieldCopy.projectionNote}
          </span>
          <button
            type="button"
            aria-expanded={showAiDrawer}
            onClick={() => setShowAiDrawer((v) => !v)}
            className="flex shrink-0 items-center gap-1 rounded-full bg-[#e6fdb0] px-2.5 py-1 text-[10px] font-semibold text-[#182014] shadow-[0_0_16px_rgba(230,253,176,0.32)] transition-transform hover:scale-[1.03] active:scale-[0.98]"
          >
            <Sparkles className="h-3 w-3" />
            {t.aiInsights}
          </button>
        </div>

        {showAiDrawer && (
          <div className="absolute inset-x-2.5 top-9 bottom-10 z-40 flex flex-col justify-between rounded-2xl border border-[#e6fdb0]/35 bg-[#191f1a]/95 p-3 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#e6fdb0]">
                <Sparkles className="h-3 w-3" />
                {t.aiAgronomist} — {fieldCopy.name}
              </div>
              <button
                type="button"
                onClick={() => setShowAiDrawer(false)}
                aria-label="Close"
                className="text-[#f1f0f0]/60 hover:text-[#f1f0f0]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="text-[11px] leading-relaxed text-[#f1f0f0]/82">
              {fieldCopy.aiSummary}
            </p>
          </div>
        )}
      </section>

      {/* 4. Bottom Mini-Cards Row */}
      <div className="grid grid-cols-2 gap-2">
        <div className="glass-card rounded-[18px] px-3 py-2.5">
          <div className="mb-1 text-[10.5px] text-[#f1f0f0]/60">
            {t.avgHumidity}
          </div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#c0d199]/14 text-[#c0d199]">
              <Droplets className="h-3.5 w-3.5" />
            </span>
            <span className="text-[19px] font-light tracking-[-0.02em] text-[#f1f0f0] tabular-nums">
              {weather ? weather.humidity : field.humidity}%
            </span>
          </div>
          <div className="mt-1 text-[9.5px] text-[#f1f0f0]/40 tabular-nums">
            {weather
              ? `Maks %${weather.humidityMax} · Min %${weather.humidityMin}`
              : t.maxMinHumidity}
          </div>
        </div>

        <div className="glass-card rounded-[18px] px-3 py-2.5">
          <div className="mb-1 text-[10.5px] text-[#f1f0f0]/60">
            {t.avgTemperature}
          </div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e5b668]/14 text-[#e5b668]">
              <Thermometer className="h-3.5 w-3.5" />
            </span>
            <span className="text-[19px] font-light tracking-[-0.02em] text-[#f1f0f0] tabular-nums">
              {weather ? weather.tempC : field.tempC}°C
            </span>
          </div>
          <div className="mt-1 text-[9.5px] text-[#f1f0f0]/40 tabular-nums">
            {weather
              ? `Maks ${weather.tempMax}°C · Min ${weather.tempMin}°C`
              : t.maxMinTemp}
          </div>
        </div>
      </div>
    </aside>
  );
};
