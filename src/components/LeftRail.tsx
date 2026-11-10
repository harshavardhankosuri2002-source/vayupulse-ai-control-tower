import React from 'react';
import {
  LayoutDashboard,
  AlertOctagon,
  Compass,
  Truck,
  Code2,
  ShieldCheck,
  Sparkles,
  Settings
} from 'lucide-react';
import { ActiveTab } from './Navigation';

interface LeftRailProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenAuditLogs: () => void;
  onOpenEpcisModal: () => void;
  onOpenAiAgent: () => void;
  onOpenSettings?: () => void;
}

export const LeftRail: React.FC<LeftRailProps> = ({
  activeTab,
  setActiveTab,
  onOpenAuditLogs,
  onOpenEpcisModal,
  onOpenAiAgent,
  onOpenSettings
}) => {
  return (
    <aside className="hidden md:flex flex-col items-center justify-between py-6 px-2 w-16 bg-white/90 backdrop-blur-md rounded-[32px] border border-slate-200 shadow-[0_4px_20px_rgba(0,0,0,0.03)] shrink-0 h-full">
      {/* Top Action Icons */}
      <div className="flex flex-col items-center gap-3">
        {/* Tab 1: Overview */}
        <button
          onClick={() => setActiveTab('overview')}
          title="Overview Bento Dashboard"
          className={`w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer ${
            activeTab === 'overview'
              ? 'bg-[#0F172A] text-white shadow-md'
              : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
        </button>

        {/* Tab 2: NDR Queue */}
        <button
          onClick={() => setActiveTab('ndr-queue')}
          title="NDR Exception Queue"
          className={`w-11 h-11 rounded-full flex items-center justify-center transition-all relative cursor-pointer ${
            activeTab === 'ndr-queue'
              ? 'bg-[#0F172A] text-white shadow-md'
              : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <AlertOctagon className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500" />
        </button>

        {/* Tab 3: Address & DIGIPIN */}
        <button
          onClick={() => setActiveTab('address-digipin')}
          title="Address Intelligence & DIGIPIN"
          className={`w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer ${
            activeTab === 'address-digipin'
              ? 'bg-[#0F172A] text-white shadow-md'
              : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Compass className="w-5 h-5" />
        </button>

        {/* Tab 4: Governance */}
        <button
          onClick={() => setActiveTab('governance')}
          title="Fleet Governance & DPDP"
          className={`w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer ${
            activeTab === 'governance'
              ? 'bg-[#0F172A] text-white shadow-md'
              : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Truck className="w-5 h-5" />
        </button>

        <div className="w-8 h-[1px] bg-slate-200 my-1" />

        {/* AI Agent Trigger */}
        <button
          onClick={onOpenAiAgent}
          title="AI Conversational Co-Pilot"
          className="w-11 h-11 rounded-full bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center hover:scale-105 transition-all shadow-xs cursor-pointer"
        >
          <Sparkles className="w-5 h-5 text-amber-500 fill-amber-400" />
        </button>

        {/* Modal Shortcut: Schema */}
        <button
          onClick={onOpenEpcisModal}
          title="KPI Dictionary & Schema"
          className="w-11 h-11 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-all cursor-pointer"
        >
          <Code2 className="w-5 h-5" />
        </button>
      </div>

      {/* Bottom Icons: Settings & Audit Trail Log */}
      <div className="flex flex-col items-center gap-3">
        {onOpenSettings && (
          <button
            onClick={onOpenSettings}
            title="Control Tower Settings & Thresholds"
            className="w-11 h-11 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-all cursor-pointer"
          >
            <Settings className="w-5 h-5" />
          </button>
        )}

        <button
          onClick={onOpenAuditLogs}
          title="Immutable HITL Audit Trail"
          className="w-11 h-11 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-all cursor-pointer"
        >
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
        </button>
      </div>
    </aside>
  );
};
