import React, { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Check, Download, Pencil, Trash2, Undo2 } from 'lucide-react';
import { MapLayer } from '../data/farmData';
import { Locale } from '../i18n';
import {
  computeGeodesicAreaHa,
  DrawnParcel,
  RegionConfig,
} from '../services/openData';

interface RealSatelliteMapProps {
  region: RegionConfig;
  layer: MapLayer;
  locale: Locale;
  drawnParcels: DrawnParcel[];
  onSaveParcel: (parcel: DrawnParcel) => void;
  onDeleteParcel: (id: string) => void;
}

export const RealSatelliteMap: React.FC<RealSatelliteMapProps> = ({
  region,
  layer,
  locale,
  drawnParcels,
  onSaveParcel,
  onDeleteParcel,
}) => {
  const isTr = locale === 'tr';
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [mapReady, setMapReady] = useState(false);

  const [isDrawing, setIsDrawing] = useState(false);
  const [draftPoints, setDraftPoints] = useState<[number, number][]>([]);
  const [parcelName, setParcelName] = useState('');
  const isDrawingRef = useRef(false);

  useEffect(() => {
    isDrawingRef.current = isDrawing;
    if (mapRef.current) {
      mapRef.current.getCanvas().style.cursor = isDrawing ? 'crosshair' : '';
    }
  }, [isDrawing]);

  // Initialize MapLibre GL with free keyless Esri World Imagery satellite tiles
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          'esri-satellite': {
            type: 'raster',
            tiles: [
              'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
            ],
            tileSize: 256,
            attribution: 'Esri World Imagery',
          },
        },
        layers: [
          {
            id: 'esri-satellite-layer',
            type: 'raster',
            source: 'esri-satellite',
            minzoom: 0,
            maxzoom: 19,
          },
        ],
      },
      center: [region.lon, region.lat],
      zoom: 13.4,
      pitch: 38,
      bearing: -12,
      attributionControl: false,
    });

    map.on('load', () => {
      map.addSource('saved-parcels', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
      map.addLayer({
        id: 'saved-parcels-fill',
        type: 'fill',
        source: 'saved-parcels',
        paint: {
          'fill-color': '#e6fdb0',
          'fill-opacity': 0.2,
        },
      });
      map.addLayer({
        id: 'saved-parcels-outline',
        type: 'line',
        source: 'saved-parcels',
        paint: {
          'line-color': '#ecfbac',
          'line-width': 2.5,
        },
      });

      map.addSource('draft-parcel', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
      map.addLayer({
        id: 'draft-parcel-fill',
        type: 'fill',
        source: 'draft-parcel',
        paint: {
          'fill-color': '#e5b668',
          'fill-opacity': 0.24,
        },
      });
      map.addLayer({
        id: 'draft-parcel-line',
        type: 'line',
        source: 'draft-parcel',
        paint: {
          'line-color': '#e6fdb0',
          'line-width': 2,
          'line-dasharray': [3, 2],
        },
      });
      map.addLayer({
        id: 'draft-parcel-pts',
        type: 'circle',
        source: 'draft-parcel',
        filter: ['==', '$type', 'Point'],
        paint: {
          'circle-radius': 5,
          'circle-color': '#e6fdb0',
          'circle-stroke-color': '#182014',
          'circle-stroke-width': 1.5,
        },
      });

      setMapReady(true);
    });

    map.on('click', (e: maplibregl.MapMouseEvent) => {
      if (!isDrawingRef.current) return;
      const pt: [number, number] = [
        Number(e.lngLat.lng.toFixed(6)),
        Number(e.lngLat.lat.toFixed(6)),
      ];
      setDraftPoints((prev) => [...prev, pt]);
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, []);

  // Fly to region on basin change
  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.flyTo({
      center: [region.lon, region.lat],
      zoom: 13.4,
      pitch: 38,
      duration: 1200,
    });
  }, [region.lat, region.lon]);

  // Sync saved parcels to MapLibre GeoJSON source
  useEffect(() => {
    if (!mapReady || !mapRef.current) return;
    const src = mapRef.current.getSource('saved-parcels') as
      | maplibregl.GeoJSONSource
      | undefined;
    if (!src) return;

    const features = drawnParcels.map((p) => ({
      type: 'Feature' as const,
      properties: { id: p.id, name: p.name, areaHa: p.areaHa },
      geometry: {
        type: 'Polygon' as const,
        coordinates: [[...p.coords, p.coords[0]]],
      },
    }));

    src.setData({ type: 'FeatureCollection', features });
  }, [drawnParcels, mapReady]);

  // Sync draft drawing vertices & preview polygon
  useEffect(() => {
    if (!mapReady || !mapRef.current) return;
    const src = mapRef.current.getSource('draft-parcel') as
      | maplibregl.GeoJSONSource
      | undefined;
    if (!src) return;

    const features: {
      type: 'Feature';
      properties: Record<string, unknown>;
      geometry:
        | { type: 'Point'; coordinates: [number, number] }
        | { type: 'LineString'; coordinates: [number, number][] }
        | { type: 'Polygon'; coordinates: [number, number][][] };
    }[] = draftPoints.map((pt, idx) => ({
      type: 'Feature',
      properties: { idx },
      geometry: { type: 'Point', coordinates: pt },
    }));

    if (draftPoints.length >= 2) {
      features.push({
        type: 'Feature',
        properties: {},
        geometry: { type: 'LineString', coordinates: draftPoints },
      });
    }
    if (draftPoints.length >= 3) {
      features.push({
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'Polygon',
          coordinates: [[...draftPoints, draftPoints[0]]],
        },
      });
    }

    src.setData({ type: 'FeatureCollection', features });
  }, [draftPoints, mapReady]);

  const draftAreaHa = computeGeodesicAreaHa(draftPoints);
  const draftAreaDa = Math.round(draftAreaHa * 10);

  const handleSave = () => {
    if (draftPoints.length < 3) return;
    const label =
      parcelName.trim() ||
      (isTr
        ? `Özel Parsel #${drawnParcels.length + 1}`
        : `Custom Parcel #${drawnParcels.length + 1}`);
    onSaveParcel({
      id: `drawn-${Date.now()}`,
      name: label,
      regionId: region.id,
      coords: draftPoints,
      areaHa: Math.max(0.1, draftAreaHa),
      createdAt: new Date().toISOString(),
    });
    setDraftPoints([]);
    setParcelName('');
    setIsDrawing(false);
  };

  const handleExportGeoJson = () => {
    const fc = {
      type: 'FeatureCollection' as const,
      features: drawnParcels.map((p) => ({
        type: 'Feature' as const,
        properties: {
          id: p.id,
          name: p.name,
          region: p.regionId,
          areaHa: p.areaHa,
          areaDecares: Math.round(p.areaHa * 10),
        },
        geometry: {
          type: 'Polygon' as const,
          coordinates: [[...p.coords, p.coords[0]]],
        },
      })),
    };
    const blob = new Blob([JSON.stringify(fc, null, 2)], {
      type: 'application/geo+json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tarla-parselleri-${region.id}.geojson`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const layerFilter =
    layer === 'ndvi'
      ? 'saturate(1.9) hue-rotate(18deg) contrast(1.15)'
      : layer === 'soil'
        ? 'sepia(0.65) hue-rotate(-24deg) saturate(1.4) brightness(0.86)'
        : 'saturate(1.02) contrast(1.04) brightness(0.92)';

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[22px] border border-white/15">
      <div
        ref={containerRef}
        className="h-full w-full transition-[filter] duration-500"
        style={{ filter: layerFilter }}
      />

      {/* Drawing Toolbar Overlay (bottom-left of map) */}
      <div className="pointer-events-auto absolute bottom-3 left-3 z-20 flex flex-wrap items-center gap-1.5">
        {!isDrawing ? (
          <button
            type="button"
            onClick={() => {
              setIsDrawing(true);
              setDraftPoints([]);
            }}
            className="flex items-center gap-1.5 rounded-full bg-[#e6fdb0] px-3 py-1.5 text-[11px] font-semibold text-[#182014] shadow-[0_0_16px_rgba(230,253,176,0.35)] transition-transform hover:scale-[1.03]"
          >
            <Pencil className="h-3.5 w-3.5" />
            {isTr ? '+ Parsel Çiz' : '+ Draw Field'}
          </button>
        ) : (
          <div className="glass-card flex flex-wrap items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px]">
            <span className="text-[#e6fdb0]">
              {draftPoints.length < 3
                ? isTr
                  ? `Haritada köşelere tıklayın (${draftPoints.length}/3+)`
                  : `Click vertices on map (${draftPoints.length}/3+)`
                : `${draftAreaHa} ha (${draftAreaDa} da)`}
            </span>

            {draftPoints.length >= 3 && (
              <input
                type="text"
                value={parcelName}
                onChange={(e) => setParcelName(e.target.value)}
                placeholder={isTr ? 'Parsel adı...' : 'Parcel name...'}
                className="w-28 rounded-full border border-white/15 bg-black/35 px-2.5 py-0.5 text-[10.5px] text-[#f1f0f0] focus:border-[#e6fdb0] focus:outline-none"
              />
            )}

            <button
              type="button"
              onClick={() => setDraftPoints((p) => p.slice(0, -1))}
              disabled={draftPoints.length === 0}
              aria-label="Undo vertex"
              className="rounded-full p-1 text-[#f1f0f0]/75 hover:bg-white/12 disabled:opacity-35"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={draftPoints.length < 3}
              className="flex items-center gap-1 rounded-full bg-[#e6fdb0] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#182014] disabled:opacity-40"
            >
              <Check className="h-3 w-3" />
              {isTr ? 'Kaydet' : 'Save'}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsDrawing(false);
                setDraftPoints([]);
              }}
              className="rounded-full px-2 py-0.5 text-[10.5px] text-[#f1f0f0]/65 hover:text-[#f1f0f0]"
            >
              {isTr ? 'İptal' : 'Cancel'}
            </button>
          </div>
        )}

        {drawnParcels.length > 0 && (
          <>
            <button
              type="button"
              onClick={handleExportGeoJson}
              className="glass-pill flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[10.5px] text-[#e6fdb0] hover:bg-white/15"
            >
              <Download className="h-3 w-3" />
              GeoJSON ({drawnParcels.length})
            </button>
            <button
              type="button"
              onClick={() =>
                onDeleteParcel(drawnParcels[drawnParcels.length - 1].id)
              }
              title={isTr ? 'Son çizilen parseli sil' : 'Delete last parcel'}
              className="glass-pill flex items-center gap-1 rounded-full px-2 py-1.5 text-[10.5px] text-[#f4a598] hover:bg-white/15"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};
