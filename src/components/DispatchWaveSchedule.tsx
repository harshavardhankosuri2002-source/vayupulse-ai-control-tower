import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Share2,
  MoreVertical,
  Truck,
  Package,
  Layers,
  Search
} from 'lucide-react';
import { DispatchWave } from '../types/dispatch';

interface DispatchWaveScheduleProps {
  dispatchWaves: DispatchWave[];
  selectedWaveId: string;
  onSelectWaveId: (id: string) => void;
  selectedHubCity: string;
  onShareDashboard: () => void;
  onInspectWave?: (wave: DispatchWave) => void;
}

export const DispatchWaveSchedule: React.FC<DispatchWaveScheduleProps> = ({
  dispatchWaves,
  selectedWaveId,
  onSelectWaveId,
  selectedHubCity,
  onShareDashboard,
  onInspectWave
}) => {
  const currentIndex = dispatchWaves.findIndex((w) => w.wave_id === selectedWaveId);

  const handlePrevWave = () => {
    if (currentIndex > 0) {
      onSelectWaveId(dispatchWaves[currentIndex - 1].wave_id);
    }
  };

  const handleNextWave = () => {
    if (currentIndex < dispatchWaves.length - 1) {
      onSelectWaveId(dispatchWaves[currentIndex + 1].wave_id);
    }
  };

  return (
    <div className="bg-white rounded-[24px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#E2E8F0] flex flex-col justify-between">
      {/* Top Header: Section Title + Share / Action Menu Buttons */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div>
          <h3 className="font-extrabold text-base text-slate-900 tracking-tight">
            Last-Mile Dispatch &amp; Exception Management
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Operational Wave Sequence &amp; Automated Route Orchestration
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onShareDashboard}
            title="Share Control Tower Snapshot Link"
            className="w-9 h-9 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center transition-colors shadow-xs cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Subheader: Dispatch Waves + Wave Selector */}
      <div className="flex items-center justify-between my-3">
        <div className="flex items-center gap-2">
          <span className="font-bold text-sm text-slate-900">Dispatch Waves</span>
          <span className="text-xs text-slate-400">•</span>
          <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
            {selectedHubCity} Active Cluster
          </span>
        </div>

        {/* Wave Navigation Controls */}
        <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-full border border-slate-200 text-xs font-semibold text-slate-800">
          <span>Wave {currentIndex + 1} of {dispatchWaves.length}</span>
          <div className="flex items-center gap-0.5 ml-1">
            <button
              onClick={handlePrevWave}
              disabled={currentIndex <= 0}
              className="p-1 hover:bg-white rounded-full disabled:opacity-30 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleNextWave}
              disabled={currentIndex >= dispatchWaves.length - 1}
              className="p-1 hover:bg-white rounded-full disabled:opacity-30 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Dispatch Waves Cards populated from pilotData.dispatch_waves (07:00, 08:00, 09:00, 10:00) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-1">
        {dispatchWaves.map((wave) => {
          const isSelected = selectedWaveId === wave.wave_id;
          return (
            <div
              key={wave.wave_id}
              onClick={() => {
                onSelectWaveId(wave.wave_id);
                onInspectWave?.(wave);
              }}
              className={`p-3.5 rounded-2xl text-left border transition-all flex flex-col justify-between h-36 cursor-pointer group ${isSelected
                  ? 'bg-[#0F172A] text-white border-slate-800 shadow-md ring-2 ring-blue-500/40'
                  : 'bg-slate-50/80 hover:bg-slate-100 border-slate-200/80 text-slate-800'
                }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className={`text-sm font-extrabold ${isSelected ? 'text-amber-300' : 'text-slate-900'}`}>
                  {wave.time_slot}
                </span>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${isSelected
                      ? 'bg-blue-600/30 text-blue-300 border border-blue-500/30 font-bold'
                      : 'bg-slate-200 text-slate-700 font-semibold'
                    }`}
                >
                  {wave.wave_id}
                </span>
              </div>

              <div className="my-1 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className={`flex items-center gap-1 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                    <Truck className="w-3 h-3" />
                    Vehicles
                  </span>
                  <span className={`font-bold ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                    {wave.vehicle_count}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className={`flex items-center gap-1 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                    <Package className="w-3 h-3" />
                    Planned
                  </span>
                  <span className={`font-bold ${isSelected ? 'text-amber-300' : 'text-slate-800'}`}>
                    {wave.planned_packages.toLocaleString()}
                  </span>
                </div>

                <div className={`text-[11px] font-semibold ${isSelected ? 'text-emerald-400' : 'text-emerald-700'}`}>
                  {wave.otd_pct.toFixed(1)}% OTD • {wave.eta_coverage_pct}% Cov
                </div>
              </div>

              {/* Carrier Badges */}
              <div className="flex items-center justify-between pt-1.5 border-t border-current/10">
                <div className="flex items-center gap-1 overflow-hidden">
                  {wave.carriers.map((c) => (
                    <span
                      key={c}
                      className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${isSelected
                          ? 'bg-slate-800 text-slate-200 border border-slate-700'
                          : 'bg-slate-200/90 text-slate-700'
                        }`}
                    >
                      {c}
                    </span>
                  ))}
                </div>
                <span className={`text-[9px] font-bold ${isSelected ? 'text-blue-400' : 'text-slate-400'}`}>
                  Inspect ↗
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
