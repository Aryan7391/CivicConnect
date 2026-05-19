import React, { useEffect, useRef, useState, useCallback } from 'react';
import './App.css';
import { MapContainer, TileLayer, GeoJSON } from 'react-leaflet';
import L from 'leaflet';
import Header from './components/Header';
import DigestBanner from './components/DigestBanner';
import FilterBar from './components/FilterBar';
import StatsCard from './components/StatsCard';
import BottomBar from './components/BottomBar';
import MapControls from './components/MapControl';
import WardInfoCard from './components/WardInfoCard';
import ListView from './components/ListView';
import ReportDetailPanel from './components/ReportDetailPanel';
import SearchBar from './components/SearchBar';
import { WelcomeModal, HeadsUpModal, ReportSubmitModal } from './components/Modals';
import { Toaster } from './components/ui/toaster';
import { toast } from './hooks/use-toast';
import { BHUBANESWAR_CENTER, WARDS } from './mock';
import { fetchReports, fetchStats, fetchWardCounts } from './api';

function App() {
  const [showWelcome, setShowWelcome] = useState(true);
  const [showHeadsUp, setShowHeadsUp] = useState(false);
  const [showSubmit, setShowSubmit] = useState(false);
  const [severity, setSeverity] = useState('all');
  const [status, setStatus] = useState('all');
  const [view, setView] = useState('map');
  const [selectedWardId, setSelectedWardId] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [mapReady, setMapReady] = useState(false);
  const [wardsGeoJSON, setWardsGeoJSON] = useState(null);
  const [reports, setReports] = useState([]);
  const [wardCounts, setWardCounts] = useState({});
  const [stats, setStats] = useState({ total: 0, active: 0, resolved: 0 });

  const mapRef = useRef(null);
  const markersRef = useRef([]);

  useEffect(() => {
    fetch('/Wards.GeoJSON')
      .then(r => r.json())
      .then(data => setWardsGeoJSON(data))
      .catch(() => {});
  }, []);

  const loadData = useCallback(async () => {
    try {
      const filters = {};
      if (severity !== 'all') filters.severity = severity;
      if (status !== 'all') filters.status = status;
      const [reportsData, wardData, statsData] = await Promise.all([
        fetchReports(filters),
        fetchWardCounts(),
        fetchStats(),
      ]);
      setReports(reportsData.reports || []);
      setWardCounts(wardData.wardCounts || {});
      setStats(statsData);
    } catch (err) {
      toast({ title: 'Failed to load reports', description: 'Check your connection.', variant: 'destructive' });
    }
  }, [severity, status]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];
    if (view !== 'map') return;

    const allCounts = Object.values(wardCounts).map(w => w.total || 0);
    const maxReports = allCounts.length > 0 ? Math.max(...allCounts) : 1;
    const minReports = allCounts.length > 0 ? Math.min(...allCounts) : 0;

    WARDS.forEach((w) => {
      const counts = wardCounts[w.id];
      if (!counts || counts.total === 0) return;
      const isResolved = counts.total > 0 && counts.total === counts.resolved;
      const range = maxReports - minReports || 1;
      const size = Math.round(28 + ((counts.total - minReports) / range) * 52);
      const wardReports = reports.filter(r => r.wardId === w.id);
      const hasHigh = wardReports.some(r => r.severity === 'high');
      const hasMedium = wardReports.some(r => r.severity === 'medium');
      const sevClass = isResolved ? 'resolved' : hasHigh ? '' : hasMedium ? 'medium' : 'low';
      const icon = L.divIcon({
        className: '',
        html: `<div class="ak-cluster ${sevClass}" style="width:${size}px;height:${size}px;font-size:${Math.max(11, size / 4)}px">${counts.total}</div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });
      const marker = L.marker(w.center, { icon, riseOnHover: true });
      marker.bindTooltip(`<strong>${w.name}</strong> &middot; ${w.zone}`, { direction: 'top', offset: [0, -8], opacity: 0.95 });
      marker.on('click', () => {
        setSelectedWardId(w.id);
        map.setView(w.center, 14, { animate: true });
      });
      marker.addTo(map);
      markersRef.current.push(marker);
    });
  }, [wardCounts, reports, view, mapReady]);

  const handleZoomIn = () => mapRef.current && mapRef.current.zoomIn();
  const handleZoomOut = () => mapRef.current && mapRef.current.zoomOut();
  const handleLocate = () => mapRef.current && mapRef.current.setView(BHUBANESWAR_CENTER, 12, { animate: true });

  const handleWelcomeClose = () => {
    setShowWelcome(false);
    setTimeout(() => setShowHeadsUp(true), 250);
  };

  const handleSearchSelect = (ward) => {
    setSelectedWardId(ward.id);
    if (mapRef.current) mapRef.current.setView(ward.center, 14, { animate: true });
    setView('map');
  };

  const handleReportSubmitted = () => {
    setShowSubmit(false);
    setTimeout(() => {
      loadData();
      toast({ title: 'Map updated!', description: 'Your report is now live on the map.' });
    }, 1000);
  };

  const geoJSONStyle = (feature) => {
    const wardName = feature.properties?.WARD_NAME || feature.properties?.ward_name || '';
    const matched = WARDS.find((w) => w.name.toLowerCase() === wardName.toLowerCase());
    const isSelected = matched && matched.id === selectedWardId;
    return {
      color: '#7A1E1E',
      weight: isSelected ? 2.5 : 1,
      opacity: isSelected ? 1 : 0.5,
      fillColor: '#7A1E1E',
      fillOpacity: isSelected ? 0.18 : 0.06,
      dashArray: isSelected ? null : '3 4',
    };
  };

  const onEachWard = (feature, layer) => {
    const wardName = feature.properties?.WARD_NAME || feature.properties?.ward_name || '';
    // Bind tooltip once — Leaflet handles show/hide on hover automatically
    if (wardName) {
      layer.bindTooltip(wardName, { sticky: true, direction: 'top', opacity: 0.92, className: 'ak-ward-tooltip' });
    }
    layer.on({
      mouseover: (e) => {
        e.target.setStyle({ weight: 2.5, opacity: 1, fillOpacity: 0.15, dashArray: null });
        e.target.bringToFront();
      },
      mouseout: (e) => {
        const matched = WARDS.find((w) => w.name.toLowerCase() === wardName.toLowerCase());
        const isSelected = matched && matched.id === selectedWardId;
        e.target.setStyle({
          weight: isSelected ? 2.5 : 1,
          opacity: isSelected ? 1 : 0.5,
          fillOpacity: isSelected ? 0.18 : 0.06,
          dashArray: isSelected ? null : '3 4',
        });
      },
      click: () => {
        const matched = WARDS.find((w) => w.name.toLowerCase() === wardName.toLowerCase());
        if (matched) {
          setSelectedWardId(matched.id);
          mapRef.current && mapRef.current.setView(matched.center, 14, { animate: true });
        }
      },
    });
  };

  const selectedWard = WARDS.find(w => w.id === selectedWardId);

  return (
    <div className="App relative h-screen w-screen overflow-hidden">
      <div className="absolute inset-0">
        <MapContainer
          center={BHUBANESWAR_CENTER}
          zoom={12}
          minZoom={10}
          maxZoom={18}
          zoomControl={false}
          attributionControl={true}
          ref={(instance) => { mapRef.current = instance; if (instance && !mapReady) setMapReady(true); }}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; CARTO &copy; OpenStreetMap'
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          />
          {wardsGeoJSON && (
            <GeoJSON
              key={selectedWardId}
              data={wardsGeoJSON}
              style={geoJSONStyle}
              onEachFeature={onEachWard}
            />
          )}
        </MapContainer>
      </div>

      {view === 'list' && (
        <ListView reports={reports} onSelect={(r) => setSelectedReport(r)} />
      )}

      <Header />
      <DigestBanner onSubscribe={() => toast({ title: 'Subscribed!', description: 'You will receive the Monday digest.' })} />
      <FilterBar severity={severity} setSeverity={setSeverity} status={status} setStatus={setStatus} view={view} setView={setView} />
      <StatsCard activeCount={stats.active || 0} totalCount={stats.total || 0} />

      {view === 'map' && <SearchBar onSelect={handleSearchSelect} />}

      {view === 'map' && selectedWardId && (
        <WardInfoCard
          wardId={selectedWardId}
          wardCounts={wardCounts}
          onOpen={() => {
            const r = reports.find((rep) => rep.wardId === selectedWardId);
            if (r) setSelectedReport(r);
          }}
        />
      )}

      {view === 'map' && <MapControls onZoomIn={handleZoomIn} onZoomOut={handleZoomOut} onLocate={handleLocate} />}

      <BottomBar activeCount={stats.active || 0} onReport={() => setShowSubmit(true)} />

      {showWelcome && <WelcomeModal onContinue={handleWelcomeClose} />}
      {showHeadsUp && <HeadsUpModal onClose={() => setShowHeadsUp(false)} />}
      <ReportSubmitModal open={showSubmit} onClose={handleReportSubmitted} defaultWard={selectedWard} />
      {selectedReport && <ReportDetailPanel report={selectedReport} onClose={() => setSelectedReport(null)} />}
      <Toaster />
    </div>
  );
}

export default App;
