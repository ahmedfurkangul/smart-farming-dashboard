import React, { useEffect, useMemo, useState } from 'react';
import { AnalyticsOverlay } from './components/AnalyticsOverlay';
import { AnalyticsPage } from './components/AnalyticsPage';
import { BottomDock } from './components/BottomDock';
import { FarmersPage } from './components/FarmersPage';
import { FieldMapOverlay } from './components/FieldMapOverlay';
import { FieldsPage } from './components/FieldsPage';
import { LeftSidebar } from './components/LeftSidebar';
import { ReportsPage } from './components/ReportsPage';
import { TopNav } from './components/TopNav';
import { FIELD_PARCELS, FieldParcel, MapLayer } from './data/farmData';
import { Locale, TRANSLATIONS } from './i18n';
import {
  computeSolarWindow,
  DrawnParcel,
  fetchOpenMeteo,
  fetchOsmFarmlands,
  fetchUsgsTurkeyQuakes,
  fetchWorldBankTurkeyAgri,
  LiveWeatherData,
  OsmParcel,
  RegionId,
  TURKEY_REGIONS,
  UsgsQuakeAlert,
  WorldBankAgriData,
} from './services/openData';

const STORAGE_KEY = 'smart_farm_drawn_parcels_v1';

export const App: React.FC = () => {
  const [locale, setLocale] = useState<Locale>('tr');
  const [activeTab, setActiveTab] = useState('Live Map');
  const [showAlertsModal, setShowAlertsModal] = useState(false);
  const [regionId, setRegionId] = useState<RegionId>('konya');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFieldId, setSelectedFieldId] = useState<string>(
    FIELD_PARCELS[0].id
  );
  const [layer, setLayer] = useState<MapLayer>('satellite');
  const [zoom, setZoom] = useState(1.04);
  const [mapMode, setMapMode] = useState<'aerial' | 'satellite-real'>('aerial');
  const [drawnParcels, setDrawnParcels] = useState<DrawnParcel[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const handleSaveParcel = (parcel: DrawnParcel) => {
    setDrawnParcels((prev) => {
      const next = [...prev, parcel];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const handleDeleteParcel = (id: string) => {
    setDrawnParcels((prev) => {
      const next = prev.filter((p) => p.id !== id);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const [weather, setWeather] = useState<LiveWeatherData | null>(null);
  const [worldBank, setWorldBank] = useState<WorldBankAgriData | null>(null);
  const [quakes, setQuakes] = useState<UsgsQuakeAlert[]>([]);
  const [osmParcels, setOsmParcels] = useState<OsmParcel[]>([]);

  const region = useMemo(
    () => TURKEY_REGIONS.find((r) => r.id === regionId) ?? TURKEY_REGIONS[0],
    [regionId]
  );

  const solarWindow = useMemo(
    () => computeSolarWindow(region.lat, region.lon),
    [region.lat, region.lon]
  );

  const t = TRANSLATIONS[locale];

  useEffect(() => {
    document.title = t.pageTitle;
    document.documentElement.lang = locale;
  }, [locale, t.pageTitle]);

  useEffect(() => {
    let cancelled = false;
    fetchOpenMeteo(region.lat, region.lon)
      .then((d) => {
        if (!cancelled) setWeather(d);
      })
      .catch(() => {});

    fetchOsmFarmlands(region.lat, region.lon)
      .then((p) => {
        if (!cancelled) setOsmParcels(p);
      })
      .catch(() => {
        if (!cancelled) setOsmParcels([]);
      });

    return () => {
      cancelled = true;
    };
  }, [region.lat, region.lon]);

  useEffect(() => {
    fetchWorldBankTurkeyAgri()
      .then(setWorldBank)
      .catch(() => {});
    fetchUsgsTurkeyQuakes()
      .then(setQuakes)
      .catch(() => {});
  }, []);

  const parcels: FieldParcel[] = useMemo(() => {
    return FIELD_PARCELS.map((base, idx) => {
      const osm = osmParcels[idx];
      if (!osm) return base;
      return {
        ...base,
        areaHa: osm.areaHa,
      };
    });
  }, [osmParcels]);

  const selectedField =
    parcels.find((p) => p.id === selectedFieldId) ?? parcels[0];

  const liveSourcesCount =
    (weather ? 1 : 0) +
    (worldBank && worldBank.series.length > 0 ? 1 : 0) +
    (quakes.length > 0 ? 1 : 0) +
    (osmParcels.length > 0 ? 1 : 0);

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-[#0e1310] text-[#f1f0f0]">
      {/* Persistent Aerial Backdrop on sub-pages with deeper frosted blur */}
      {activeTab !== 'Live Map' && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0e140f]">
          <img
            src="./aerial-farm.jpg"
            alt=""
            className="h-full w-full scale-105 object-cover object-[50%_72%] opacity-40 blur-md"
          />
          <div className="absolute inset-0 bg-[#0b100d]/72" />
        </div>
      )}

      <TopNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        locale={locale}
        onLocaleChange={setLocale}
        region={region}
        onRegionChange={setRegionId}
        alertCount={quakes.length}
        onOpenAlerts={() => setShowAlertsModal(true)}
        liveSourcesCount={liveSourcesCount}
        t={t}
      />

      {activeTab === 'Live Map' && (
        <main className="relative z-10 flex min-h-0 flex-1 gap-3 px-4 pt-1 pb-3">
          <LeftSidebar field={selectedField} weather={weather} t={t} />

          <div className="relative flex min-h-0 min-w-0 flex-1 flex-col justify-between gap-2">
            <FieldMapOverlay
              parcels={parcels}
              selectedField={selectedField}
              onSelectField={(f) => setSelectedFieldId(f.id)}
              layer={layer}
              onLayerChange={setLayer}
              zoom={zoom}
              onZoomIn={() =>
                setZoom((z) => Math.min(1.45, +(z + 0.1).toFixed(2)))
              }
              onZoomOut={() =>
                setZoom((z) => Math.max(1.0, +(z - 0.1).toFixed(2)))
              }
              onResetZoom={() => setZoom(1.04)}
              searchQuery={searchQuery}
              weather={weather}
              locale={locale}
              osmActive={osmParcels.length > 0}
              region={region}
              mapMode={mapMode}
              onMapModeChange={setMapMode}
              drawnParcels={drawnParcels}
              onSaveParcel={handleSaveParcel}
              onDeleteParcel={handleDeleteParcel}
              t={t}
            />

            <BottomDock
              t={t}
              locale={locale}
              region={region}
              weather={weather}
              solarWindow={solarWindow}
              areaHa={selectedField.areaHa}
            />
          </div>
        </main>
      )}

      {activeTab === 'Fields' && (
        <FieldsPage
          locale={locale}
          searchQuery={searchQuery}
          drawnParcels={drawnParcels}
          onInspectOnMap={(parcelId) => {
            setSelectedFieldId(parcelId);
            setMapMode('aerial');
            setActiveTab('Live Map');
          }}
          onOpenRealMap={() => {
            setMapMode('satellite-real');
            setActiveTab('Live Map');
          }}
        />
      )}

      {activeTab === 'Analytics' && (
        <AnalyticsPage
          locale={locale}
          region={region}
          weather={weather}
          worldBank={worldBank}
          osmParcels={osmParcels}
          defaultAreaHa={selectedField.areaHa}
        />
      )}

      {activeTab === 'Reports' && (
        <ReportsPage locale={locale} region={region} weather={weather} />
      )}

      {activeTab === 'Farmers' && (
        <FarmersPage locale={locale} searchQuery={searchQuery} />
      )}

      {showAlertsModal && (
        <AnalyticsOverlay
          mode="Alerts"
          locale={locale}
          region={region}
          weather={weather}
          worldBank={worldBank}
          quakes={quakes}
          osmParcels={osmParcels}
          onClose={() => setShowAlertsModal(false)}
        />
      )}
    </div>
  );
};

export default App;
