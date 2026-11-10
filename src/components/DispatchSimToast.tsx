import React from 'react';
import { Sparkles, CheckCircle2, TrendingUp, X } from 'lucide-react';

interface DispatchSimToastProps {
  message: string | null;
  onClose: () => void;
}

export const DispatchSimToast: React.FC<DispatchSimToastProps> = ({ message, onClose }) => {
  if (!message) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md bg-[#18181B] text-white p-4 rounded-2xl shadow-modal border border-zinc-700 flex items-start gap-3 animate-in slide-in-from-bottom duration-300">
      <div className="w-8 h-8 rounded-full bg-amber-400 text-[#18181B] flex items-center justify-center shrink-0 font-bold">
        <Sparkles className="w-4 h-4" />
      </div>
      <div className="flex-1 text-xs">
        <div className="font-bold text-sm text-white flex items-center gap-1.5">
          <span>Dispatch Sim Engine Result</span>
          <span className="bg-emerald-500/20 text-emerald-400 text-[10px] px-2 py-0.5 rounded-full border border-emerald-500/30">
            Live Pulse
          </span>
        </div>
        <p className="text-zinc-300 mt-1 leading-relaxed">{message}</p>
      </div>
      <button
        onClick={onClose}
        className="w-6 h-6 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center transition-colors"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

