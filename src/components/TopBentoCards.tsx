import React, { useState } from 'react';
import { Calendar, CheckCircle2, ChevronDown, Layers, Zap } from 'lucide-react';
import { HubKpi, DispatchWave } from '../types/dispatch';

interface TopBentoCardsProps {
  hubList: HubKpi[];
  selectedHubId: string;
  onSelectHubId: (id: string) => void;
  activeHubData: {
    hub_id: string;
    city: string;
    hub_name: string;
    active_shipments: number;
    fadr_pct: number;
    otd_pct: number;
    ndr_count: number;
    cost_per_delivery_inr: number;
    eta_coverage_pct: number;
  };
  dispatchWaves: DispatchWave[];
  selectedWaveId: string;
  onSelectWaveId: (id: string) => void;
  targetFadrSla?: number;
}

export const TopBentoCards: React.FC<TopBentoCardsProps> = ({
  hubList,
  selectedHubId,
  onSelectHubId,
  activeHubData,
  dispatchWaves,
  selectedWaveId,
  onSelectWaveId,
  targetFadrSla = 90.0
}) => {
  const [hoveredWaveId, setHoveredWaveId] = useState<string | null>(null);

  const activeWave =
    dispatchWaves.find((w) => w.wave_id === (hoveredWaveId || selectedWaveId)) ||
    dispatchWaves[0];

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 w-full">
      {/* 1. Operator Greeting & Hub Date Pill with Dynamic 6-Hub + All Hubs Selector (4 cols) */}
      <div className="md:col-span-4 bg-white rounded-[24px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#E2E8F0] flex flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-11 h-11 rounded-2xl bg-[#0F172A] text-white flex items-center justify-center font-extrabold text-base shadow-sm">
                M
              </div>
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                  Control Tower Live
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
                Mamata
              </h2>
              <p className="text-[11px] text-slate-500 font-medium">Lead Dispatch Operations Orchestrator</p>
            </div>
          </div>

          {/* Dynamic 6-Hub Selector + All Hubs Dropdown */}
          <div className="relative">
            <select
              value={selectedHubId}
              onChange={(e) => onSelectHubId(e.target.value)}
              className="appearance-none bg-slate-100 hover:bg-slate-200/80 border border-slate-200 text-xs font-bold text-slate-800 py-1.5 pl-3 pr-7 rounded-full outline-none focus:border-blue-600 cursor-pointer transition-colors"
            >
              <option value="ALL">All Hubs (1,500)</option>
              {hubList.map((h) => (
                <option key={h.hub_id} value={h.hub_id}>
                  {h.hub_id} ({h.city})
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-2.5 pointer-events-none" />
          </div>
        </div>

        {/* Circular Black Calendar Icon Pill showing Date & Active Hub */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#0F172A] text-white flex items-center justify-center shadow-xs shrink-0">
            <Calendar className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex-1 bg-slate-50 border border-slate-200/80 rounded-full px-3 py-1.5 flex items-center justify-between text-xs font-medium text-slate-800">
            <span className="font-semibold text-slate-800 text-[11px] sm:text-xs">
              {selectedHubId === 'ALL'
                ? 'HYD-04 • National Core Hub'
                : `HYD-04 • ${activeHubData.city} Core Hub`}
            </span>
            <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100/80 px-2.5 py-0.5 rounded-full shrink-0">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              10 Nov 2026 • Active Shift
            </span>
          </div>
        </div>
      </div>

      {/* 2. Hero KPI Card: Deep Midnight Slate (#0F172A) with Electric Cobalt (#2563EB) & Emerald (#10B981) (4 cols) */}
      <div className="md:col-span-4 bg-[#0F172A] text-white rounded-[24px] p-5 shadow-[0_8px_25px_rgba(15,23,42,0.18)] border border-slate-800 flex flex-col justify-between relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute -right-8 -bottom-8 w-44 h-44 rounded-full bg-blue-600/10 blur-xl pointer-events-none" />

        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 tracking-wider uppercase flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-blue-400" />
              <span>Active Shipments</span>
            </span>
            {/* Rounded Pill Delta Badge (#E11D48 Rose Crimson or Emerald) */}
            <span className="bg-[#E11D48] text-white font-bold text-xs px-2.5 py-0.5 rounded-full shadow-xs flex items-center gap-1">
              -{activeHubData.ndr_count} NDR
            </span>
          </div>

          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="text-4xl font-extrabold tracking-tight text-white font-mono">
              {activeHubData.active_shipments.toLocaleString()}
            </span>
            <span className="text-xs text-slate-400 font-medium">
              Parcels in Flight
            </span>
          </div>
        </div>

        {/* Bottom Electric Cobalt (#2563EB) Progress Bar */}
        <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-medium">
              First-Attempt Delivery Rate (FADR)
            </span>
            <span className="font-extrabold text-blue-400 font-mono">
              {activeHubData.fadr_pct.toFixed(1)}%
            </span>
          </div>

          {/* Electric Cobalt Progress Bar */}
          <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-blue-400 transition-all duration-700 shadow-sm"
              style={{ width: `${Math.min(activeHubData.fadr_pct, 100)}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Target: {targetFadrSla.toFixed(1)}%</span>
            <span className="text-emerald-400 font-semibold">OTD: {activeHubData.otd_pct.toFixed(1)}%</span>
          </div>
        </div>
      </div>

      {/* 3. Secondary Telemetry Card: Warm Amber-Gold (#F59E0B) with Midnight Waveform (4 cols) */}
      <div className="md:col-span-4 bg-[#F59E0B] text-white rounded-[24px] p-5 shadow-[0_8px_25px_rgba(245,158,11,0.2)] flex flex-col justify-between relative overflow-hidden">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-amber-950 uppercase tracking-wider">
              ETA Window Coverage
            </span>
            {/* Floating Tooltip Pill */}
            <span className="bg-white text-slate-900 font-extrabold text-xs px-3 py-1 rounded-full shadow-md animate-in fade-in font-mono">
              {activeWave?.eta_coverage_pct || activeHubData.eta_coverage_pct}% Covered
            </span>
          </div>

          <p className="text-xs text-amber-950/80 font-semibold mt-1">
            Wave {activeWave.wave_id} ({activeWave.time_slot}) • {activeWave.planned_packages} Planned Pkgs
          </p>
        </div>

        {/* Equalizer-Style Vertical Bar Chart in Midnight Slate (#0F172A) */}
        <div className="mt-3 pt-2">
          <div className="h-20 flex items-end justify-around gap-2 px-1">
            {dispatchWaves.map((wave) => {
              const isSelected = wave.wave_id === selectedWaveId;
              const isHovered = wave.wave_id === hoveredWaveId;
              const heightPct = Math.max(30, Math.min(100, (wave.eta_coverage_pct - 80) * 5));

              return (
                <button
                  key={wave.wave_id}
                  type="button"
                  onClick={() => onSelectWaveId(wave.wave_id)}
                  onMouseEnter={() => setHoveredWaveId(wave.wave_id)}
                  onMouseLeave={() => setHoveredWaveId(null)}
                  className="flex-1 flex flex-col items-center gap-1 group focus:outline-none cursor-pointer"
                >
                  <div className="w-full flex justify-center h-16 items-end">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-[20px] rounded-full transition-all duration-300 ${
                        isSelected || isHovered
                          ? 'bg-[#0F172A] ring-2 ring-white scale-y-105 shadow-sm'
                          : 'bg-[#0F172A]/75 hover:bg-[#0F172A]'
                      }`}
                    />
                  </div>
                  <span
                    className={`text-[10px] font-bold ${
                      isSelected ? 'text-slate-950 underline font-black' : 'text-amber-950'
                    }`}
                  >
                    {wave.time_slot}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
