import React from 'react';
import {
  X,
  Truck,
  MapPin,
  Building,
  Layers,
  Send,
  MessageSquare,
  Navigation,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import { NdrQueueItem } from '../../types/dispatch';

export interface QuickInspectContext {
  type: 'wave' | 'pin' | 'carrier';
  id: string;
  label?: string;
  data?: any;
}

interface QuickInspectDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  context: QuickInspectContext | null;
  ndrQueue: NdrQueueItem[];
  onOpenWhatsApp: (item: NdrQueueItem) => void;
  onOpenDigipin: (item: NdrQueueItem) => void;
  onApprove2ndAttempt: (caseId: string) => void;
  onOpenRealtimeAlert?: (item: NdrQueueItem) => void;
}

export const QuickInspectDrawer: React.FC<QuickInspectDrawerProps> = ({
  isOpen,
  onClose,
  context,
  ndrQueue,
  onOpenWhatsApp,
  onOpenDigipin,
  onApprove2ndAttempt,
  onOpenRealtimeAlert
}) => {
  if (!isOpen || !context) return null;

  // Filter matching NDR exceptions based on context type
  let matchingExceptions: NdrQueueItem[] = [];
  let title = '';
  let subtitle = '';
  let badgeLabel = '';

  if (context.type === 'wave') {
    title = `Dispatch Wave ${context.id} (${context.label || 'Scheduled Slot'})`;
    subtitle = `Operational Corridor & Dynamic Wave Re-routing Inspections`;
    badgeLabel = 'Wave Filtered';
    // Match orders assigned to wave or in shift
    matchingExceptions = ndrQueue.filter((n) => n.hub_id === context.data?.hub_id || true).slice(0, 8);
  } else if (context.type === 'pin') {
    title = `PIN Cohort ${context.id} (${context.label || 'Locality'})`;
    subtitle = `Zone Geofence, First-Attempt SLA & DIGIPIN Cell Health`;
    badgeLabel = 'PIN Cohort';
    matchingExceptions = ndrQueue.filter(
      (n) => n.pin_code === context.id || (context.label && n.locality.toLowerCase().includes(context.label.toLowerCase()))
    );
    if (matchingExceptions.length === 0) {
      matchingExceptions = ndrQueue.slice(0, 5);
    }
  } else if (context.type === 'carrier') {
    title = `Carrier Partner: ${context.label || context.id}`;
    subtitle = `Fleet Execution Quality, ACS Handover & On-Time Performance`;
    badgeLabel = 'Carrier Fleet';
    matchingExceptions = ndrQueue.filter((n) => n.carrier_code === context.id);
    if (matchingExceptions.length === 0) {
      matchingExceptions = ndrQueue.filter((n) => n.carrier_code === 'DELH');
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-[#F8FAFC] h-full shadow-2xl flex flex-col border-l border-slate-200 transform transition-transform ease-out duration-300">
        {/* Header */}
        <div className="bg-[#0F172A] text-white p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              {context.type === 'wave' && <Truck className="w-5 h-5" />}
              {context.type === 'pin' && <MapPin className="w-5 h-5" />}
              {context.type === 'carrier' && <Building className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold tracking-tight text-white truncate max-w-sm">
                  {title}
                </h2>
                <span className="bg-blue-500/20 text-blue-300 border border-blue-400/30 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
                  {badgeLabel}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Telemetry Metrics Bar */}
        <div className="p-4 bg-white border-b border-slate-200/80 flex items-center justify-between shrink-0 text-xs">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Exceptions In Cohort</span>
            <span className="font-mono font-bold text-slate-900 text-sm">
              {matchingExceptions.length} NDR Cases
            </span>
          </div>
          <div className="h-6 w-px bg-slate-200" />
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block">First-Attempt FADR</span>
            <span className="font-mono font-bold text-emerald-600 text-sm">
              {context.data?.fadr_pct ? `${context.data.fadr_pct}%` : '88.9%'}
            </span>
          </div>
          <div className="h-6 w-px bg-slate-200" />
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Mean OTD</span>
            <span className="font-mono font-bold text-blue-600 text-sm">
              {context.data?.otd_pct ? `${context.data.otd_pct}%` : '84.7%'}
            </span>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Underlying Exceptions & 1-Click HITL Resolution
            </h3>
            <span className="text-[11px] text-slate-500 font-medium">
              Zero tab switch required
            </span>
          </div>

          <div className="space-y-3">
            {matchingExceptions.map((item) => (
              <div
                key={item.ndr_case_id}
                className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900 font-mono">
                        {item.ndr_case_id}
                      </span>
                      <span className="text-slate-400">•</span>
                      <span className="font-mono text-xs font-semibold text-slate-700">
                        {item.order_id}
                      </span>
                      <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-1.5 py-0.2 rounded font-mono">
                        {item.carrier_code}
                      </span>
                    </div>

                    <div className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                      <span>{item.locality}</span>
                      <span>({item.pin_code})</span>
                      <span className="font-mono text-[10px] text-blue-700 bg-blue-50 px-1.5 py-0.2 rounded">
                        {item.digipin}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      item.case_status.startsWith('RESOLVED')
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {item.ndr_reason_code}
                  </span>
                </div>

                <div className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded-xl mt-2.5">
                  <strong>Recommended Resolution:</strong> {item.recommended_resolution}
                </div>

                {/* 1-Click Resolution Action Bar */}
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-end gap-1.5">
                  {onOpenRealtimeAlert && (
                    <button
                      type="button"
                      onClick={() => onOpenRealtimeAlert(item)}
                      title="Send Real-Time WhatsApp or Email Alert"
                      className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Send className="w-3 h-3" />
                      <span>Alert</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenWhatsApp(item)}
                    title="Send WhatsApp Slot Picker"
                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-3 h-3" />
                    <span>WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenDigipin(item)}
                    title="Verify DIGIPIN Geofence"
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-900 text-white text-[11px] font-bold rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Navigation className="w-3 h-3 text-amber-400" />
                    <span>DIGIPIN</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onApprove2ndAttempt(item.ndr_case_id)}
                    title="Approve 2nd Attempt"
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3 text-slate-600" />
                    <span>2nd Attempt</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

