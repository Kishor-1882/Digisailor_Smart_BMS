import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default function SitesOpenStreetMap({ sites, activeSiteId, siteExtra, onSelectSite }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);
  const onSelectRef = useRef(onSelectSite);
  onSelectRef.current = onSelectSite;

  const siteKey = sites.map((s) => s.id).join(',');

  useEffect(() => {
    if (!mapContainerRef.current) return undefined;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      center: [16.5, 77.5],
      zoom: 5,
      zoomControl: true,
      scrollWheelZoom: true,
    });
    mapInstanceRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    layerGroupRef.current = layerGroup;

    const renderClusters = () => {
      if (!layerGroupRef.current || !mapInstanceRef.current) return;
      layerGroupRef.current.clearLayers();

      const points = sites
        .map((s) => {
          const ext = siteExtra[s.id];
          if (!ext || !ext.coords) return null;
          const px = map.latLngToContainerPoint(ext.coords);
          return { site: s, ext, px };
        })
        .filter(Boolean);

      const visited = new Set();
      const clusters = [];
      const CLUSTER_RADIUS_PX = 58;

      for (let i = 0; i < points.length; i += 1) {
        if (visited.has(i)) continue;
        visited.add(i);
        const group = [points[i]];

        for (let j = i + 1; j < points.length; j += 1) {
          if (visited.has(j)) continue;
          const dx = points[i].px.x - points[j].px.x;
          const dy = points[i].px.y - points[j].px.y;
          if (Math.hypot(dx, dy) <= CLUSTER_RADIUS_PX) {
            visited.add(j);
            group.push(points[j]);
          }
        }
        clusters.push(group);
      }

      clusters.forEach((group) => {
        if (group.length === 1) {
          const { site, ext } = group[0];
          const isActive = site.id === activeSiteId;
          const bg = isActive ? '#0d1e17' : ext.health === 'Moderate' ? '#ea580c' : '#16a34a';
          const ring = isActive ? '0 0 0 5px rgba(34, 197, 94, 0.35)' : '0 2px 8px rgba(0, 0, 0, 0.25)';

          const icon = L.divIcon({
            className: 'custom-site-pin',
            html: `<div style="
              width: 28px;
              height: 28px;
              border-radius: 50%;
              background: ${bg};
              color: #ffffff;
              border: 2.5px solid #ffffff;
              box-shadow: ${ring};
              display: flex;
              align-items: center;
              justify-content: center;
              font-family: 'JetBrains Mono', monospace;
              font-size: 11px;
              font-weight: 800;
              cursor: pointer;
            ">1</div>`,
            iconSize: [28, 28],
            iconAnchor: [14, 14],
          });

          const marker = L.marker(ext.coords, { icon }).addTo(layerGroupRef.current);
          marker.bindTooltip(
            `<div style="font-family: Inter, sans-serif; font-size: 12px;">
              <strong>${ext.code} • ${site.siteName}</strong><br/>
              ${site.label} • ${site.location}<br/>
              Demand: <b>${site.kpis.powerKw} kW</b> • Inside: <b>${site.kpis.iaqTemp} °C</b>
            </div>`,
            { direction: 'top', offset: [0, -12] }
          );
          marker.on('click', () => onSelectRef.current(site.id));
        } else {
          // Merged cluster bubble
          const count = group.length;
          const avgLat = group.reduce((s, g) => s + g.ext.coords[0], 0) / count;
          const avgLng = group.reduce((s, g) => s + g.ext.coords[1], 0) / count;
          const size = count >= 5 ? 46 : count >= 3 ? 38 : 34;
          const bg = count >= 5 ? '#dc2626' : count >= 3 ? '#ea580c' : '#eab308';

          const icon = L.divIcon({
            className: 'custom-cluster-pin',
            html: `<div style="
              width: ${size}px;
              height: ${size}px;
              border-radius: 50%;
              background: ${bg};
              color: #ffffff;
              border: 3px solid #ffffff;
              box-shadow: 0 0 0 5px rgba(0, 0, 0, 0.14);
              display: flex;
              align-items: center;
              justify-content: center;
              font-family: 'JetBrains Mono', monospace;
              font-size: 13px;
              font-weight: 800;
              cursor: pointer;
            ">${count}</div>`,
            iconSize: [size, size],
            iconAnchor: [size / 2, size / 2],
          });

          const marker = L.marker([avgLat, avgLng], { icon }).addTo(layerGroupRef.current);
          marker.bindTooltip(
            `<div style="font-family: Inter, sans-serif; font-size: 12px;">
              <strong>${count} Sites in Cluster</strong><br/>
              ${group.map((g) => `${g.ext.code} (${g.site.label})`).join('<br/>')}<br/>
              <i>Click to zoom in</i>
            </div>`,
            { direction: 'top', offset: [0, -size / 2] }
          );

          marker.on('click', () => {
            const clusterBounds = group.map((g) => g.ext.coords);
            map.fitBounds(clusterBounds, { padding: [60, 60], maxZoom: 12 });
          });
        }
      });
    };

    const allBounds = sites
      .map((s) => siteExtra[s.id]?.coords)
      .filter(Boolean);

    if (allBounds.length > 0) {
      map.fitBounds(allBounds, { padding: [45, 45] });
    }

    renderClusters();
    map.on('zoomend moveend', renderClusters);

    return () => {
      map.off('zoomend moveend', renderClusters);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siteKey, activeSiteId]);

  return (
    <div
      ref={mapContainerRef}
      style={{
        width: '100%',
        height: 'calc(100vh - 280px)',
        minHeight: '540px',
        borderRadius: '12px',
        border: '1px solid var(--border)',
        overflow: 'hidden',
        zIndex: 1,
      }}
    />
  );
}
