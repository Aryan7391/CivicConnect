import React from 'react';
import { X, ThumbsUp, MapPin, Clock, User } from 'lucide-react';
import { CONSTITUENCIES, WARDS } from '../mock';

function formatTime(iso) {
  const d = new Date(iso);
  const days = Math.floor((Date.now() - d.getTime()) / 86400000);
  if (days < 1) return 'today';
  if (days === 1) return 'yesterday';
  return `${days}d ago`;
}

export default function ReportDetailPanel({ report, onClose }) {
  if (!report) return null;
  const ward = WARDS.find((w) => w.id === report.wardId);
  const con = ward ? CONSTITUENCIES[ward.constituency] : null;
  const statusColor = report.status === 'resolved' ? 'bg-emerald-100 text-emerald-800' : report.status === 'in_progress' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800';
  const severityColor = report.severity === 'high' ? 'bg-red-100 text-red-700' : report.severity === 'medium' ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700';
  return (
    <div className="fixed inset-0 z-[1500] bg-black/30 flex justify-end" onClick={onClose}>
      <div className="bg-white w-full sm:max-w-md h-full overflow-y-auto shadow-2xl fade-in scrollbar-thin" onClick={(e) => e.stopPropagation()}>
        <div className="relative">
          <img src={report.photo} alt="Garbage dump" className="w-full h-56 object-cover" />
          <button onClick={onClose} className="absolute top-3 right-3 bg-white/90 backdrop-blur p-1.5 rounded-full hover:bg-white"><X className="h-4 w-4" /></button>
          <div className="absolute top-3 left-3 flex gap-1.5">
            <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium capitalize ${statusColor}`}>{report.status.replace('_', ' ')}</span>
            <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium capitalize ${severityColor}`}>{report.severity}</span>
          </div>
        </div>
        <div className="p-5">
          <div className="text-[11px] tracking-wide text-neutral-500 uppercase">Report · {report.id}</div>
          <h2 className="text-xl font-bold text-neutral-900 mt-1">{report.type}</h2>
          <div className="flex items-center gap-3 mt-2 text-[12px] text-neutral-600">
            <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {report.wardName}, {report.zone}</span>
            <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {formatTime(report.reportedAt)}</span>
          </div>
          <p className="mt-4 text-[14px] text-neutral-700 leading-relaxed">{report.description}</p>
          <div className="mt-4 flex items-center justify-between">
            <button className="inline-flex items-center gap-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 px-3 py-1.5 rounded-md text-[13px] font-medium">
              <ThumbsUp className="h-3.5 w-3.5" /> {report.upvotes} support
            </button>
            <div className="inline-flex items-center gap-1.5 text-[12px] text-neutral-500"><User className="h-3.5 w-3.5" /> {report.reporter}</div>
          </div>

          {con && (
            <div className="mt-6 pt-5 border-t border-neutral-100">
              <div className="text-[11px] tracking-[0.2em] uppercase text-neutral-400 font-semibold">Accountability</div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="bg-neutral-50 rounded-md p-3">
                  <div className="text-[11px] text-neutral-500 uppercase">MLA</div>
                  <div className="text-[14px] font-semibold text-neutral-900 mt-0.5">{con.mla.name}</div>
                  <div className="text-[11px] text-neutral-500 mt-0.5">{con.name} · {con.mla.party}</div>
                </div>
                <div className="bg-neutral-50 rounded-md p-3">
                  <div className="text-[11px] text-neutral-500 uppercase">MP</div>
                  <div className="text-[14px] font-semibold text-neutral-900 mt-0.5">{con.mp.name}</div>
                  <div className="text-[11px] text-neutral-500 mt-0.5">{con.mp.constituency} · {con.mp.party}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
