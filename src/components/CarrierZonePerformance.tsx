import React, { useState } from 'react';
import {
  Settings,
  ChevronDown,
  ArrowUpRight,
  SlidersHorizontal,
  Sparkles
} from 'lucide-react';
import { PinCohort, CarrierScorecardItem } from '../types/dispatch';

interface CarrierZonePerformanceProps {
  cohorts: PinCohort[];
  carriers: CarrierScorecardItem[];
  pendingExceptionsCount: number;
  onOpenExceptionDrawer: () => void;
  onOpenAiAgent: () => void;
  selectedHubId: string;
  onSelectHubId: (id: string) => void;
}

export const CarrierZonePerformance: React.FC<CarrierZonePerformanceProps> = ({
  cohorts,
  carriers,
  pendingExceptionsCount,
  onOpenExceptionDrawer,
  onOpenAiAgent,
  selectedHubId,
  onSelectHubId
}) => {
  const [useNormalizedFadr, setUseNormalizedFadr] = useState(false);
  const [hoveredCohortPin, setHoveredCohortPin] = useState<string | null>(null);

  // Filter cohorts: if selectedHubId !== 'ALL', filter by that hub, else show top cohorts
  const displayedCohorts = selectedHubId === 'ALL'
    ? cohorts.slice(0, 7)
    : cohorts.filter((c) => c.hub_id === selectedHubId).length > 0
      ? cohorts.filter((c) => c.hub_id === selectedHubId)
      : cohorts.slice(0, 6);

  // Proportional height scaling based on fadr_pct
  const minFadr = Math.min(...displayedCohorts.map((c) => c.fadr_pct), 70);
  const maxFadr = Math.max(...displayedCohorts.map((c) => c.fadr_pct), 96);
  const getBarHeightPercent = (fadr: number) => {
    if (maxFadr === minFadr) return 70;
    return 30 + ((fadr - minFadr) / (maxFadr - minFadr)) * 70;
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* 1. SLA & Recovery Trend Bar Chart Card from pilotData.pin_cohorts */}
      <div className="bg-white rounded-[24px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#E5E5E5]/60 flex flex-col justify-between">
        {/* Header: SLA & Recovery Trend + Hub Filter Dropdown + Settings Gear */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
          <div>
            <h3 className="font-extrabold text-base text-zinc-900 tracking-tight">
              SLA & Recovery Trend
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              PIN-Code Cohorts FADR vs Baseline & Cost Per Delivery
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Hub Selector */}
            <div className="relative">
              <select
                value={selectedHubId}
                onChange={(e) => onSelectHubId(e.target.value)}
                className="appearance-none bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-xs font-semibold text-zinc-800 py-1.5 pl-3 pr-8 rounded-full outline-none focus:border-plum cursor-pointer"
              >
                <option value="ALL">All Hubs (1,500)</option>
                <option value="HUB-HYD">HUB-HYD (Hyderabad)</option>
                <option value="HUB-BEN">HUB-BEN (Bengaluru)</option>
                <option value="HUB-MUM">HUB-MUM (Mumbai)</option>
                <option value="HUB-CHE">HUB-CHE (Chennai)</option>
                <option value="HUB-DEL">HUB-DEL (Delhi)</option>
                <option value="HUB-PUN">HUB-PUN (Pune)</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-500 absolute right-2.5 top-2.5 pointer-events-none" />
            </div>

            <button
              title="Metric Parameters"
              className="w-8 h-8 rounded-full bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-zinc-600 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Dynamic Vertical Rounded Bar Chart across PIN Cohorts */}
        <div className="mt-4 pt-2">
          <div className="h-48 flex items-end justify-between gap-2.5 px-2">
            {displayedCohorts.map((c, idx) => {
              const isHovered = hoveredCohortPin === c.pin_code || (hoveredCohortPin === null && idx === 0);
              const heightPct = getBarHeightPercent(c.fadr_pct);
              const isPositive = c.delta_vs_baseline_pct >= 0;

              return (
                <div
                  key={`${c.hub_id}-${c.pin_code}`}
                  onMouseEnter={() => setHoveredCohortPin(c.pin_code)}
                  className="flex-1 flex flex-col items-center gap-1.5 cursor-pointer group"
                >
                  {/* Floating Tooltip / Delta Badge */}
                  <div className="h-8 flex items-end justify-center">
                    {isHovered ? (
                      <div className="bg-[#18181B] text-white text-[10px] font-mono font-bold px-2 py-0.5 rounded-full shadow-md animate-in fade-in whitespace-nowrap">
                        ₹{c.cost_per_delivery_inr.toFixed(2)}
                      </div>
                    ) : (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5 ${isPositive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                          }`}
                      >
                        {isPositive ? '+' : ''}{c.delta_vs_baseline_pct.toFixed(1)}%
                      </span>
                    )}
                  </div>

                  {/* Vertical Rounded Bar */}
                  <div className="w-full flex justify-center h-28 items-end">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-[26px] rounded-t-xl transition-all duration-300 relative ${isHovered
                          ? 'bg-blue-600 shadow-md ring-2 ring-blue-600/30'
                          : 'bg-slate-200 group-hover:bg-blue-500/60'
                        }`}
                    >
                      {c.fadr_pct >= 94 && (
                        <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-1.5 bg-amber-400 rounded-full" />
                      )}
                    </div>
                  </div>

                  {/* PIN Label & Locality */}
                  <div className="text-center">
                    <span
                      className={`text-[11px] font-mono font-bold block ${isHovered ? 'text-zinc-950 font-extrabold' : 'text-zinc-600'
                        }`}
                    >
                      {c.pin_code}
                    </span>
                    <div className="text-[9px] text-zinc-400 leading-none truncate max-w-[60px]" title={c.locality}>
                      {c.locality}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-3 pt-2.5 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-500">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-blue-600" />
              <strong>Cobalt Blue:</strong> Active Pin Cohort (Proportional FADR Scale)
            </span>
            <span className="font-semibold text-emerald-700">
              Mean Hub OTD: {(displayedCohorts.reduce((acc, c) => acc + c.otd_pct, 0) / (displayedCohorts.length || 1)).toFixed(1)}%
            </span>
          </div>
        </div>
      </div>

      {/* 2. Bottom-Right Split: Carrier Scorecard Table + Matte Black Action Card */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 w-full">
        {/* Carrier Scorecard Table from pilotData.carrier_scorecard */}
        <div className="md:col-span-7 bg-white rounded-[24px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#E5E5E5]/60 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
            <div>
              <h4 className="font-bold text-sm text-zinc-900">Carrier Scorecard</h4>
              <p className="text-[11px] text-zinc-500">
                {useNormalizedFadr ? 'Cohort-Normalized FADR' : 'Raw Observed FADR'}
              </p>
            </div>

            {/* Toggle between Raw FADR and Cohort-Normalized FADR */}
            <button
              onClick={() => setUseNormalizedFadr(!useNormalizedFadr)}
              className={`flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full border transition-all cursor-pointer ${useNormalizedFadr
                  ? 'bg-purple-50 text-plum border-purple-200 shadow-xs'
                  : 'bg-zinc-100 text-zinc-700 border-zinc-200'
                }`}
            >
              <SlidersHorizontal className="w-3 h-3" />
              <span>{useNormalizedFadr ? 'Normalized FADR' : 'Raw FADR'}</span>
            </button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-zinc-400 text-[10px] uppercase border-b border-zinc-100">
                  <th className="pb-1.5 font-bold">Carrier</th>
                  <th className="pb-1.5 font-bold text-center">ACS / CAP</th>
                  <th className="pb-1.5 font-bold text-right">Cost/Del</th>
                  <th className="pb-1.5 font-bold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50 font-medium">
                {carriers.map((car) => {
                  const displayFadr = useNormalizedFadr ? car.normalized_fadr_pct : car.raw_fadr_pct;
                  return (
                    <tr key={car.carrier_id} className="hover:bg-zinc-50/80 transition-colors">
                      <td className="py-2.5">
                        <div className="font-bold text-zinc-900">{car.name}</div>
                        <div className="text-[10px] text-zinc-400 font-mono">
                          {car.code} • {displayFadr.toFixed(1)}% FADR ({car.shipments} pkgs)
                        </div>
                      </td>
                      <td className="py-2.5 text-center font-mono">
                        <span className="text-zinc-900 font-bold">{car.mean_acs.toFixed(1)}</span>
                        <span className="text-zinc-400 mx-1">/</span>
                        <span className="text-zinc-600">{car.mean_cap.toFixed(1)}</span>
                      </td>
                      <td className="py-2.5 text-right font-mono font-bold text-zinc-900">
                        ₹{car.cost_per_delivery_inr.toFixed(2)}
                      </td>
                      <td className="py-2.5 text-right">
                        <span
                          className={`inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full ${car.status === 'Optimal'
                              ? 'bg-emerald-50 text-emerald-800'
                              : car.status === 'Watchlist'
                                ? 'bg-blue-50 text-blue-800'
                                : 'bg-amber-50 text-amber-800'
                            }`}
                        >
                          {car.status === 'Optimal' ? '↗' : '↘'} {car.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Accent Bento Card 3: Matte Charcoal/Obsidian Action Callout Card */}
        <div className="md:col-span-5 bg-[#18181B] text-white rounded-[24px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.12)] flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                Action Callout Card
              </span>
              <button
                type="button"
                onClick={onOpenAiAgent}
                className="bg-purple-500/20 hover:bg-purple-500/30 text-amber-300 border border-purple-500/40 text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3 h-3 text-amber-300 fill-amber-300" />
                <span>AI Co-Pilot</span>
              </button>
            </div>

            <h3 className="text-lg font-extrabold text-white mt-2 leading-snug">
              NDR Triage & AI Resolution
            </h3>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
              Standardized taxonomy triage engine for Unreachable vs Unavailable consignees.
            </p>
          </div>

          {/* Progress Indicator Line & Count */}
          <div className="mt-4 pt-3 border-t border-zinc-800">
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-2xl font-extrabold text-white tracking-tight">
                {pendingExceptionsCount} Active
              </span>
              <span className="text-xs text-zinc-400">Exceptions Requiring Touch</span>
            </div>

            {/* Progress line */}
            <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden mb-4">
              <div className="h-full bg-gradient-to-r from-amber-400 to-rose-500 w-[68%] rounded-full" />
            </div>

            {/* Bottom Controls */}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onOpenAiAgent}
                className="text-[11px] text-amber-300 font-bold hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Chat with AI Co-Pilot</span>
              </button>

              <button
                type="button"
                onClick={onOpenExceptionDrawer}
                title="Launch Exception Resolution Drawer"
                className="w-10 h-10 rounded-full bg-white text-[#18181B] flex items-center justify-center font-extrabold shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                <ArrowUpRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
