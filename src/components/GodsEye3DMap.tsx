import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import {
  ComboPlan,
  MODE_META,
  NODES,
  NearbyGem,
  RouteLeg,
} from '../data/dubaiTransit';
import { LatLng } from '../utils/geo';

maplibregl.setWorkerUrl(workerUrl);

export type CameraMode = 'follow' | 'leg' | 'overview';

interface GodsEye3DMapProps {
  combo: ComboPlan;
  direction: 'go' | 'return';
  legs: RouteLeg[];
  activeLegIndex: number;
  selectedGem: NearbyGem | null;
  cameraMode: CameraMode;
  cameraNonce: number;
  pitch3D: boolean;
  userCoords: LatLng | null;
  userHeadingDeg: number | null;
  userAccuracyM: number | null;
  isWithinDubai: boolean;
  onSelectLeg: (legIndex: number) => void;
  onSelectGem: (gem: NearbyGem) => void;
}

function getViewportPadding(): maplibregl.PaddingOptions {
  if (typeof window !== 'undefined' && window.innerWidth >= 768) {
    return { left: 405, top: 76, right: 64, bottom: 56 };
  }
  return { left: 58, top: 78, right: 62, bottom: 186 };
}

function buildRouteGeoJSON(legs: RouteLeg[], activeLegIndex: number) {
  const features = legs.map((leg, idx) => {
    const ids = [leg.fromId, ...(leg.viaIds ?? []), leg.toId];
    const coordinates = ids.map((id) => [NODES[id].coords.lng, NODES[id].coords.lat]);
    return {
      type: 'Feature' as const,
      properties: {
        id: leg.id,
        legIndex: idx,
        color: MODE_META[leg.mode].color,
        isActive: idx === activeLegIndex ? 1 : 0,
        isCompleted: idx < activeLegIndex ? 1 : 0,
        isWalk: leg.mode === 'walk' ? 1 : 0,
      },
      geometry: {
        type: 'LineString' as const,
        coordinates,
      },
    };
  });

  return {
    type: 'FeatureCollection' as const,
    features,
  };
}

function buildGemsGeoJSON(gems: NearbyGem[], selectedGem: NearbyGem | null) {
  const features = gems.map((gem) => {
    const from = NODES[gem.fromNodeId].coords;
    const to = NODES[gem.nodeId].coords;
    return {
      type: 'Feature' as const,
      properties: {
        id: gem.id,
        isSelected: selectedGem?.id === gem.id ? 1 : 0,
      },
      geometry: {
        type: 'LineString' as const,
        coordinates: [
          [from.lng, from.lat],
          [to.lng, to.lat],
        ],
      },
    };
  });

  return {
    type: 'FeatureCollection' as const,
    features,
  };
}

