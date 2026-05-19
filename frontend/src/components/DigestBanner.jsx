import React, { useState } from 'react';
import { Mail, X } from 'lucide-react';
import { STATS } from '../mock';

export default function DigestBanner({ onSubscribe }) {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <div className="absolute top-[60px] left-0 right-0 z-[900] mx-3 sm:mx-4 rounded-md bg-[#FBE5E5] border border-[#F2C9C9] text-[#7A1E1E] px-3 py-2 flex items-center justify-between gap-3 shadow-sm fade-in">
      <button onClick={onSubscribe} className="flex items-center gap-2 text-[13px] font-medium hover:underline">
        <Mail className="h-3.5 w-3.5" />
        <span>Join {STATS.subscribers} Bhubaneswarians</span>
        <span className="opacity-80 font-normal hidden sm:inline">on the Monday digest</span>
      </button>
      <button onClick={() => setVisible(false)} aria-label="Dismiss" className="opacity-70 hover:opacity-100">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
