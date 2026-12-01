import React, { useState } from 'react';
import {
  ArrowUpRight,
  Droplets,
  Leaf,
  MapPin,
  Tractor,
} from 'lucide-react';
import { MOCK_FIELDS_LIST, MockFieldRow } from '../data/subPagesData';
import { Locale } from '../i18n';
import { DrawnParcel } from '../services/openData';

interface FieldsPageProps {
  locale: Locale;
  searchQuery: string;
  drawnParcels: DrawnParcel[];
  onInspectOnMap: (parcelId: string) => void;
  onOpenRealMap: () => void;
}

export const FieldsPage: React.FC<FieldsPageProps> = ({
  locale,
  searchQuery,
  drawnParcels,
  onInspectOnMap,
  onOpenRealMap,
}) => {
  const isTr = locale === 'tr';
  const [filter, setFilter] = useState<'all' | 'optimal' | 'watch' | 'stress'>(
    'all'
  );

  const filtered = MOCK_FIELDS_LIST.filter((f) => {
    if (filter !== 'all' && f.status !== filter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        f.name.tr.toLowerCase().includes(q) ||
        f.name.en.toLowerCase().includes(q) ||
        f.crop.tr.toLowerCase().includes(q) ||
        f.crop.en.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalArea = MOCK_FIELDS_LIST.reduce((s, f) => s + f.areaHa, 0);
  const avgHealth = Math.round(
    MOCK_FIELDS_LIST.reduce((s, f) => s + f.health, 0) / MOCK_FIELDS_LIST.length
  );

  const statusBadge = (status: MockFieldRow['status']) => {
    if (status === 'optimal')
      return {
        label: isTr ? 'Optimal' : 'Optimal',
        cls: 'border-[#c0d199]/35 bg-[#c0d199]/15 text-[#e6fdb0]',
      };
    if (status === 'watch')
      return {
        label: isTr ? 'İzleniyor' : 'Watch',
        cls: 'border-[#e5b668]/35 bg-[#e5b668]/15 text-[#ebd096]',
      };
    return {
      label: isTr ? 'Stres' : 'Stress',
      cls: 'border-[#d4705f]/40 bg-[#d4705f]/18 text-[#f4a598]',
    };
  };

  return (
    <div className="relative z-20 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pt-1 pb-4">
      {/* Header + Summary KPIs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-light tracking-[-0.02em] text-[#f1f0f0]">
            {isTr ? 'Tarla Envanteri & Parsel Sağlığı' : 'Field Inventory & Parcel Health'}
          </h1>
          <p className="text-[11.5px] text-[#f1f0f0]/55">
            {isTr
              ? `${MOCK_FIELDS_LIST.length} aktif parsel · Toplam ${totalArea} ha · Ortalama sağlık %${avgHealth}`
              : `${MOCK_FIELDS_LIST.length} active parcels · Total ${totalArea} ha · Mean health ${avgHealth}%`}
          </p>
        </div>

        <div className="glass-pill flex items-center gap-1 rounded-full p-1 text-[11px]">
          {(
            [
              ['all', isTr ? 'Tümü' : 'All'],
              ['optimal', 'Optimal'],
              ['watch', isTr ? 'İzleniyor' : 'Watch'],
              ['stress', isTr ? 'Stres' : 'Stress'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-full px-3 py-1 transition-all ${
                filter === key
                  ? 'bg-[#e6fdb0] font-semibold text-[#182014]'
                  : 'text-[#f1f0f0]/70 hover:text-[#f1f0f0]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* User-drawn Real Satellite Parcels */}
      {drawnParcels.length > 0 && (
        <section className="glass-card rounded-[20px] border-[#e6fdb0]/35 p-4">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-[12.5px] font-medium text-[#e6fdb0]">
              {isTr
                ? `Haritada Çizdiğiniz Parseller (${drawnParcels.length})`
                : `Your Drawn Satellite Parcels (${drawnParcels.length})`}
            </h2>
            <button
              type="button"
              onClick={onOpenRealMap}
              className="glass-pill rounded-full px-3 py-1 text-[10px] text-[#e6fdb0] hover:bg-[#e6fdb0] hover:text-[#182014]"
            >
              {isTr ? 'Gerçek Uyduda Aç' : 'Open Real Satellite'}
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {drawnParcels.map((dp) => (
              <div
                key={dp.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[11px]"
              >
                <span className="font-medium text-[#f1f0f0]">{dp.name}</span>
                <span className="text-[#e6fdb0] tabular-nums">
                  {dp.areaHa} ha ({Math.round(dp.areaHa * 10)} da)
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Parcel Cards Grid */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((item) => {
          const badge = statusBadge(item.status);
          return (
            <article
              key={item.id}
              className="glass-card flex flex-col justify-between gap-3 rounded-[20px] p-4 transition-colors hover:border-white/25"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-[14px] font-medium text-[#f1f0f0]">
                      {item.name[locale]}
                    </h2>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[9.5px] font-medium ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#f1f0f0]/55">
                    {item.crop[locale]} ·{' '}
                    <span className="tabular-nums">{item.areaHa} ha</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onInspectOnMap(item.linkedParcelId ?? 'north-field')
                  }
                  className="glass-pill flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] text-[#e6fdb0] transition-colors hover:bg-[#e6fdb0] hover:text-[#182014]"
                >
                  <MapPin className="h-3 w-3" />
                  {isTr ? 'Haritada Gör' : 'View Map'}
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              </div>

              {/* NDVI & Health Progress */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] tabular-nums">
                  <span className="flex items-center gap-1 text-[#f1f0f0]/65">
                    <Leaf className="h-3 w-3 text-[#c0d199]" />
                    NDVI {item.ndvi.toFixed(2)}
                  </span>
                  <span className="font-medium text-[#f1f0f0]">
                    %{item.health} {isTr ? 'Sağlık' : 'Health'}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${item.health}%`,
                      backgroundColor:
                        item.status === 'stress'
                          ? '#d4705f'
                          : item.status === 'watch'
                            ? '#e5b668'
                            : '#c0d199',
                    }}
                  />
                </div>
              </div>

              {/* Bottom Metadata */}
              <div className="grid grid-cols-2 gap-2 border-t border-white/10 pt-2.5 text-[10.5px]">
                <div className="flex items-center gap-1.5 text-[#f1f0f0]/75">
                  <Droplets className="h-3.5 w-3.5 text-[#8cc8e8]" />
                  <div>
                    <div className="text-[9.5px] text-[#f1f0f0]/45">
                      {isTr ? 'Toprak Nemi' : 'Soil Moisture'}
                    </div>
                    <div className="tabular-nums">
                      %{item.soilMoisture} · {item.irrigation[locale]}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-[#f1f0f0]/75">
                  <Tractor className="h-3.5 w-3.5 text-[#c0d199]" />
                  <div>
                    <div className="text-[9.5px] text-[#f1f0f0]/45">
                      {isTr ? 'Atanan Ekipman' : 'Assigned Fleet'}
                    </div>
                    <div className="truncate">{item.machine}</div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
