import React, { useState } from 'react';
import {
  X,
  AlertCircle,
  MessageSquare,
  Navigation,
  RefreshCw,
  Ban,
  ShieldAlert,
  PhoneCall,
  CheckCircle2
} from 'lucide-react';
import { NdrQueueItem } from '../../types/dispatch';

interface ExceptionDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  ndrQueue: NdrQueueItem[];
  onOpenWhatsApp: (item: NdrQueueItem) => void;
  onOpenDigipin: (item: NdrQueueItem) => void;
  onApprove2ndAttempt: (caseId: string) => void;
  onEscalateRTO: (caseId: string) => void;
  onOpenVoiceCall?: (item: NdrQueueItem) => void;
  piiMasked: boolean;
}

export const ExceptionDrawer: React.FC<ExceptionDrawerProps> = ({
  isOpen,
  onClose,
  ndrQueue,
  onOpenWhatsApp,
  onOpenDigipin,
  onApprove2ndAttempt,
  onEscalateRTO,
  onOpenVoiceCall,
  piiMasked
}) => {
  if (!isOpen) return null;

  const [selectedFilter, setSelectedFilter] = useState<string>('ALL');

  // Filter only active / open exceptions
  const activeExceptions = ndrQueue.filter(
    (item) => !item.case_status.startsWith('RESOLVED') && item.case_status !== 'REATTEMPT_APPROVED'
  );

  const displayedList = selectedFilter === 'ALL'
    ? activeExceptions
    : activeExceptions.filter((item) => item.ndr_reason_code === selectedFilter);

  const maskPhone = (phone: string) =>
    !piiMasked ? phone.replace('****', '9821') : phone;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col transform transition-transform ease-out duration-300">
        {/* Drawer Header */}
        <div className="bg-[#18181B] text-white p-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-rose-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold">NDR Triage & HITL Resolution Workbench</h2>
                <span className="bg-rose-500/20 text-rose-400 border border-rose-500/40 text-xs px-2.5 py-0.5 rounded-full font-mono font-semibold">
                  {activeExceptions.length} Active
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                Operator Control Tower • Multi-Hub Last-Mile Exception Dispatch
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Pills */}
        <div className="px-6 py-3.5 bg-zinc-50 border-b border-zinc-200 flex items-center gap-2 overflow-x-auto shrink-0 scrollbar-none">
          <button
            onClick={() => setSelectedFilter('ALL')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${selectedFilter === 'ALL'
                ? 'bg-zinc-900 text-white shadow-xs'
                : 'bg-white text-zinc-600 hover:bg-zinc-200/70 border border-zinc-200'
              }`}
          >
            All Pending ({activeExceptions.length})
          </button>
          <button
            onClick={() => setSelectedFilter('CUST-01')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${selectedFilter === 'CUST-01'
                ? 'bg-plum text-white shadow-xs'
                : 'bg-white text-zinc-600 hover:bg-zinc-200/70 border border-zinc-200'
              }`}
          >
            CUST-01 Unreachable
          </button>
          <button
            onClick={() => setSelectedFilter('CUST-02')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${selectedFilter === 'CUST-02'
                ? 'bg-plum text-white shadow-xs'
                : 'bg-white text-zinc-600 hover:bg-zinc-200/70 border border-zinc-200'
              }`}
          >
            CUST-02 Unavailable
          </button>
          <button
            onClick={() => setSelectedFilter('ADDR-02')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${selectedFilter === 'ADDR-02'
                ? 'bg-plum text-white shadow-xs'
                : 'bg-white text-zinc-600 hover:bg-zinc-200/70 border border-zinc-200'
              }`}
          >
            ADDR-02 Geofence
          </button>
          <button
            onClick={() => setSelectedFilter('ACCESS-01')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${selectedFilter === 'ACCESS-01'
                ? 'bg-plum text-white shadow-xs'
                : 'bg-white text-zinc-600 hover:bg-zinc-200/70 border border-zinc-200'
              }`}
          >
            ACCESS-01 Gated Gate
          </button>
        </div>

        {/* List of active exceptions */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {displayedList.length === 0 ? (
            <div className="p-12 text-center text-zinc-500 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <div className="font-semibold text-zinc-800 text-sm">All exceptions in this category resolved!</div>
              <p className="text-xs text-zinc-400">First-Attempt Delivery Rate is trending toward target 90.0%.</p>
            </div>
          ) : (
            displayedList.map((item) => (
              <div
                key={item.ndr_case_id}
                className="bg-white border border-zinc-200 hover:border-zinc-300 rounded-2xl p-5 shadow-sm space-y-4 transition-all"
              >
                {/* Header Row */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs bg-zinc-100 text-zinc-800 px-2 py-0.5 rounded">
                        {item.ndr_case_id}
                      </span>
                      <span className="font-bold text-sm text-zinc-900">{item.order_id}</span>
                      <span className="text-xs text-zinc-400">•</span>
                      <span className="font-mono text-xs text-zinc-600">{maskPhone(item.customer_masked_phone)}</span>
                    </div>

                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-xs text-zinc-500">{item.carrier_code}</span>
                      <span className="text-xs text-zinc-400">•</span>
                      <span className="font-mono text-xs text-zinc-500">{item.locality}, {item.city} ({item.pin_code})</span>
                      <span className="text-xs text-zinc-400">•</span>
                      <span className="font-mono text-xs font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded">
                        DIGIPIN: {item.digipin}
                      </span>
                    </div>
                  </div>

                  {/* Exception Badge */}
                  <div className="shrink-0 text-right">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${item.ndr_reason_code.startsWith('CUST')
                          ? 'bg-rose-100 text-rose-800'
                          : item.ndr_reason_code.startsWith('ADDR')
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-indigo-100 text-indigo-900'
                        }`}
                    >
                      <AlertCircle className="w-3.5 h-3.5" />
                      {item.ndr_reason_code}
                    </span>
                    <div className="text-[10px] text-zinc-400 mt-1">
                      {item.severity} • {item.detected_at.slice(11, 16)}
                    </div>
                  </div>
                </div>

                {/* Reason Banner */}
                <div className="bg-zinc-50 border border-zinc-200/80 rounded-xl p-3 text-xs space-y-1">
                  <div className="font-medium text-zinc-800 flex items-center gap-1.5">
                    <PhoneCall className="w-3.5 h-3.5 text-zinc-500" />
                    <span>Resolution Strategy:</span>
                  </div>
                  <p className="text-zinc-600 leading-relaxed">{item.recommended_resolution}</p>
                </div>

                {/* Landmark Snippet */}
                <div className="text-xs text-zinc-500 space-y-0.5">
                  <span className="font-medium text-zinc-700">Delivery Landmark: </span>
                  <span className="text-zinc-600">{item.landmark || item.address_line}</span>
                </div>

                {/* HITL Action Toolbar */}
                <div className="pt-2 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-zinc-500">
                      ACS: <strong className="text-zinc-800">{item.acs_score}</strong>
                    </span>
                    <span className="text-zinc-300">|</span>
                    <span className="text-[11px] text-zinc-500">
                      CAP: <strong className="text-zinc-800">{item.cap_score}</strong>
                    </span>
                    <span className="text-zinc-300">|</span>
                    <span className="text-[11px] font-mono text-zinc-700 font-bold">
                      ₹{item.order_value_inr.toFixed(0)} ({item.payment_mode})
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Action 0: AI Voice Call Simulator */}
                    {onOpenVoiceCall && (
                      <button
                        type="button"
                        onClick={() => onOpenVoiceCall(item)}
                        className="bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                        title="Call receiver's mobile number to coordinate delivery and take feedback"
                      >
                        <PhoneCall className="w-3.5 h-3.5 text-emerald-200" />
                        Call & Feedback
                      </button>
                    )}

                    {/* Action 1: WhatsApp Slot Link */}
                    <button
                      type="button"
                      onClick={() => onOpenWhatsApp(item)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      Send WhatsApp Link
                    </button>

                    {/* Action 2: Verify DIGIPIN */}
                    <button
                      type="button"
                      onClick={() => onOpenDigipin(item)}
                      className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                    >
                      <Navigation className="w-3.5 h-3.5 text-amber-300" />
                      Verify DIGIPIN
                    </button>

                    {/* Action 3: Approve 2nd Attempt */}
                    <button
                      type="button"
                      onClick={() => onApprove2ndAttempt(item.ndr_case_id)}
                      className="bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-zinc-600" />
                      Approve 2nd
                    </button>

                    {/* Action 4: Escalate RTO */}
                    <button
                      type="button"
                      onClick={() => onEscalateRTO(item.ndr_case_id)}
                      className="text-rose-600 hover:bg-rose-50 border border-rose-200 text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      RTO
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-zinc-50 border-t border-zinc-200 flex items-center justify-between text-xs text-zinc-600 shrink-0">
          <span>Enforces strict operator audit log per ISO/IEC 27001</span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#18181B] text-white rounded-full font-semibold hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
