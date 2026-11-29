import React from 'react';
import { Download, FileText, Wind } from 'lucide-react';
import { MOCK_REPORTS, MockReportItem } from '../data/subPagesData';
import { Locale } from '../i18n';
import {
  LiveWeatherData,
  RegionConfig,
  TURKEY_REGIONS,
} from '../services/openData';

interface ReportsPageProps {
  locale: Locale;
  region: RegionConfig;
  weather: LiveWeatherData | null;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({
  locale,
  region,
  weather,
}) => {
  const isTr = locale === 'tr';

  const handleDownload = (item: MockReportItem) => {
    const payload = {
      id: item.id,
      title: item.title[locale],
      region: region.name[locale],
      crop: region.crop[locale],
      date: item.date,
      summary: item.summary[locale],
      metrics: item.metrics.map((m) => ({
        label: m.label[locale],
        value: m.value,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.id}-${region.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative z-20 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pt-1 pb-4">
      <div>
        <h1 className="text-[20px] font-light tracking-[-0.02em] text-[#f1f0f0]">
          {isTr
            ? 'Raporlar, TÜİK Kıyaslama & Windy Rüzgar Haritası'
            : 'Reports, TÜİK Benchmarks & Windy Map'}
        </h1>
        <p className="text-[11.5px] text-[#f1f0f0]/55">
          {region.name[locale]} · {region.crop[locale]}
        </p>
      </div>

      {/* Top Split: Windy Live Map + TÜİK 3 Basins */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.6fr_1fr]">
        <section className="glass-card overflow-hidden rounded-[20px]">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-[11.5px]">
            <span className="flex items-center gap-1.5 font-medium text-[#f1f0f0]">
              <Wind className="h-3.5 w-3.5 text-[#e6fdb0]" />
              Windy.com —{' '}
              {isTr
                ? `${region.name.tr} Canlı Rüzgar & Sürüklenme`
                : `${region.name.en} Live Wind & Drift`}
            </span>
            <span className="text-[#e6fdb0] tabular-nums">
              {weather ? `${weather.windKmh} km/h` : '12 km/h'}
            </span>
          </div>
          <iframe
            title="Windy Live Weather Map"
            src={`https://embed.windy.com/embed.html?type=map&location=coordinates&metricRain=mm&metricTemp=%C2%B0C&metricWind=km/h&zoom=8&overlay=wind&product=ecmwf&level=surface&lat=${region.lat}&lon=${region.lon}`}
            className="h-[250px] w-full border-0"
            loading="lazy"
          />
        </section>

        <section className="glass-card flex flex-col justify-between gap-2.5 rounded-[20px] p-4">
          <div className="text-[12.5px] font-medium text-[#f1f0f0]">
            {isTr ? 'TÜİK 2024 Bölgesel Verim Referansı' : 'TÜİK 2024 Regional Yield Benchmark'}
          </div>
          <div className="flex flex-1 flex-col justify-between gap-2">
            {TURKEY_REGIONS.map((r) => (
              <div
                key={r.id}
                className={`rounded-2xl border px-3.5 py-2.5 ${
                  r.id === region.id
                    ? 'border-[#e6fdb0]/45 bg-[#e6fdb0]/10'
                    : 'border-white/10 bg-white/4'
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-medium text-[#f1f0f0]">
                    {r.name[locale]} · {r.crop[locale]}
                  </span>
                  <span className="text-[#e6fdb0] tabular-nums">
                    {r.tuikYieldKgPerHa.toLocaleString(
                      isTr ? 'tr-TR' : 'en-US'
                    )}{' '}
                    kg/ha
                  </span>
                </div>
                <div className="mt-0.5 text-[10px] text-[#f1f0f0]/50">
                  {r.tuikSourceNote[locale]}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Report Archive Cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {MOCK_REPORTS.map((rep) => (
          <article
            key={rep.id}
            className="glass-card flex flex-col justify-between gap-2.5 rounded-[20px] p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#e6fdb0]/12 text-[#e6fdb0]">
                  <FileText className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-[13px] font-medium text-[#f1f0f0]">
                    {rep.title[locale]}
                  </h2>
                  <div className="text-[10px] text-[#f1f0f0]/50 tabular-nums">
                    {rep.category[locale]} · {rep.date} · {rep.size}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleDownload(rep)}
                className="glass-pill flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] text-[#e6fdb0] transition-colors hover:bg-[#e6fdb0] hover:text-[#182014]"
              >
                <Download className="h-3 w-3" />
                JSON
              </button>
            </div>

            <p className="text-[11px] leading-relaxed text-[#f1f0f0]/72">
              {rep.summary[locale]}
            </p>

            <div className="flex items-center gap-4 border-t border-white/10 pt-2 text-[10.5px] tabular-nums">
              {rep.metrics.map((m) => (
                <div key={m.label.en}>
                  <span className="text-[#f1f0f0]/45">{m.label[locale]}: </span>
                  <span className="font-medium text-[#e6fdb0]">{m.value}</span>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
