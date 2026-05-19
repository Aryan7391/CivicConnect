import React, { useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, useMap, CircleMarker, Tooltip, Polygon } from 'react-leaflet';
import L from 'leaflet';
import { BHUBANESWAR_CENTER, WARDS } from '../mock';

function MapController({ onCenter }) {
  const map = useMap();
  useEffect(() => {
    if (onCenter) onCenter(() => map.setView(BHUBANESWAR_CENTER, 12));
  }, [map, onCenter]);
  return null;
}

function WardClusters({ wards, reports, onSelectWard }) {
  // group reports by wardId
  const byWard = useMemo(() => {
    const m = {};
    reports.forEach((r) => {
      m[r.wardId] = m[r.wardId] || { total: 0, resolved: 0 };
      m[r.wardId].total += 1;
      if (r.status === 'resolved') m[r.wardId].resolved += 1;
    });
    return m;
  }, [reports]);

  return (
    <>
      {wards.map((w) => {
        const counts = byWard[w.id] || { total: 0, resolved: 0 };
        if (counts.total === 0) return null;
        const isResolved = counts.total > 0 && counts.total === counts.resolved;
        const size = Math.max(30, Math.min(74, 22 + counts.total * 2.2));
        const sevClass = isResolved ? 'resolved' : counts.total < 5 ? 'low' : '';
        const icon = L.divIcon({
          className: '',
          html: `<div class="ak-cluster ${sevClass}" style="width:${size}px;height:${size}px;font-size:${Math.max(11, size / 4)}px">${counts.total}</div>`,
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
        });
        return (
          <ClusterDot key={w.id} ward={w} icon={icon} onClick={() => onSelectWard(w.id)} />
        );
      })}
    </>
  );
}

function ClusterDot({ ward, icon, onClick }) {
  // use Leaflet marker via DivIcon manually through ref-less approach via useMap
  const map = useMap();
  const ref = useRef(null);
  useEffect(() => {
    const m = L.marker(ward.center, { icon, riseOnHover: true });
    m.on('click', onClick);
    m.bindTooltip(`${ward.name} — ${ward.zone}`, { direction: 'top', offset: [0, -8], opacity: 0.9 });
    m.addTo(map);
    ref.current = m;
    return () => {
      m.remove();
    };
  }, [map, ward, icon, onClick]);
  return null;
}

function WardPolygons({ wards, selectedId }) {
  // Create approximate diamond polygons around each ward center for visual ward boundaries
  return wards.map((w) => {
    const d = 0.0085;
    const poly = [
      [w.center[0] + d, w.center[1]],
      [w.center[0], w.center[1] + d],
      [w.center[0] - d, w.center[1]],
      [w.center[0], w.center[1] - d],
    ];
    const selected = selectedId === w.id;
    return (
      <Polygon
        key={w.id}
        positions={poly}
        pathOptions={{
          color: '#7A1E1E',
          weight: selected ? 2 : 1,
          opacity: selected ? 0.9 : 0.35,
          fillColor: '#7A1E1E',
          fillOpacity: selected ? 0.18 : 0.06,
          dashArray: selected ? null : '3 4',
        }}
      />
    );
  });
}

export default function MapView({ reports, selectedWardId, onSelectWard, onCenter, wards = WARDS }) {
  return (
    <MapContainer
      center={BHUBANESWAR_CENTER}
      zoom={12}
      minZoom={10}
      maxZoom={18}
      zoomControl={false}
      style={{ height: '100vh', width: '100%' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://carto.com/">CARTO</a> &copy; OpenStreetMap contributors'
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
      />
      <WardPolygons wards={wards} selectedId={selectedWardId} />
      <WardClusters wards={wards} reports={reports} onSelectWard={onSelectWard} />
      <MapController onCenter={onCenter} />
    </MapContainer>
  );
}
