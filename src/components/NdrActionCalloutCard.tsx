import React from 'react';
import { ArrowUpRight, Sparkles, Send, AlertTriangle, Layers } from 'lucide-react';

interface NdrActionCalloutCardProps {
  pendingExceptionsCount: number;
  onOpenExceptionDrawer: () => void;
  onOpenAiAgent: () => void;
  onOpenRealtimeAlert?: () => void;
  onOpenBatchAlert?: () => void;
}

export const NdrActionCalloutCard: React.FC<NdrActionCalloutCardProps> = ({
  pendingExceptionsCount,
  onOpenExceptionDrawer,
  onOpenAiAgent,
  onOpenRealtimeAlert,
  onOpenBatchAlert
}) => {
  return (
    <div className="bg-[#0F172A] text-white rounded-[24px] p-5 shadow-[0_8px_25px_rgba(15,23,42,0.18)] border border-slate-800 flex flex-col justify-between relative overflow-hidden group h-full">
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

      <div>
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span>NDR Exception Triage</span>
          </span>
          <button
            type="button"
            onClick={onOpenAiAgent}
            className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/40 text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3 h-3 text-amber-300 fill-amber-300" />
            <span>AI Co-Pilot</span>
          </button>
        </div>

        <h3 className="text-base font-extrabold text-white mt-2 leading-snug">
          Real-Time Triage &amp; Alerts
        </h3>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
          Trigger multi-channel alerts and automated customer re-attempts.
        </p>
      </div>

      {/* Progress Indicator Line & Count */}
      <div className="mt-4 pt-3 border-t border-slate-800/80">
        <div className="flex items-baseline justify-between mb-1.5">
          <span className="text-2xl font-extrabold text-white tracking-tight font-mono">
            {pendingExceptionsCount} Active
          </span>
          <span className="text-[11px] text-slate-400">Requires Dispatcher Touch</span>
        </div>

        {/* Progress line */}
        <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden mb-3">
          <div className="h-full bg-gradient-to-r from-amber-400 via-rose-500 to-blue-500 w-[68%] rounded-full" />
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          {onOpenRealtimeAlert && (
            <button
              type="button"
              onClick={onOpenRealtimeAlert}
              className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send Real-Time Alert</span>
            </button>
          )}

          {onOpenBatchAlert && (
            <button
              type="button"
              onClick={onOpenBatchAlert}
              className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all border border-slate-700 cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5 text-blue-400" />
              <span>Open Batch Triage Matrix</span>
            </button>
          )}

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={onOpenAiAgent}
              className="text-[11px] text-blue-400 hover:text-blue-300 font-bold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Ask AI Co-Pilot</span>
            </button>

            <button
              type="button"
              onClick={onOpenExceptionDrawer}
              title="Launch Full Exception Resolution Drawer"
              className="w-8 h-8 rounded-full bg-white text-slate-900 flex items-center justify-center font-extrabold shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
