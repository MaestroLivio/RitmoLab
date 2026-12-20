import React from 'react';
import { BADGES } from '../engine/Badges';
import MusicWorld from './MusicWorld';

export default function BadgesModal({ isOpen, onClose, earned = {} }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="studio-dialog bg-white rounded-2xl p-5 max-w-md w-full mx-4 shadow-xl" onClick={e => e.stopPropagation()}>
        <MusicWorld world={4} panorama stars={BADGES.filter(b=>earned[b.id]).length}/>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-black">Distintivi · {BADGES.filter(b=>earned[b.id]).length}/{BADGES.length}</h3>
          <button onClick={onClose} aria-label="Chiudi distintivi" className="text-slate-400 hover:text-slate-700">✕</button>
        </div>
        <div className="grid grid-cols-2 gap-2 max-h-80 overflow-y-auto">
          {BADGES.map(b => {
            const got = Boolean(earned[b.id]);
            return (
              <div key={b.id} className={`rounded-xl border p-3 ${got ? 'bg-amber-50 border-amber-300' : 'bg-slate-50 border-slate-200 opacity-50'}`}>
                <div className="text-2xl">{b.icon}</div>
                <div className="text-xs font-black mt-1">{b.name}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{b.desc}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
