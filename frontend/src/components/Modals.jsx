import React, { useState, useRef, useEffect } from 'react';
import { X, QrCode, Camera, MapPin, Loader2, AlertTriangle } from 'lucide-react';
import { submitReport, fetchReports } from '../api';

export function WelcomeModal({ onContinue }) {
  return (
    <div className="fixed inset-0 z-[2000] bg-black/35 flex items-center justify-center backdrop-blur-sm" onClick={onContinue}>
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-[92%] p-6 fade-in cursor-pointer">
        <div className="flex items-baseline gap-1.5 mb-3">
          <span className="text-lg font-bold text-[#1A1A1A]">Ama</span>
          <span className="text-lg font-bold text-[#7A1E1E] font-odia">କଚରା</span>
        </div>
        <h2 className="text-2xl font-bold text-neutral-900 leading-tight">Bhubaneswar has a<br />garbage problem.</h2>
        <p className="mt-4 text-[14px] font-medium text-neutral-800">Report it. Photograph it. Track who is responsible.</p>
        <p className="mt-3 text-[13px] text-neutral-600 leading-relaxed">
          Every dump is mapped to the responsible ward, MLA, and MP. When enough citizens report, it becomes impossible to ignore.
        </p>
        <div className="mt-5 pt-4 border-t border-neutral-100 text-[12px] text-neutral-500">
          67 wards · 4 MLAs · 1 MP · All of Bhubaneswar
        </div>
        <button onClick={onContinue} className="mt-4 w-full text-center text-[13px] text-neutral-500 hover:text-neutral-700">Tap anywhere to continue</button>
      </div>
    </div>
  );
}

export function HeadsUpModal({ onClose }) {
  return (
    <div className="fixed inset-0 z-[2000] bg-black/35 flex items-center justify-center backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-2xl max-w-sm w-[92%] p-6 fade-in" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-neutral-900">Heads up</h2>
          <button onClick={onClose} aria-label="Close"><X className="h-4 w-4 text-neutral-400" /></button>
        </div>
        <p className="text-[13px] text-neutral-600 leading-relaxed">Reports are live and stored in real-time. Ward boundaries are approximate.</p>
        <button onClick={onClose} className="mt-4 w-full bg-[#7A1E1E] text-white rounded-md py-2 text-[13px] font-medium hover:bg-[#6a1919] transition-colors">Got it</button>
      </div>
    </div>
  );
}

const TYPE_OPTIONS = ['Mixed dump', 'Construction debris', 'Plastic waste', 'Food waste', 'Drain blockage'];
const SEVERITY_OPTIONS = ['high', 'medium', 'low'];

