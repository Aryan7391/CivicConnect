import React from 'react';
import { WARDS, CONSTITUENCIES } from '../mock';
import { ChevronRight } from 'lucide-react';

export default function WardInfoCard({ wardId, onOpen, wardCounts = {} }) {
  const ward = WARDS.find((w) => w.id === wardId);
  if (!ward) return null;
  const con = CONSTITUENCIES[ward.constituency];
  const counts = wardCounts[wardId] || { total: 0, active: 0, resolved: 0 };

  return (
    <button
      onClick={onOpen}
      className="absolute bottom-[80px] left-3 sm:left-4 z-[700] bg-white border border-neutral-200 rounded-md shadow-md px-4 py-3 text-left hover:shadow-lg transition-shadow fade-in min-w-[220px]"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="font-semibold text-[15px] text-neutral-900">{ward.name}</div>
          <div className="text-[11px] text-neutral-500 tracking-wide">
            {ward.zone} · {con?.name}
          </div>
          <div className="text-[11px] text-neutral-500 mt-0.5">{con?.mla.name} (MLA)</div>
          <div className="text-[13px] font-semibold text-[#7A1E1E] mt-1.5">
            {counts.total} report{counts.total !== 1 ? 's' : ''}
            {counts.active > 0 && (
              <span className="ml-1.5 text-[11px] font-normal text-neutral-400">
                · {counts.active} active
              </span>
            )}
          </div>
        </div>
        <ChevronRight className="h-4 w-4 text-neutral-400" />
      </div>
    </button>
  );
}
