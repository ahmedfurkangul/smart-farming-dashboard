import React, { useState } from 'react';
import { Snowflake, Wind } from 'lucide-react';
import { Locale } from '../i18n';
import { FrostAlertSummary, SprayWindowSlot } from '../services/openData';

interface SprayWindowStripProps {
  slots: SprayWindowSlot[];
  frostAlert: FrostAlertSummary | null;
  locale: Locale;
  compact?: boolean;
}

const STATUS_COLOR: Record<SprayWindowSlot['status'], string> = {
  good: '#c0d199',
  caution: '#e5b668',
  avoid: '#d4705f',
};

export const SprayWindowStrip: React.FC<SprayWindowStripProps> = ({
  slots,
  frostAlert,
  locale,
  compact = false,
}) => {
  const isTr = locale === 'tr';
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const displaySlots = compact ? slots.slice(0, 24) : slots.slice(0, 48);
  const goodCount = displaySlots.filter((s) => s.status === 'good').length;
  const activeSlot =
    hoveredIdx !== null ? displaySlots[hoveredIdx] : displaySlots[0] ?? null;

  if (displaySlots.length === 0) return null;

  return (
    <div
      className={
        compact
          ? 'mt-1 border-t border-white/8 pt-1'
          : 'glass-card rounded-[20px] p-4'
      }
    >
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Wind className="h-3.5 w-3.5 text-[#e6fdb0]" />
          <span
            className={
              compact
                ? 'text-[9.5px] font-medium text-[#f1f0f0]/75'
                : 'text-[12.5px] font-medium text-[#f1f0f0]'
            }
          >
            {compact
              ? isTr
                ? `24s İlaçlama Penceresi (${goodCount}s uygun)`
                : `24h Spray Window (${goodCount}h optimal)`
              : isTr
                ? `48 Saatlik Canlı İlaçlama Penceresi (${goodCount}/48 saat uygun)`
                : `48-Hour Live Spray Window (${goodCount}/48 hrs optimal)`}
          </span>
        </div>

        {frostAlert?.hasFrostRisk && (
          <span className="flex items-center gap-1 rounded-full border border-[#8cc8e8]/40 bg-[#8cc8e8]/15 px-2 py-0.5 text-[9.5px] font-medium text-[#bfe3f7] tabular-nums">
            <Snowflake className="h-3 w-3" />
            {isTr
              ? `Don Riski: ${frostAlert.minTemp48h}°C (${frostAlert.frostHoursCount}s)`
              : `Frost Alert: ${frostAlert.minTemp48h}°C (${frostAlert.frostHoursCount}h)`}
          </span>
        )}
      </div>

      {/* Color-coded Hourly Suitability Bars */}
      <div
        className={`flex items-end gap-[2px] ${compact ? 'h-3' : 'h-7'}`}
        onMouseLeave={() => setHoveredIdx(null)}
      >
        {displaySlots.map((slot, idx) => (
          <button
            key={slot.time}
            type="button"
            aria-label={`${slot.hourLabel} ${isTr ? slot.reasonTr : slot.reasonEn}`}
            onMouseEnter={() => setHoveredIdx(idx)}
            className="h-full flex-1 rounded-[2px] transition-transform duration-100 hover:scale-y-125"
            style={{
              backgroundColor: STATUS_COLOR[slot.status],
              opacity: hoveredIdx === null || hoveredIdx === idx ? 0.92 : 0.45,
            }}
          />
        ))}
      </div>

      {!compact && activeSlot && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10.5px] tabular-nums">
          <div className="flex items-center gap-2 text-[#f1f0f0]/80">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: STATUS_COLOR[activeSlot.status] }}
            />
            <span className="font-medium text-[#f1f0f0]">
              {activeSlot.time.slice(5, 10)} {activeSlot.hourLabel}
            </span>
            <span>· {isTr ? activeSlot.reasonTr : activeSlot.reasonEn}</span>
            <span className="text-[#f1f0f0]/50">
              ({activeSlot.tempC}°C · {activeSlot.windKmh} km/h · %
              {activeSlot.rainProb} {isTr ? 'yağış' : 'rain'})
            </span>
          </div>

          <div className="flex items-center gap-3 text-[9.5px] text-[#f1f0f0]/55">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-xs bg-[#c0d199]" />
              {isTr ? 'Uygun' : 'Optimal'}
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-xs bg-[#e5b668]" />
              {isTr ? 'Riskli' : 'Caution'}
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-xs bg-[#d4705f]" />
              {isTr ? 'Yasak' : 'Avoid'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
