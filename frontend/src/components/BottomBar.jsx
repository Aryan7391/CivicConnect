import React from 'react';
import { QrCode, BarChart3 } from 'lucide-react';

export default function BottomBar({ activeCount, onReport }) {
  return (
    <div className="absolute bottom-0 left-0 right-0 z-[900] bg-[#1A1A1A] text-white px-4 py-3 flex items-center justify-between shadow-[0_-6px_20px_rgba(0,0,0,0.15)]">
      <div className="hidden sm:block text-xs text-neutral-400">
        Bhubaneswar Municipal Corporation · 67 wards · 5 zones
      </div>
      <button onClick={onReport} className="flex-1 sm:flex-none mx-auto sm:mx-0 flex items-center justify-center gap-2 text-sm font-medium hover:opacity-90 transition-opacity">
        <QrCode className="h-4 w-4" />
        Scan QR to Report
      </button>
      <div className="flex items-center gap-1.5 text-xs text-neutral-300 tabular-nums">
        <BarChart3 className="h-3.5 w-3.5" />
        {activeCount}
      </div>
    </div>
  );
}
