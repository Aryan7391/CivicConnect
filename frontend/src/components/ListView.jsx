import React from 'react';
import { WARDS, CONSTITUENCIES } from '../mock';
import { MapPin, ThumbsUp } from 'lucide-react';

function formatTime(iso) {
  const d = new Date(iso);
  const days = Math.floor((Date.now() - d.getTime()) / 86400000);
  if (days < 1) return 'today';
  if (days === 1) return '1d';
  return `${days}d`;
}

export default function ListView({ reports, onSelect }) {
  return (
    <div className="absolute inset-0 top-[160px] bottom-[60px] overflow-y-auto px-3 sm:px-4 pt-8 pb-6 scrollbar-thin bg-[#FBF6EE] z-[650]\">"
      <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
        {reports.map((r) => {
          const ward = WARDS.find((w) => w.id === r.wardId);
          const con = ward ? CONSTITUENCIES[ward.constituency] : null;
          const sevColor = r.severity === 'high' ? 'bg-red-100 text-red-700' : r.severity === 'medium' ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700';
          const stColor = r.status === 'resolved' ? 'bg-emerald-100 text-emerald-700' : r.status === 'in_progress' ? 'bg-amber-100 text-amber-700' : 'bg-red-50 text-red-700';
          return (
            <button key={r.id} onClick={() => onSelect(r)} className="text-left bg-white border border-neutral-200 rounded-md overflow-hidden shadow-sm hover:shadow-md transition-shadow">
              <div className="flex gap-3">
                <img src={r.photo} alt="" className="w-24 h-24 object-cover flex-shrink-0" />
                <div className="flex-1 py-2.5 pr-3 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium capitalize ${stColor}`}>{r.status.replace('_', ' ')}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium capitalize ${sevColor}`}>{r.severity}</span>
                    <span className="text-[10px] text-neutral-400 ml-auto">{formatTime(r.reportedAt)}</span>
                  </div>
                  <div className="font-semibold text-[14px] text-neutral-900 mt-1 truncate">{r.type}</div>
                  <div className="text-[11px] text-neutral-500 inline-flex items-center gap-1 mt-0.5 truncate">
                    <MapPin className="h-3 w-3 flex-shrink-0" /> {r.wardName} · {con?.mla.name}
                  </div>
                  <div className="text-[11px] text-neutral-500 inline-flex items-center gap-1 mt-1"><ThumbsUp className="h-3 w-3" /> {r.upvotes}</div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
