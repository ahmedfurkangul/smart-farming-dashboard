import React from 'react';
import { Bell, MapPin, Search, Wifi } from 'lucide-react';
import { Locale, Translations } from '../i18n';
import { RegionConfig, RegionId, TURKEY_REGIONS } from '../services/openData';

interface TopNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  region: RegionConfig;
  onRegionChange: (id: RegionId) => void;
  alertCount: number;
  onOpenAlerts: () => void;
  liveSourcesCount: number;
  t: Translations;
}

const NAV_TAB_KEYS = ['Live Map', 'Fields', 'Analytics', 'Reports', 'Farmers'];

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  locale,
  onLocaleChange,
  region,
  onRegionChange,
  alertCount,
  onOpenAlerts,
  liveSourcesCount,
  t,
}) => {
  return (
    <header className="relative z-30 flex items-center justify-between gap-2 px-4 pt-3 pb-1.5">
      {/* Left: Brand sunburst logo + pill nav */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onTabChange('Live Map')}
          aria-label={t.pageTitle}
          className="glass-pill flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/15"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            {Array.from({ length: 8 }).map((_, i) => (
              <ellipse
                key={i}
                cx="12"
                cy="6.2"
                rx="1.65"
                ry="3.6"
                fill="#e6fdb0"
                transform={`rotate(${i * 45} 12 12)`}
              />
            ))}
            <circle cx="12" cy="12" r="2.2" fill="#232824" />
          </svg>
        </button>

        <nav
          aria-label="Primary navigation"
          className="glass-pill flex items-center gap-0.5 rounded-full p-1"
        >
          {NAV_TAB_KEYS.map((tabKey) => {
            const isActive = activeTab === tabKey;
            return (
              <button
                key={tabKey}
                type="button"
                onClick={() => onTabChange(tabKey)}
                className={`rounded-full px-3 py-1.5 text-[11.5px] font-medium tracking-[-0.01em] whitespace-nowrap transition-all duration-150 ${
                  isActive
                    ? 'glass-pill-active text-[#f1f0f0]'
                    : 'text-[#f1f0f0]/65 hover:text-[#f1f0f0]'
                }`}
              >
                {t.navTabs[tabKey]}
              </button>
            );
          })}
        </nav>

        {/* Turkey Agricultural Region Selector */}
        <div className="glass-pill hidden items-center gap-1.5 rounded-full px-2.5 py-1 xl:flex">
          <MapPin className="h-3 w-3 text-[#e6fdb0]" />
          <select
            aria-label={locale === 'tr' ? 'Tarım Havzası' : 'Agricultural Basin'}
            value={region.id}
            onChange={(e) => onRegionChange(e.target.value as RegionId)}
            className="cursor-pointer bg-transparent text-[11px] font-medium text-[#f1f0f0] focus:outline-none"
          >
            {TURKEY_REGIONS.map((r) => (
              <option key={r.id} value={r.id} className="bg-[#1b201c] text-[#f1f0f0]">
                {r.name[locale]} · {r.crop[locale]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Right: Search + TR/EN + Live API indicator + USGS Alerts + Avatar */}
      <div className="flex items-center gap-1.5">
        <label className="glass-pill relative flex h-9 w-36 items-center rounded-full px-3 transition-all focus-within:w-44 focus-within:border-[#e6fdb0]/40 sm:w-44">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full bg-transparent pr-5 text-[11.5px] text-[#f1f0f0] placeholder:text-[#f1f0f0]/45 focus:outline-none"
          />
          <Search className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[#f1f0f0]/55" />
        </label>

        <div
          role="group"
          aria-label="Language"
          className="glass-pill flex h-9 items-center rounded-full p-0.5 text-[10.5px] font-medium"
        >
          {(['tr', 'en'] as Locale[]).map((code) => {
            const active = locale === code;
            return (
              <button
                key={code}
                type="button"
                aria-pressed={active}
                onClick={() => onLocaleChange(code)}
                className={`rounded-full px-2 py-1 uppercase transition-all ${
                  active
                    ? 'bg-[#e6fdb0] font-semibold text-[#182014]'
                    : 'text-[#f1f0f0]/65 hover:text-[#f1f0f0]'
                }`}
              >
                {code}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onTabChange('Analytics')}
          aria-label="Open data sources status"
          title={
            locale === 'tr'
              ? `${liveSourcesCount}/4 canlı açık veri API bağlı (Open-Meteo, OSM, World Bank, USGS)`
              : `${liveSourcesCount}/4 live open-data APIs connected`
          }
          className="glass-pill flex h-9 items-center gap-1.5 rounded-full px-2.5 text-[10.5px] text-[#e6fdb0] transition-colors hover:bg-white/12"
        >
          <Wifi className="h-3.5 w-3.5" />
          <span className="hidden tabular-nums sm:inline">
            {liveSourcesCount}/4 API
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenAlerts}
          aria-label="USGS Seismic & Field Alerts"
          title={
            locale === 'tr'
              ? `USGS Türkiye Deprem / Altyapı Akışı (${alertCount})`
              : `USGS Turkey Seismic Alerts (${alertCount})`
          }
          className="glass-pill relative flex h-9 w-9 items-center justify-center rounded-full text-[#f1f0f0]/75 transition-colors hover:text-[#f1f0f0]"
        >
          <Bell className="h-3.5 w-3.5" />
          {alertCount > 0 && (
            <span className="absolute top-1.5 right-2 flex h-2 w-2 rounded-full bg-[#e6fdb0]" />
          )}
        </button>

        <div
          title="Farm Operations Lead"
          className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-white/25 bg-gradient-to-br from-[#4d5d48] to-[#232b24] text-[11px] font-medium text-[#e6fdb0]"
        >
          SH
        </div>
      </div>
    </header>
  );
};
