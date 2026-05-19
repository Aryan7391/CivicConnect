import React from 'react';
import { STATS } from '../mock';

export default function StatsCard({ activeCount, totalCount }) {
  return (
    <div className="absolute top-[160px] left-3 sm:left-4 z-[700] flex items-center gap-2 fade-in">
      <div className="bg-white border border-neutral-200 rounded-md shadow-sm px-3 py-1.5">
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-bold text-[#7A1E1E] tabular-nums">{activeCount ?? STATS.active}</span>
          <span className="text-[11px] uppercase tracking-wide text-neutral-500">Active</span>
        </div>
      </div>
      <div className="bg-white border border-neutral-200 rounded-md shadow-sm px-3 py-1.5">
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-bold text-neutral-800 tabular-nums">{totalCount ?? STATS.total}</span>
          <span className="text-[11px] uppercase tracking-wide text-neutral-500">Reports</span>
        </div>
      </div>
    </div>
  );
}
