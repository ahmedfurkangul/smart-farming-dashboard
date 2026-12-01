import React from 'react';
import {
  Compass,
  Droplets,
  Globe,
  Layers,
  Maximize2,
  Minus,
  Plus,
  Snowflake,
  Sun,
  Wind,
} from 'lucide-react';
import { FieldParcel, MapLayer } from '../data/farmData';
import { Locale, Translations } from '../i18n';
import {
  DrawnParcel,
  LiveWeatherData,
  RegionConfig,
  weatherCodeToLabel,
  windDegToCompass,
} from '../services/openData';
import { RealSatelliteMap } from './RealSatelliteMap';

interface FieldMapOverlayProps {
  parcels: FieldParcel[];
  selectedField: FieldParcel;
  onSelectField: (field: FieldParcel) => void;
  layer: MapLayer;
  onLayerChange: (layer: MapLayer) => void;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  searchQuery: string;
  weather: LiveWeatherData | null;
  locale: Locale;
  osmActive: boolean;
  region: RegionConfig;
  mapMode: 'aerial' | 'satellite-real';
  onMapModeChange: (m: 'aerial' | 'satellite-real') => void;
  drawnParcels: DrawnParcel[];
  onSaveParcel: (p: DrawnParcel) => void;
  onDeleteParcel: (id: string) => void;
  t: Translations;
}

const LAYER_META: {
  id: MapLayer;
  label: string;
  swatch: string;
}[] = [
  {
    id: 'satellite',
    label: 'Satellite',
    swatch:
      'radial-gradient(circle at 35% 35%, #7da657 0%, #3d5b2e 55%, #1d2d1a 100%)',
  },
  {
    id: 'ndvi',
    label: 'NDVI',
    swatch:
      'radial-gradient(circle at 30% 30%, #d4ff66 0%, #59c43b 48%, #216622 100%)',
  },
  {
    id: 'soil',
    label: 'Soil',
    swatch:
      'radial-gradient(circle at 35% 35%, #a86b42 0%, #6d3d23 55%, #371f14 100%)',
  },
];