export const GodsEye3DMap: React.FC<GodsEye3DMapProps> = ({
  combo,
  direction,
  legs,
  activeLegIndex,
  selectedGem,
  cameraMode,
  cameraNonce,
  pitch3D,
  userCoords,
  userHeadingDeg,
  isWithinDubai,
  onSelectLeg,
  onSelectGem,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const mapLoadedRef = useRef<boolean>(false);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const gpsMarkerRef = useRef<maplibregl.Marker | null>(null);
  const gpsConeRef = useRef<HTMLDivElement | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(12.2);

  const routeData = useMemo(
    () => buildRouteGeoJSON(legs, activeLegIndex),
    [legs, activeLegIndex]
  );
  const gemData = useMemo(
    () => buildGemsGeoJSON(combo.nearbyGems, selectedGem),
    [combo.nearbyGems, selectedGem]
  );

  // Initialize MapLibre GL JS with OpenFreeMap Fiord + 3D Buildings (God's-Eye decluttered style)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = new maplibregl.Map({
      container,
      style: 'https://tiles.openfreemap.org/styles/fiord',
      center: [55.31, 25.25],
      zoom: 12.2,
      pitch: 56,
      bearing: -18,
      attributionControl: false,
    });

    mapRef.current = map;

    map.addControl(
      new maplibregl.AttributionControl({ compact: true }),
      'bottom-right'
    );

    map.on('zoomend', () => {
      setZoomLevel(map.getZoom());
    });

    map.on('style.load', () => {
      mapLoadedRef.current = true;
      const style = map.getStyle();
      const layers = style?.layers ?? [];

      // 1. Declutter Google-Maps-style POI/shop/house noise; keep subtle neighborhood/road orientation
      let firstSymbolLayerId: string | undefined;
      for (const layer of layers) {
        const id = layer.id.toLowerCase();
        const srcLayer =
          'source-layer' in layer && typeof layer['source-layer'] === 'string'
            ? layer['source-layer'].toLowerCase()
            : '';

        if (
          id.includes('poi') ||
          srcLayer === 'poi' ||
          id.includes('housenumber') ||
          id.includes('aerodrome') ||
          id.includes('building-3d') ||
          id.includes('building_3d')
        ) {
          if (map.getLayer(layer.id)) {
            map.setLayoutProperty(layer.id, 'visibility', 'none');
          }
          continue;
        }

        if (layer.type === 'symbol') {
          if (!firstSymbolLayerId) firstSymbolLayerId = layer.id;
          try {
            map.setPaintProperty(layer.id, 'text-opacity', 0.45);
            map.setPaintProperty(layer.id, 'icon-opacity', 0.25);
          } catch {
            // Some symbol layers have no text/icon opacity
          }
        }
      }

      // 2. Ensure OpenFreeMap vector source is available for 3D buildings
      const sources = style?.sources ?? {};
      let buildingSourceId = Object.keys(sources).find((k) => {
        const s = sources[k];
        return s && s.type === 'vector';
      });
      if (!buildingSourceId) {
        buildingSourceId = 'openfreemap-planet';
        map.addSource(buildingSourceId, {
          type: 'vector',
          url: 'https://tiles.openfreemap.org/planet',
        });
      }

      // 3. Add God's-Eye obsidian-cyan 3D extruded buildings
      if (!map.getLayer('godseye-3d-buildings')) {
        map.addLayer(
          {
            id: 'godseye-3d-buildings',
            source: buildingSourceId,
            'source-layer': 'building',
            type: 'fill-extrusion',
            minzoom: 12.5,
            paint: {
              'fill-extrusion-color': [
                'interpolate',
                ['linear'],
                ['coalesce', ['get', 'render_height'], 8],
                0,
                '#0d1829',
                35,
                '#142a46',
                90,
                '#1c446e',
                200,
                '#266899',
              ],
              'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 6],
              'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
              'fill-extrusion-opacity': 0.82,
            },
          },
          firstSymbolLayerId
        );
      }

      // 4. Route & Gem GeoJSON sources + glowing layers
      map.addSource('active-route', {
        type: 'geojson',
        data: routeData as GeoJSON.FeatureCollection,
      });

      map.addSource('nearby-gems', {
        type: 'geojson',
        data: gemData as GeoJSON.FeatureCollection,
      });

      map.addLayer({
        id: 'gem-spurs-line',
        type: 'line',
        source: 'nearby-gems',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#2dd4bf',
          'line-width': ['case', ['==', ['get', 'isSelected'], 1], 4, 2.2],
          'line-dasharray': [2, 2],
          'line-opacity': ['case', ['==', ['get', 'isSelected'], 1], 0.95, 0.55],
        },
      });

      map.addLayer({
        id: 'route-bloom',
        type: 'line',
        source: 'active-route',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': ['get', 'color'],
          'line-width': ['case', ['==', ['get', 'isActive'], 1], 14, 7],
          'line-blur': 6,
          'line-opacity': ['case', ['==', ['get', 'isActive'], 1], 0.55, 0.22],
        },
      });

      map.addLayer({
        id: 'route-core',
        type: 'line',
        source: 'active-route',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': ['get', 'color'],
          'line-width': ['case', ['==', ['get', 'isActive'], 1], 5.5, 3.2],
          'line-opacity': [
            'case',
            ['==', ['get', 'isActive'], 1],
            1,
            ['==', ['get', 'isCompleted'], 1],
            0.35,
            0.78,
          ],
        },
      });

      map.addLayer({
        id: 'route-active-flow',
        type: 'line',
        source: 'active-route',
        filter: ['==', ['get', 'isActive'], 1],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#ffffff',
          'line-width': 2.2,
          'line-dasharray': [1.5, 2.5],
          'line-opacity': 0.85,
        },
      });
    });

    const handleResize = () => map.resize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      mapLoadedRef.current = false;
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      gpsMarkerRef.current?.remove();
      gpsMarkerRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update GeoJSON sources when route or gem selection changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoadedRef.current) return;
    const routeSrc = map.getSource('active-route') as maplibregl.GeoJSONSource | undefined;
    if (routeSrc) routeSrc.setData(routeData as GeoJSON.FeatureCollection);
    const gemSrc = map.getSource('nearby-gems') as maplibregl.GeoJSONSource | undefined;
    if (gemSrc) gemSrc.setData(gemData as GeoJSON.FeatureCollection);
  }, [routeData, gemData]);

  // Update clean, non-congested tactical Markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    const stop1Id = combo.targetNodeIds[0];
    const stop2Id = combo.targetNodeIds[1];
    const activeLeg = legs[activeLegIndex] ?? legs[0];
    const nextStopId = activeLeg?.toId;

    const seen = new Map<
      string,
      { legIndex: number; kind: 'start' | 'next' | 'stop1' | 'stop2' | 'via' }
    >();

    legs.forEach((leg, idx) => {
      if (idx === 0 && !seen.has(leg.fromId)) {
        const k =
          leg.fromId === stop1Id
            ? 'stop1'
            : leg.fromId === stop2Id
            ? 'stop2'
            : 'start';
        seen.set(leg.fromId, { legIndex: 0, kind: k });
      }

      const existing = seen.get(leg.toId);
      let kind: 'start' | 'next' | 'stop1' | 'stop2' | 'via' = existing?.kind ?? 'via';
      if (leg.toId === stop1Id) kind = 'stop1';
      else if (leg.toId === stop2Id) kind = 'stop2';
      else if (leg.toId === nextStopId) kind = 'next';

      seen.set(leg.toId, { legIndex: existing?.legIndex ?? idx, kind });
    });

    seen.forEach((meta, nodeId) => {
      const node = NODES[nodeId];
      const el = document.createElement('button');
      el.type = 'button';

      const showLabel =
        meta.kind === 'stop1' ||
        meta.kind === 'stop2' ||
        meta.kind === 'next' ||
        (meta.kind === 'start' && activeLegIndex === 0);

      if (showLabel) {
        const prefix =
          meta.kind === 'stop1'
            ? '① '
            : meta.kind === 'stop2'
            ? '② '
            : meta.kind === 'next'
            ? 'NEXT • '
            : '';
        el.className = `ge-pin ge-pin-${meta.kind}`;
        el.innerHTML = `<span class="ge-dot"></span><span>${prefix}${node.shortName}</span>`;
      } else {
        el.className = 'ge-node-dot';
        el.title = node.name;
      }

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        onSelectLeg(meta.legIndex);
      });

      const marker = new maplibregl.Marker({ element: el, anchor: showLabel ? 'bottom' : 'center' })
        .setLngLat([node.coords.lng, node.coords.lat])
        .addTo(map);

      markersRef.current.push(marker);
    });

    // Nearby less-crowded gem pins (compact diamond when zoomed out; full pill when zoomed in or selected)
    const showGemLabels = zoomLevel >= 12.6 || selectedGem !== null;
    combo.nearbyGems.forEach((gem) => {
      const node = NODES[gem.nodeId];
      const el = document.createElement('button');
      el.type = 'button';
      const isFocused = selectedGem?.id === gem.id;
      if (showGemLabels || isFocused) {
        el.className = `ge-pin ge-pin-gem ${isFocused ? 'is-focused' : ''}`;
        el.innerHTML = `<span class="ge-dot"></span><span>✦ ${node.shortName}</span>`;
      } else {
        el.className = 'ge-gem-dot';
        el.title = `✦ ${node.shortName}`;
      }
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        onSelectGem(gem);
      });

      const marker = new maplibregl.Marker({
        element: el,
        anchor: showGemLabels || isFocused ? 'bottom' : 'center',
      })
        .setLngLat([node.coords.lng, node.coords.lat])
        .addTo(map);
      markersRef.current.push(marker);
    });
  }, [combo, direction, legs, activeLegIndex, selectedGem, zoomLevel, onSelectLeg, onSelectGem]);

  // Live GPS Tactical Beacon Marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!userCoords || !isWithinDubai) {
      gpsMarkerRef.current?.remove();
      gpsMarkerRef.current = null;
      return;
    }

    if (!gpsMarkerRef.current) {
      const wrap = document.createElement('div');
      wrap.className = 'ge-gps-beacon';

      const pulse = document.createElement('div');
      pulse.className = 'ge-gps-pulse';

      const cone = document.createElement('div');
      cone.className = 'ge-gps-cone';
      gpsConeRef.current = cone;

      const core = document.createElement('div');
      core.className = 'ge-gps-core';

      wrap.appendChild(pulse);
      wrap.appendChild(cone);
      wrap.appendChild(core);

      gpsMarkerRef.current = new maplibregl.Marker({ element: wrap, anchor: 'center' })
        .setLngLat([userCoords.lng, userCoords.lat])
        .addTo(map);
    } else {
      gpsMarkerRef.current.setLngLat([userCoords.lng, userCoords.lat]);
    }

    if (gpsConeRef.current) {
      if (userHeadingDeg !== null && !Number.isNaN(userHeadingDeg)) {
        gpsConeRef.current.style.display = 'block';
        gpsConeRef.current.style.transform = `translate(-50%, -100%) rotate(${userHeadingDeg}deg)`;
      } else {
        gpsConeRef.current.style.display = 'none';
      }
    }
  }, [userCoords, userHeadingDeg, isWithinDubai]);

  // Camera Mode & Pitch Controller
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const padding = getViewportPadding();
    const targetPitch = pitch3D ? 56 : 0;

    if (selectedGem) {
      const fromC = NODES[selectedGem.fromNodeId].coords;
      const gemC = NODES[selectedGem.nodeId].coords;
      const bounds = new maplibregl.LngLatBounds(
        [fromC.lng, fromC.lat],
        [fromC.lng, fromC.lat]
      ).extend([gemC.lng, gemC.lat]);
      map.fitBounds(bounds, { padding, pitch: targetPitch, maxZoom: 15.6, duration: 850 });
      return;
    }

    if (cameraMode === 'follow' && isWithinDubai && userCoords) {
      map.easeTo({
        center: [userCoords.lng, userCoords.lat],
        zoom: 15.2,
        pitch: targetPitch,
        bearing: userHeadingDeg ?? map.getBearing(),
        padding,
        duration: 750,
      });
      return;
    }

    if (cameraMode === 'overview') {
      const bounds = new maplibregl.LngLatBounds();
      legs.forEach((l) => {
        [l.fromId, ...(l.viaIds ?? []), l.toId].forEach((id) => {
          const c = NODES[id].coords;
          bounds.extend([c.lng, c.lat]);
        });
      });
      map.fitBounds(bounds, {
        padding,
        pitch: pitch3D ? 42 : 0,
        bearing: -15,
        maxZoom: 14.5,
        duration: 950,
      });
      return;
    }

    // 'leg' mode: frame the active A->B leg cleanly
    const leg = legs[activeLegIndex] ?? legs[0];
    if (!leg) return;
    const bounds = new maplibregl.LngLatBounds();
    [leg.fromId, ...(leg.viaIds ?? []), leg.toId].forEach((id) => {
      const c = NODES[id].coords;
      bounds.extend([c.lng, c.lat]);
    });
    map.fitBounds(bounds, {
      padding,
      pitch: targetPitch,
      maxZoom: 15.4,
      duration: 850,
    });
  }, [
    cameraMode,
    cameraNonce,
    activeLegIndex,
    legs,
    selectedGem,
    pitch3D,
    isWithinDubai,
    userCoords,
  ]);

  return <div ref={containerRef} className="scene-root" />;
};