// Distance in km between two lat/lng points
function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function ReportSubmitModal({ open, onClose, defaultWard }) {
  const [type, setType] = useState('');
  const [severity, setSeverity] = useState('medium');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [useMyLocation, setUseMyLocation] = useState(false);
  const [location, setLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [nearbyReports, setNearbyReports] = useState([]);
  const [showDuplicateWarning, setShowDuplicateWarning] = useState(false);
  const [checkingDuplicates, setCheckingDuplicates] = useState(false);
  const fileRef = useRef();

  if (!open) return null;

  const handleClose = () => {
    setType(''); setSeverity('medium'); setDescription('');
    setPhoto(null); setPhotoPreview(null); setLocation(null);
    setUseMyLocation(false); setSubmitted(false); setError('');
    setNearbyReports([]); setShowDuplicateWarning(false);
    onClose();
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleLocate = () => {
    if (!navigator.geolocation) { setError('Geolocation not supported.'); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setLocation({ lat, lng });
        setUseMyLocation(true);
        setLocating(false);
        // Check for nearby reports within 100 metres
        await checkNearbyReports(lat, lng);
      },
      () => { setError('Could not get location. Try again.'); setLocating(false); }
    );
  };

  const checkNearbyReports = async (lat, lng) => {
    try {
      setCheckingDuplicates(true);
      const data = await fetchReports({ status: 'active' });
      const nearby = (data.reports || []).filter((r) => {
        if (!r.lat || !r.lng) return false;
        const dist = haversineDistance(lat, lng, r.lat, r.lng);
        return dist < 0.1; // within 100 metres
      });
      if (nearby.length > 0) {
        setNearbyReports(nearby);
        setShowDuplicateWarning(true);
      }
    } catch (e) {
      // silently fail — don't block submission
    } finally {
      setCheckingDuplicates(false);
    }
  };

  const handleSubmit = async () => {
    setError('');
    if (!type) return setError('Please select a dump type.');
    const lat = location?.lat ?? defaultWard?.center?.[0] ?? 20.2961;
    const lng = location?.lng ?? defaultWard?.center?.[1] ?? 85.8245;
    const formData = new FormData();
    formData.append('type', type);
    formData.append('severity', severity);
    formData.append('description', description || 'Garbage dump reported via AmaKachra.');
    formData.append('lat', lat);
    formData.append('lng', lng);
    formData.append('wardId', defaultWard?.id ?? 0);
    formData.append('wardName', defaultWard?.name ?? 'Unknown Ward');
    formData.append('zone', defaultWard?.zone ?? '');
    formData.append('constituency', defaultWard?.constituency ?? '');
    formData.append('reporter', 'Anonymous');
    if (photo) formData.append('photo', photo);
    setSubmitting(true);
    try {
      await submitReport(formData);
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[2000] bg-black/35 flex items-end sm:items-center justify-center backdrop-blur-sm" onClick={handleClose}>
      <div className="bg-white w-full sm:max-w-sm rounded-t-xl sm:rounded-lg shadow-2xl p-5 fade-in max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>

        {/* Duplicate Warning */}
        {showDuplicateWarning && (
          <div className="mb-4 bg-amber-50 border border-amber-200 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
              <div className="flex-1">
                <p className="text-[13px] font-semibold text-amber-800">Similar report nearby</p>
                <p className="text-[12px] text-amber-700 mt-0.5">
                  {nearbyReports.length} active report{nearbyReports.length > 1 ? 's' : ''} already exist within 100m of your location:
                </p>
                <ul className="mt-1.5 space-y-1">
                  {nearbyReports.slice(0, 3).map((r) => (
                    <li key={r.id} className="text-[11px] text-amber-700 bg-amber-100 rounded px-2 py-1">
                      <span className="font-medium">{r.type}</span> · {r.wardName} · {r.id}
                    </li>
                  ))}
                </ul>
                <div className="flex gap-2 mt-2.5">
                  <button onClick={() => setShowDuplicateWarning(false)} className="flex-1 text-[12px] bg-amber-500 text-white rounded py-1.5 font-medium">
                    Submit anyway
                  </button>
                  <button onClick={handleClose} className="flex-1 text-[12px] border border-amber-300 text-amber-700 rounded py-1.5">
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {submitted ? (
          <div className="text-center py-4">
            <div className="text-4xl mb-3">✅</div>
            <p className="text-[15px] font-semibold text-neutral-900">Report submitted!</p>
            <p className="text-[13px] text-neutral-500 mt-1">BMC has been notified. Thank you for reporting.</p>
            <button onClick={handleClose} className="mt-5 w-full bg-[#7A1E1E] text-white rounded-md py-2 text-[13px] font-medium">Close</button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[14px] font-bold text-neutral-900 flex items-center gap-1.5"><QrCode className="h-4 w-4 text-[#7A1E1E]" /> Submit a Report</h2>
              <button onClick={handleClose} aria-label="Close"><X className="h-4 w-4 text-neutral-400" /></button>
            </div>
            {defaultWard && (
              <div className="mb-3 text-[12px] text-neutral-500 bg-neutral-50 rounded px-3 py-2 flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#7A1E1E]" />
                Reporting for: <span className="font-medium text-neutral-800">{defaultWard.name}</span>
              </div>
            )}
            <label className="block text-[11px] text-neutral-500 uppercase tracking-wide mb-1">Dump Type *</label>
            <select value={type} onChange={(e) => setType(e.target.value)} className="w-full border border-neutral-200 rounded-md px-3 py-2 text-[13px] mb-3 focus:outline-none focus:border-[#7A1E1E]">
              <option value="">Select dump type…</option>
              {TYPE_OPTIONS.map((t) => <option key={t}>{t}</option>)}
            </select>
            <label className="block text-[11px] text-neutral-500 uppercase tracking-wide mb-1">Severity</label>
            <div className="flex gap-2 mb-3">
              {SEVERITY_OPTIONS.map((s) => (
                <button key={s} onClick={() => setSeverity(s)} className={`flex-1 py-1.5 rounded-md text-[12px] font-medium capitalize border transition-colors ${severity === s ? s === 'high' ? 'bg-red-100 border-red-300 text-red-700' : s === 'medium' ? 'bg-orange-100 border-orange-300 text-orange-700' : 'bg-yellow-100 border-yellow-300 text-yellow-700' : 'border-neutral-200 text-neutral-500 hover:border-neutral-300'}`}>{s}</button>
              ))}
            </div>
            <label className="block text-[11px] text-neutral-500 uppercase tracking-wide mb-1">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe what you see…" rows={2} className="w-full border border-neutral-200 rounded-md px-3 py-2 text-[13px] mb-3 resize-none focus:outline-none focus:border-[#7A1E1E]" />
            <label className="block text-[11px] text-neutral-500 uppercase tracking-wide mb-1">Photo</label>
            {photoPreview ? (
              <div className="relative mb-3">
                <img src={photoPreview} alt="Preview" className="w-full h-32 object-cover rounded-md" />
                <button onClick={() => { setPhoto(null); setPhotoPreview(null); }} className="absolute top-1.5 right-1.5 bg-white/90 rounded-full p-0.5"><X className="h-3.5 w-3.5" /></button>
              </div>
            ) : (
              <button onClick={() => fileRef.current?.click()} className="w-full mb-3 border-2 border-dashed border-neutral-200 rounded-md py-4 flex flex-col items-center gap-1 text-neutral-400 hover:border-neutral-300 hover:text-neutral-500 transition-colors">
                <Camera className="h-5 w-5" />
                <span className="text-[12px]">Tap to capture or upload photo</span>
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/*" capture="environment" onChange={handlePhoto} className="hidden" />
            <button onClick={handleLocate} disabled={locating || useMyLocation} className={`w-full mb-4 flex items-center justify-center gap-2 py-2 rounded-md text-[12px] border transition-colors ${useMyLocation ? 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'border-neutral-200 text-neutral-600 hover:border-neutral-300'}`}>
              {locating || checkingDuplicates ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MapPin className="h-3.5 w-3.5" />}
              {checkingDuplicates ? 'Checking nearby reports…' : useMyLocation ? 'Location captured ✓' : locating ? 'Getting location…' : 'Use my current location'}
            </button>
            {error && <p className="text-[12px] text-red-600 mb-3 bg-red-50 px-3 py-2 rounded-md">{error}</p>}
            <button onClick={handleSubmit} disabled={!type || submitting || showDuplicateWarning} className="w-full bg-[#7A1E1E] disabled:opacity-40 text-white rounded-md py-2.5 text-[13px] font-semibold flex items-center justify-center gap-2">
              {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Submitting…</> : 'Submit Report'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
