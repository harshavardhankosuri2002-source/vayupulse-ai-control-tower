import React, { useState } from 'react';
import {
  Search,
  Layers,
  Play,
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  Settings,
  Command
} from 'lucide-react';
import { NdrQueueItem } from '../types/dispatch';

export type ActiveTab = 'overview' | 'ndr-queue' | 'address-digipin' | 'governance';

interface NavigationProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  ndrQueue: NdrQueueItem[];
  onSelectNdrItem: (item: NdrQueueItem) => void;
  onRunSimulation: () => void;
  isSimulating: boolean;
  onOpenAiAgent: () => void;
  piiMasked: boolean;
  onTogglePiiMask: () => void;
  onOpenSettings: () => void;
  onOpenCommandPalette?: () => void;
  ndrCount?: number;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  ndrQueue,
  onSelectNdrItem,
  onRunSimulation,
  isSimulating,
  onOpenAiAgent,
  piiMasked,
  onTogglePiiMask,
  onOpenSettings,
  onOpenCommandPalette,
  ndrCount
}) => {
  const [showSearchResults, setShowSearchResults] = useState(false);

  const activeNdrCount =
    ndrCount ??
    ndrQueue.filter(
      (n) =>
        !n.case_status.startsWith('RESOLVED') &&
        n.case_status !== 'REATTEMPT_APPROVED' &&
        n.case_status !== 'REATTEMPT_SCHEDULED'
    ).length;

  const searchResults = searchQuery.trim()
    ? ndrQueue.filter(
        (s) =>
          s.ndr_case_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.order_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.digipin.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.locality.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.pin_code.includes(searchQuery) ||
          s.carrier_code.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <header className="h-16 w-full bg-white/95 backdrop-blur-md rounded-[28px] border border-[#E2E8F0] px-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex items-center justify-between gap-3 shrink-0 flex-nowrap overflow-x-auto scrollbar-none">
      {/* Left: Brand Logo & 4 Pill Tabs */}
      <div className="flex items-center gap-3 shrink-0">
        {/* Rebranded VayuPulse AI Logo */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-[#0F172A] flex items-center justify-center text-white shadow-sm shrink-0">
            <Layers className="w-4 h-4 text-amber-300" />
          </div>
          <div className="hidden xl:block">
            <div className="flex items-center gap-1.5 leading-none">
              <h1 className="font-black text-sm tracking-tight text-slate-900">VayuPulse AI</h1>
              <span className="bg-blue-50 text-blue-700 font-extrabold text-[9px] px-1.5 py-0.5 rounded-full border border-blue-200">
                Control Tower
              </span>
            </div>
            <span className="text-[9px] text-slate-400 font-bold tracking-wide uppercase block mt-0.5">
              Autonomous Last-Mile
            </span>
          </div>
        </div>

        {/* 4 Pill Tab Switcher */}
        <nav className="flex items-center bg-[#F1F5F9] p-1 rounded-full border border-slate-200 shrink-0">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-[#0F172A] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('ndr-queue')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'ndr-queue'
                ? 'bg-[#0F172A] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>NDR Queue</span>
            <span className="bg-[#E11D48] text-white font-mono font-extrabold text-[10px] px-1.5 py-0.2 rounded-full leading-none">
              {activeNdrCount}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('address-digipin')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'address-digipin'
                ? 'bg-[#0F172A] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Address & DIGIPIN
          </button>
          <button
            onClick={() => setActiveTab('governance')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'governance'
                ? 'bg-[#0F172A] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Governance
          </button>
        </nav>
      </div>

      {/* Right: Cmd+K Search, DPDP Pill, Settings, AI Co-Pilot, Sim CTA */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Compact Cmd+K Search Input Button */}
        {onOpenCommandPalette ? (
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="flex items-center gap-2 px-3 py-1.5 text-xs bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-full text-slate-500 hover:text-slate-800 transition-all shrink-0 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden lg:inline font-medium text-slate-400 text-xs">
              Search Order, PIN, DIGIPIN...
            </span>
            <kbd className="text-[10px] font-mono bg-white border border-slate-200 text-slate-500 px-1.5 py-0.2 rounded shadow-2xs font-bold">
              ⌘K
            </kbd>
          </button>
        ) : (
          <div className="relative">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchResults(true);
                }}
                onFocus={() => setShowSearchResults(true)}
                placeholder="Search Order, PIN, DIGIPIN..."
                className="w-36 lg:w-48 pl-8 pr-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-full outline-none focus:border-blue-600 focus:bg-white text-slate-800 placeholder-slate-400 transition-all font-medium"
              />
            </div>

            {showSearchResults && searchQuery.trim() && (
              <div className="absolute top-full mt-2 right-0 w-80 bg-white rounded-2xl border border-slate-200 shadow-xl z-50 p-2 max-h-72 overflow-y-auto">
                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Matching Exceptions ({searchResults.length})
                </div>
                {searchResults.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-500">No records found</div>
                ) : (
                  searchResults.map((s) => (
                    <button
                      key={s.ndr_case_id}
                      onClick={() => {
                        onSelectNdrItem(s);
                        setShowSearchResults(false);
                      }}
                      className="w-full text-left p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between transition-colors text-xs cursor-pointer"
                    >
                      <div>
                        <div className="font-semibold text-slate-900">
                          {s.ndr_case_id} • {s.order_id}
                        </div>
                        <div className="text-[11px] text-slate-500">{s.locality}, {s.city}</div>
                        <div className="font-mono text-[10px] text-blue-700">{s.digipin}</div>
                      </div>
                      <div className="text-right">
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            s.case_status.startsWith('RESOLVED')
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {s.ndr_reason_code}
                        </span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* DPDP PII Quick-Toggle Pill */}
        <button
          type="button"
          onClick={onTogglePiiMask}
          title={piiMasked ? 'Click to Unmask PII (Audited under DPDP Act)' : 'Click to Mask PII'}
          className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer border shrink-0 ${
            piiMasked
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
              : 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100 animate-pulse'
          }`}
        >
          {piiMasked ? (
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          ) : (
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
          )}
          <span className="hidden sm:inline">{piiMasked ? 'DPDP: Masked' : 'DPDP: UNMASKED'}</span>
        </button>

        {/* Settings Gear Button */}
        <button
          type="button"
          onClick={onOpenSettings}
          title="Open Control Tower Settings & Thresholds"
          className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer border border-slate-200 shrink-0"
        >
          <Settings className="w-3.5 h-3.5" />
        </button>

        {/* AI Co-Pilot Drawer Trigger Button */}
        <button
          type="button"
          onClick={onOpenAiAgent}
          title="Open AI Conversational Co-Pilot"
          className="bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 px-3 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95 shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
          <span className="hidden md:inline">AI Co-Pilot</span>
        </button>

        {/* Solid Black Pill CTA Button: "Run Dispatch Sim" */}
        <button
          onClick={onRunSimulation}
          disabled={isSimulating}
          className="bg-[#0F172A] hover:bg-slate-800 text-white px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all active:scale-95 disabled:opacity-70 cursor-pointer shrink-0"
        >
          {isSimulating ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Simulating...</span>
            </>
          ) : (
            <>
              <Play className="w-3 h-3 text-amber-400 fill-amber-400" />
              <span>Run Dispatch Sim</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};
