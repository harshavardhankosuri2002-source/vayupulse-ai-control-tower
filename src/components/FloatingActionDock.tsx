import React from 'react';
import { Sparkles, Send, Radio, Zap, PhoneCall } from 'lucide-react';

interface FloatingActionDockProps {
  onOpenAiAgent: () => void;
  onOpenQuickAlert: () => void;
  onOpenLiveTelemetry: () => void;
  onOpenVoiceCall?: () => void;
  pendingExceptionsCount: number;
}

export const FloatingActionDock: React.FC<FloatingActionDockProps> = ({
  onOpenAiAgent,
  onOpenQuickAlert,
  onOpenLiveTelemetry,
  onOpenVoiceCall,
  pendingExceptionsCount
}) => {
  return (
    <div className="fixed bottom-5 right-5 z-40 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex items-center gap-2 p-1.5 pl-2.5 pr-2 rounded-full bg-slate-900/95 backdrop-blur-md border border-slate-700/80 shadow-[0_10px_35px_rgba(15,23,42,0.4)] text-white">
        {/* 1. Ask VayuPulse AI Co-Pilot (Cobalt/Amber Pulse Button) */}
        <button
          type="button"
          onClick={onOpenAiAgent}
          title="Open VayuPulse AI Co-Pilot & Customer Coordinator"
          className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-xs shadow-md shadow-blue-600/30 transition-all cursor-pointer transform hover:scale-[1.03] active:scale-[0.98] group"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300 animate-pulse group-hover:rotate-12 transition-transform" />
          <span>✦ Ask VayuPulse AI</span>
        </button>

        {/* Divider */}
        <div className="h-4 w-px bg-slate-700" />

        {/* 2. AI Voice Call Simulator Button */}
        {onOpenVoiceCall && (
          <>
            <button
              type="button"
              onClick={onOpenVoiceCall}
              title="Call Receiver & Take Delivery Quality Feedback"
              className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold transition-all cursor-pointer shadow-sm hover:scale-[1.02] active:scale-[0.98]"
            >
              <PhoneCall className="w-3.5 h-3.5 text-emerald-200 animate-bounce" />
              <span>📞 Call & Take Feedback</span>
            </button>
            <div className="h-4 w-px bg-slate-700" />
          </>
        )}

        {/* 3. Quick Alert Button */}
        <button
          type="button"
          onClick={onOpenQuickAlert}
          title="Send Real-Time WhatsApp & Email Alert"
          className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-slate-800 hover:bg-slate-700/90 text-white text-xs font-bold transition-all cursor-pointer hover:text-amber-300"
        >
          <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          <span>⚡ Quick Alert</span>
          {pendingExceptionsCount > 0 && (
            <span className="bg-rose-500 text-white text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full ml-0.5">
              {pendingExceptionsCount}
            </span>
          )}
        </button>

        {/* Divider */}
        <div className="h-4 w-px bg-slate-700" />

        {/* 4. Live Telemetry Feed Button */}
        <button
          type="button"
          onClick={onOpenLiveTelemetry}
          title="Open GS1 EPCIS Telemetry Feed & GPS Freshness"
          className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-slate-800 hover:bg-slate-700/90 text-slate-200 hover:text-white text-xs font-bold transition-all cursor-pointer relative"
        >
          <div className="relative flex items-center justify-center">
            <Radio className="w-3.5 h-3.5 text-emerald-400" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 animate-ping opacity-75" />
          </div>
          <span className="hidden sm:inline">📡 Telemetry</span>
          <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-950/80 px-1.5 py-0.2 rounded-full border border-emerald-800">
            LIVE
          </span>
        </button>
      </div>
    </div>
  );
};