export const FieldMapOverlay: React.FC<FieldMapOverlayProps> = ({
  parcels,
  selectedField,
  onSelectField,
  layer,
  onLayerChange,
  zoom,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  searchQuery,
  weather,
  locale,
  osmActive,
  region,
  mapMode,
  onMapModeChange,
  drawnParcels,
  onSaveParcel,
  onDeleteParcel,
  t,
}) => {
  const layerFilter =
    layer === 'ndvi'
      ? 'saturate(1.75) hue-rotate(16deg) contrast(1.12) brightness(0.95)'
      : layer === 'soil'
        ? 'sepia(0.62) hue-rotate(-24deg) saturate(1.45) contrast(1.08) brightness(0.84)'
        : 'saturate(0.96) contrast(1.05) brightness(0.88)';

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <>
      {/* Full-bleed Aerial Farmland Backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0e140f]">
        <div
          className="h-full w-full transition-transform duration-500 ease-out"
          style={{ transform: `scale(${zoom})` }}
        >
          <img
            src="./aerial-farm.jpg"
            alt="Aerial view of agricultural patchwork farmland and river"
            className="h-full w-full object-cover object-[50%_72%] transition-[filter] duration-500"
            style={{ filter: layerFilter }}
          />
        </div>

        {/* Layer tint wash for NDVI / Soil modes */}
        {layer === 'ndvi' && (
          <div
            className="absolute inset-0 mix-blend-color transition-opacity duration-500"
            style={{
              background:
                'radial-gradient(circle at 55% 45%, rgba(164,255,82,0.35), rgba(32,120,44,0.45))',
            }}
          />
        )}
        {layer === 'soil' && (
          <div
            className="absolute inset-0 mix-blend-multiply transition-opacity duration-500"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(160,92,48,0.28), rgba(40,22,12,0.52))',
            }}
          />
        )}

        {/* Drifting translucent atmospheric mist layers */}
        <div
          className="animate-drift-slow absolute -top-12 left-[24%] h-[42vh] w-[48vw] rounded-full opacity-40 blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(240,246,244,0.52) 0%, rgba(220,232,228,0.18) 45%, transparent 72%)',
          }}
        />
        <div
          className="animate-drift-reverse absolute -right-12 bottom-[6%] h-[44vh] w-[42vw] rounded-full opacity-45 blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(242,248,245,0.56) 0%, rgba(210,224,220,0.18) 48%, transparent 75%)',
          }}
        />

        {/* Edge vignette scrims for HUD card legibility */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(10,15,12,0.68) 0%, rgba(10,15,12,0.24) 30%, rgba(10,15,12,0.04) 55%, rgba(10,15,12,0.28) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(10,15,12,0.45) 0%, rgba(10,15,12,0.0) 18%, rgba(10,15,12,0.0) 64%, rgba(10,15,12,0.62) 100%)',
          }}
        />
      </div>

      {/* Interactive Field Polygons & Callout Layer */}
      <div className="relative z-10 min-h-0 flex-1 overflow-hidden">
        {/* Field Management Heading + Mode Toggle + Live Open-Meteo Weather Pills */}
        <div className="pointer-events-auto absolute top-1 left-3 z-20">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[20px] font-light tracking-[-0.02em] text-[#f1f0f0] drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)]">
              {t.fieldManagement}
            </h1>

            {/* Aerial Concept vs Real MapLibre Satellite Switcher */}
            <div className="glass-pill flex items-center gap-0.5 rounded-full p-0.5 text-[10px]">
              <button
                type="button"
                aria-pressed={mapMode === 'aerial'}
                onClick={() => onMapModeChange('aerial')}
                className={`flex items-center gap-1 rounded-full px-2.5 py-1 transition-all ${
                  mapMode === 'aerial'
                    ? 'bg-[#e6fdb0] font-semibold text-[#182014]'
                    : 'text-[#f1f0f0]/70 hover:text-[#f1f0f0]'
                }`}
              >
                <Layers className="h-3 w-3" />
                {locale === 'tr' ? 'Hava Görünümü' : 'Aerial HUD'}
              </button>
              <button
                type="button"
                aria-pressed={mapMode === 'satellite-real'}
                onClick={() => onMapModeChange('satellite-real')}
                className={`flex items-center gap-1 rounded-full px-2.5 py-1 transition-all ${
                  mapMode === 'satellite-real'
                    ? 'bg-[#e6fdb0] font-semibold text-[#182014]'
                    : 'text-[#f1f0f0]/70 hover:text-[#f1f0f0]'
                }`}
              >
                <Globe className="h-3 w-3" />
                {locale === 'tr' ? 'Gerçek Uydu (Çizim)' : 'Real Satellite'}
              </button>
            </div>

            {osmActive && (
              <span className="rounded-full border border-[#e6fdb0]/35 bg-[#e6fdb0]/12 px-2 py-0.5 text-[9.5px] font-medium text-[#e6fdb0]">
                OSM Live
              </span>
            )}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <div className="glass-pill flex items-center gap-2 rounded-full px-3 py-1.5">
              <Sun className="h-3.5 w-3.5 text-[#f2d06b]" />
              <div className="leading-tight">
                <div className="text-[11px] font-medium text-[#f1f0f0] tabular-nums">
                  {weather ? weather.tempC : selectedField.tempC}°
                </div>
                <div className="text-[9.5px] text-[#f1f0f0]/55">
                  {weather
                    ? weatherCodeToLabel(weather.weatherCode, locale)
                    : t.clearSky}
                </div>
              </div>
            </div>

            <div className="glass-pill flex items-center gap-2 rounded-full px-3 py-1.5">
              <Wind className="h-3.5 w-3.5 text-[#c0d199]" />
              <div className="leading-tight">
                <div className="text-[11px] font-medium text-[#f1f0f0] tabular-nums">
                  {weather ? weather.windKmh : 12}km/h
                </div>
                <div className="text-[9.5px] text-[#f1f0f0]/55">
                  {weather
                    ? windDegToCompass(weather.windDirDeg, locale)
                    : t.windDir}
                </div>
              </div>
            </div>

            <div className="glass-pill flex items-center gap-2 rounded-full px-3 py-1.5">
              <Droplets className="h-3.5 w-3.5 text-[#8cc8e8]" />
              <div className="leading-tight">
                <div className="text-[11px] font-medium text-[#f1f0f0] tabular-nums">
                  {weather ? weather.humidity : selectedField.humidity}%
                </div>
                <div className="text-[9.5px] text-[#f1f0f0]/55">
                  {t.humidityLabel}
                </div>
              </div>
            </div>

            {weather?.frostAlert.hasFrostRisk && (
              <div className="glass-pill flex items-center gap-1.5 rounded-full border-[#8cc8e8]/45 bg-[#1a2b36]/80 px-3 py-1.5 text-[10.5px] text-[#bfe3f7] tabular-nums">
                <Snowflake className="h-3.5 w-3.5 text-[#8cc8e8]" />
                <span>
                  {locale === 'tr'
                    ? `Don Riski ${weather.frostAlert.minTemp48h}°C`
                    : `Frost ${weather.frostAlert.minTemp48h}°C`}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Real MapLibre Interactive Satellite View OR Cinematic Aerial SVG Polygons */}
        {mapMode === 'satellite-real' ? (
          <RealSatelliteMap
            region={region}
            layer={layer}
            locale={locale}
            drawnParcels={drawnParcels}
            onSaveParcel={onSaveParcel}
            onDeleteParcel={onDeleteParcel}
          />
        ) : (
        <svg
          viewBox="0 0 1000 600"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
        >
          {parcels.map((parcel) => {
            const isSelected = parcel.id === selectedField.id;
            const localizedName = t.fields[parcel.id]?.name ?? parcel.name;
            const matchesSearch =
              searchQuery.trim().length > 0 &&
              (localizedName
                .toLowerCase()
                .includes(searchQuery.trim().toLowerCase()) ||
                parcel.name
                  .toLowerCase()
                  .includes(searchQuery.trim().toLowerCase()));

            return (
              <g
                key={parcel.id}
                onClick={() => onSelectField(parcel)}
                className="cursor-pointer"
              >
                <polygon
                  points={parcel.polygon}
                  fill={
                    isSelected
                      ? 'rgba(230, 253, 176, 0.16)'
                      : matchesSearch
                        ? 'rgba(230, 253, 176, 0.12)'
                        : 'rgba(230, 253, 176, 0.03)'
                  }
                  stroke={
                    isSelected || matchesSearch
                      ? '#ecfbac'
                      : 'rgba(236, 251, 172, 0.25)'
                  }
                  strokeWidth={isSelected ? 2.4 : 1.1}
                  strokeLinejoin="round"
                  className={
                    isSelected
                      ? 'animate-polygon-glow transition-all duration-300'
                      : 'transition-all duration-300 hover:fill-[rgba(230,253,176,0.12)] hover:stroke-[rgba(236,251,172,0.7)]'
                  }
                />

                {/* Pulsing radar pin on selected parcel */}
                {isSelected && (
                  <g transform={`translate(${parcel.pin.x}, ${parcel.pin.y})`}>
                    <circle
                      r="30"
                      fill="rgba(236, 251, 172, 0.16)"
                      className="animate-radar"
                    />
                    <circle r="22" fill="rgba(255, 255, 255, 0.14)" />
                    <circle
                      r="11"
                      fill="rgba(255, 255, 255, 0.92)"
                      stroke="rgba(230, 253, 176, 0.8)"
                      strokeWidth="2"
                    />
                    <circle r="3.4" fill="#2c3a25" />

                    {/* Floating callout pill */}
                    <g
                      transform={`translate(${parcel.calloutOffset.dx}, ${parcel.calloutOffset.dy})`}
                    >
                      <rect
                        x="0"
                        y="0"
                        width="168"
                        height="44"
                        rx="22"
                        fill="rgba(28, 33, 30, 0.80)"
                        stroke="rgba(255, 255, 255, 0.20)"
                        strokeWidth="1"
                      />
                      <circle
                        cx="22"
                        cy="22"
                        r="13"
                        fill="rgba(192, 209, 153, 0.16)"
                        stroke="rgba(192, 209, 153, 0.35)"
                        strokeWidth="1"
                      />
                      {/* Leaf glyph */}
                      <path
                        d="M19 25 C19 20, 24 18, 26 18 C26 22, 23 26, 19 25 Z"
                        fill="#e6fdb0"
                      />
                      <text
                        x="42"
                        y="19"
                        fill="#f1f0f0"
                        fontSize="11.5"
                        fontWeight="500"
                      >
                        {localizedName}
                      </text>
                      <text
                        x="42"
                        y="33"
                        fill="rgba(241,240,240,0.68)"
                        fontSize="9.5"
                      >
                        {parcel.health}% {t.healthWord}
                      </text>
                      <text
                        x="104"
                        y="33"
                        fill="#e6fdb0"
                        fontSize="9.5"
                        fontWeight="500"
                      >
                        {parcel.delta}
                      </text>
                      <path
                        d="M150 18 L154 22 L150 26"
                        fill="none"
                        stroke="rgba(241,240,240,0.6)"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
        )}

        {/* Right-edge Vertical Layer Switcher (Satellite / NDVI / Soil) */}
        <div className="pointer-events-auto absolute top-2 right-0 z-20 flex flex-col gap-1.5">
          {LAYER_META.map((item) => {
            const active = layer === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => onLayerChange(item.id)}
                className={`glass-pill flex items-center gap-2 rounded-full py-1 pr-3 pl-1 text-[11px] transition-all ${
                  active
                    ? 'border-[#e6fdb0]/55 bg-white/16 text-[#f1f0f0]'
                    : 'text-[#f1f0f0]/70 hover:bg-white/10 hover:text-[#f1f0f0]'
                }`}
              >
                <span
                  className={`h-6 w-6 rounded-full border ${
                    active ? 'border-[#e6fdb0]' : 'border-white/25'
                  }`}
                  style={{ background: item.swatch }}
                />
                <span>{t.layers[item.id]}</span>
              </button>
            );
          })}
        </div>

        {/* Right-edge Vertical Zoom / Compass / Fullscreen Controls */}
        <div className="glass-pill pointer-events-auto absolute right-0 bottom-3 z-20 flex flex-col items-center gap-1 rounded-full p-1.5">
          <button
            type="button"
            onClick={onResetZoom}
            aria-label="Reset map orientation and zoom"
            title="Reset view"
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#f1f0f0]/75 transition-colors hover:bg-white/12 hover:text-[#e6fdb0]"
          >
            <Compass className="h-3.5 w-3.5" />
          </button>
          <div className="h-px w-4 bg-white/10" />
          <button
            type="button"
            onClick={onZoomIn}
            aria-label="Zoom in"
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#f1f0f0]/75 transition-colors hover:bg-white/12 hover:text-[#f1f0f0]"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onZoomOut}
            aria-label="Zoom out"
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#f1f0f0]/75 transition-colors hover:bg-white/12 hover:text-[#f1f0f0]"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <div className="h-px w-4 bg-white/10" />
          <button
            type="button"
            onClick={handleFullscreen}
            aria-label="Toggle fullscreen"
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#f1f0f0]/75 transition-colors hover:bg-white/12 hover:text-[#f1f0f0]"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </>
  );
};
