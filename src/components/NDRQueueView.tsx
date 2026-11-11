import React, { useState } from 'react';
import {
  AlertTriangle,
  PhoneOff,
  UserX,
  MapPinOff,
  Compass,
  ShieldAlert,
  MessageSquare,
  Navigation,
  RefreshCw,
  Ban,
  CheckCircle2,
  Search,
  Filter,
  CheckSquare,
  Square,
  Layers,
  ArrowRight,
  Send,
  PhoneCall
} from 'lucide-react';
import { NdrQueueItem } from '../types/dispatch';
import { maskPhone, maskAddressLine } from '../utils/piiMasking';
import { isNdrActive, isNdrProcessed } from '../utils/ndrStatus';

interface NDRQueueViewProps {
  ndrQueue: NdrQueueItem[];
  onOpenWhatsApp: (item: NdrQueueItem) => void;
  onOpenDigipin: (item: NdrQueueItem) => void;
  onApprove2ndAttempt: (caseId: string) => void;
  onEscalateRTO: (caseId: string) => void;
  onOpenRealtimeAlert?: (item: NdrQueueItem) => void;
  onOpenBatchAlert?: (items: NdrQueueItem[]) => void;
  onOpenVoiceCall?: (item: NdrQueueItem) => void;
  piiMasked: boolean;
  selectedHubId: string;
  onSelectHubId: (hub: string) => void;
  recoveredCount: number;
}

export const NDRQueueView: React.FC<NDRQueueViewProps> = ({
  ndrQueue,
  onOpenWhatsApp,
  onOpenDigipin,
  onApprove2ndAttempt,
  onEscalateRTO,
  onOpenRealtimeAlert,
  onOpenBatchAlert,
  onOpenVoiceCall,
  piiMasked,
  selectedHubId,
  onSelectHubId,
  recoveredCount
}) => {
  const [selectedReasonCode, setSelectedReasonCode] = useState<string>('ALL');
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  // Queue Visibility Mode: 'pending' (actionable), 'processed' (shift history), or 'all'
  const [queueViewMode, setQueueViewMode] = useState<'pending' | 'processed' | 'all'>('pending');

  // Filter by hub
  const hubFiltered = selectedHubId === 'ALL'
    ? ndrQueue
    : ndrQueue.filter((item) => item.hub_id === selectedHubId);

  // Dynamic reactive partitioning based on live case_status
  const activeNdrs = hubFiltered.filter(isNdrActive);
  const processedNdrs = hubFiltered.filter(isNdrProcessed);
  const activeCount = activeNdrs.length;
  // Shift recovered count combines the session recoveredCount and any resolved NDRs in this view
  const shiftRecoveredCount = Math.max(recoveredCount, processedNdrs.length);

  // Scoped list determined by queue visibility toggle
  const scopedList = queueViewMode === 'pending'
    ? activeNdrs
    : queueViewMode === 'processed'
      ? processedNdrs
      : hubFiltered;

  // Filter by reason code
  const reasonFiltered = selectedReasonCode === 'ALL'
    ? scopedList
    : scopedList.filter((item) => item.ndr_reason_code === selectedReasonCode);

  // Search filter
  const displayedList = reasonFiltered.filter((item) => {
    if (!searchFilter.trim()) return true;
    const q = searchFilter.toLowerCase();
    return (
      item.ndr_case_id.toLowerCase().includes(q) ||
      item.order_id.toLowerCase().includes(q) ||
      item.pin_code.includes(q) ||
      item.locality.toLowerCase().includes(q) ||
      item.digipin.toLowerCase().includes(q) ||
      item.carrier_code.toLowerCase().includes(q) ||
      item.ndr_reason_code.toLowerCase().includes(q)
    );
  });

  const toggleSelectAll = () => {
    if (selectedIds.length === displayedList.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(displayedList.map((i) => i.ndr_case_id));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleBulkApprove = () => {
    selectedIds.forEach((id) => onApprove2ndAttempt(id));
    setSelectedIds([]);
  };

  // Distinct reason codes in sample
  const reasonCodes = [
    { code: 'ALL', label: 'All Exceptions' },
    { code: 'CUST-01', label: 'Unreachable' },
    { code: 'CUST-02', label: 'Unavailable / Reschedule' },
    { code: 'ADDR-01', label: 'Incomplete Address' },
    { code: 'ADDR-02', label: 'Geofence Mismatch' },
    { code: 'ADDR-03', label: 'Landmark Missing' },
    { code: 'ACCESS-01', label: 'Gated Entry Restricted' },
    { code: 'CARR-01', label: 'Carrier Execution Issue' },
    { code: 'ROUTE-01', label: 'Route Deviation' },
    { code: 'DATA-01', label: 'Ingestion Delay' },
    { code: 'PAY-01', label: 'Payment / COD Dispute' },
  ];

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* 1. Header & Standardized Exception Taxonomy Explanation Card */}
      <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#E5E5E5]/60">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-zinc-100">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-extrabold text-zinc-900 tracking-tight">
                NDR Recovery & Exception Resolution Queue
              </h2>
              <span className={`font-mono font-bold text-xs px-2.5 py-0.5 rounded-full flex items-center gap-1.5 transition-colors ${
                activeCount > 0
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-emerald-100 text-emerald-800'
              }`}>
                {activeCount > 0 && (
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                )}
                <span>{activeCount} Active Queue</span>
              </span>
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-xs px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>{shiftRecoveredCount} Recovered in Shift</span>
              </span>
            </div>
            <p className="text-xs text-zinc-500 mt-1">
              Deterministic HITL routing under Standardized Last-Mile Exception Protocols
            </p>
          </div>

          {/* Unreachable vs Unavailable Notice Pill */}
          <div className="bg-amber-50 border border-amber-200/80 rounded-2xl px-4 py-2 flex items-center gap-3 text-xs text-amber-900 max-w-md">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div className="leading-tight">
              <strong>Operational Taxonomy Enforced:</strong>
              <div className="text-[11px] text-amber-800 mt-0.5">
                <span className="font-semibold text-rose-700">CUST-01 (Unreachable):</span> Automated WhatsApp/SMS slot link required.
                <br />
                <span className="font-semibold text-purple-700">CUST-02 (Unavailable):</span> Consignee confirmed absent; slot locked for Wave 2.
              </div>
            </div>
          </div>
        </div>

        {/* Taxonomy Categories Tabs with Live Dynamic Reactive Counters */}
        <div className="flex items-center gap-2 overflow-x-auto pt-4 pb-1 scrollbar-none">
          {reasonCodes.map((cat) => {
            const isSelected = selectedReasonCode === cat.code;
            // Dynamic reactive count: in pending mode, shows only active; in other modes, shows scoped count
            const count = cat.code === 'ALL'
              ? (queueViewMode === 'pending' ? activeCount : scopedList.length)
              : (queueViewMode === 'pending'
                  ? activeNdrs.filter((i) => i.ndr_reason_code === cat.code).length
                  : scopedList.filter((i) => i.ndr_reason_code === cat.code).length);

            return (
              <button
                key={cat.code}
                onClick={() => setSelectedReasonCode(cat.code)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${isSelected
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-zinc-700'
                  }`}
              >
                <span>{cat.code === 'ALL' ? cat.label : `${cat.code}: ${cat.label}`}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${isSelected ? 'bg-white/20 text-white' : 'bg-zinc-200 text-zinc-800'
                  }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Queue Visibility Segmented Switcher (Requirement 3: Pending Action vs Processed / Shift History) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 mt-3 border-t border-zinc-100">
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => {
                setQueueViewMode('pending');
                setSelectedReasonCode('ALL');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                queueViewMode === 'pending'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${queueViewMode === 'pending' ? 'bg-white' : 'bg-rose-500'} animate-pulse`}></span>
              <span>Pending Action ({activeCount})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setQueueViewMode('processed');
                setSelectedReasonCode('ALL');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                queueViewMode === 'processed'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Processed / Shift History ({shiftRecoveredCount})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setQueueViewMode('all');
                setSelectedReasonCode('ALL');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                queueViewMode === 'all'
                  ? 'bg-[#0F172A] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All Cases ({hubFiltered.length})</span>
            </button>
          </div>

          <div className="text-xs text-slate-500 font-medium">
            {queueViewMode === 'pending' && (
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                Awaiting dispatcher action. Resolved cases are automatically moved to Shift History.
              </span>
            )}
            {queueViewMode === 'processed' && (
              <span className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                Viewing resolved, rescheduled, and reattempt-approved exceptions for this shift.
              </span>
            )}
            {queueViewMode === 'all' && (
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                Viewing total queue snapshot ({hubFiltered.length} exceptions across active hub).
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 2. Controls & Data Table */}
      <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#E5E5E5]/60 space-y-4">
        {/* Table Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={toggleSelectAll}
              className="flex items-center gap-2 text-xs font-semibold text-zinc-700 hover:text-zinc-900 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 px-3 py-1.5 rounded-full cursor-pointer"
            >
              {selectedIds.length === displayedList.length && displayedList.length > 0 ? (
                <CheckSquare className="w-4 h-4 text-plum" />
              ) : (
                <Square className="w-4 h-4 text-zinc-400" />
              )}
              <span>Select All ({displayedList.length})</span>
            </button>

            {selectedIds.length > 0 && (
              <button
                onClick={handleBulkApprove}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-1.5 rounded-full flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Bulk Approve Next Wave ({selectedIds.length})</span>
              </button>
            )}

            {selectedIds.length >= 2 && onOpenBatchAlert && (
              <button
                onClick={() => {
                  const items = ndrQueue.filter((n) => selectedIds.includes(n.ndr_case_id));
                  onOpenBatchAlert(items);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-1.5 rounded-full flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Batch Dispatch Alerts ({selectedIds.length})</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Hub filter with dynamic reactive active counts */}
            <select
              value={selectedHubId}
              onChange={(e) => onSelectHubId(e.target.value)}
              className="bg-zinc-50 border border-zinc-200 text-xs font-semibold px-3 py-1.5 rounded-full text-zinc-800 outline-none focus:border-plum"
            >
              <option value="ALL">All Hubs ({ndrQueue.filter(isNdrActive).length} Active)</option>
              <option value="HUB-HYD">HUB-HYD ({ndrQueue.filter((n) => n.hub_id === 'HUB-HYD' && isNdrActive(n)).length} Active)</option>
              <option value="HUB-BEN">HUB-BEN ({ndrQueue.filter((n) => n.hub_id === 'HUB-BEN' && isNdrActive(n)).length} Active)</option>
              <option value="HUB-MUM">HUB-MUM ({ndrQueue.filter((n) => n.hub_id === 'HUB-MUM' && isNdrActive(n)).length} Active)</option>
              <option value="HUB-CHE">HUB-CHE ({ndrQueue.filter((n) => n.hub_id === 'HUB-CHE' && isNdrActive(n)).length} Active)</option>
              <option value="HUB-DEL">HUB-DEL ({ndrQueue.filter((n) => n.hub_id === 'HUB-DEL' && isNdrActive(n)).length} Active)</option>
              <option value="HUB-PUN">HUB-PUN ({ndrQueue.filter((n) => n.hub_id === 'HUB-PUN' && isNdrActive(n)).length} Active)</option>
            </select>

            {/* Local Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Search Order, PIN, DIGIPIN..."
                className="pl-9 pr-4 py-1.5 text-xs bg-zinc-50 border border-zinc-200 rounded-full w-56 outline-none focus:border-plum text-zinc-800"
              />
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left text-xs min-w-[1240px]">
            <thead className="bg-slate-50 text-slate-500 text-[11px] uppercase border-b border-slate-200 font-bold">
              <tr>
                <th className="p-3.5 w-10"></th>
                <th className="p-3.5 font-bold">Case & Order</th>
                <th className="p-3.5 font-bold">Exception Reason</th>
                <th className="p-3.5 font-bold text-center">ACS / CAP</th>
                <th className="p-3.5 font-bold">DIGIPIN & Landmark</th>
                <th className="p-3.5 font-bold">Status</th>
                <th className="p-3.5 font-bold text-right">HITL Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              {displayedList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    No exceptions found matching current filter
                  </td>
                </tr>
              ) : (
                displayedList.map((item) => {
                  const isChecked = selectedIds.includes(item.ndr_case_id);
                  const isResolved = item.case_status.startsWith('RESOLVED') || item.case_status === 'REATTEMPT_APPROVED';
                  return (
                    <tr
                      key={item.ndr_case_id}
                      className={`hover:bg-slate-50/70 transition-colors ${isChecked ? 'bg-blue-50/40' : isResolved ? 'bg-emerald-50/30' : ''
                        }`}
                    >
                      {/* Checkbox */}
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={() => toggleSelectOne(item.ndr_case_id)}
                          className="text-slate-400 hover:text-slate-600"
                        >
                          {isChecked ? (
                            <CheckSquare className="w-4 h-4 text-blue-600" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </td>

                      {/* Case & Order */}
                      <td className="p-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-900">{item.ndr_case_id}</span>
                          <span className="text-slate-400">•</span>
                          <span className="font-mono text-slate-600">{item.order_id}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {item.locality}, {item.city} ({item.pin_code}) • <span className="font-semibold text-slate-700">{item.carrier_code}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                          {maskPhone(item.customer_masked_phone, piiMasked)} • {item.payment_mode} (₹{item.order_value_inr.toFixed(0)})
                        </div>
                      </td>

                      {/* Exception Reason & Severity */}
                      <td className="p-3.5 max-w-xs">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.ndr_reason_code.startsWith('CUST')
                                ? 'bg-rose-100 text-rose-800'
                                : item.ndr_reason_code.startsWith('ADDR')
                                  ? 'bg-amber-100 text-amber-900'
                                  : 'bg-blue-100 text-blue-900'
                              }`}
                          >
                            {item.ndr_reason_code}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            {item.severity} • {item.ndr_reason_category}
                          </span>
                        </div>
                        <div className="text-xs text-slate-700 mt-1 line-clamp-1">
                          {item.recommended_resolution}
                        </div>
                      </td>

                      {/* ACS / CAP */}
                      <td className="p-3.5 text-center font-mono">
                        <span className="font-bold text-emerald-700">{item.acs_score}</span>
                        <span className="text-slate-400 mx-1">/</span>
                        <span className="text-slate-600">{item.cap_score}</span>
                      </td>

                      {/* DIGIPIN & Landmark */}
                      <td className="p-3.5 font-mono">
                        <span className="bg-slate-100 px-2 py-0.5 rounded text-blue-900 font-bold text-xs">
                          {item.digipin}
                        </span>
                        <div className="text-[11px] font-sans text-slate-500 mt-1 truncate max-w-[170px]" title={item.landmark}>
                          {maskAddressLine(item.landmark || item.address_line, piiMasked)}
                        </div>
                      </td>

                      {/* Case Status */}
                      <td className="p-3.5">
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full ${item.case_status === 'RESOLVED_WHATSAPP' || item.case_status === 'RESOLVED_DIGIPIN'
                              ? 'bg-emerald-100 text-emerald-800'
                              : item.case_status === 'REATTEMPT_APPROVED'
                                ? 'bg-blue-100 text-blue-800'
                                : item.case_status === 'RTO_ESCALATED' || item.case_status === 'RTO_REVIEW'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-slate-100 text-slate-700'
                            }`}
                        >
                          {item.case_status}
                        </span>
                      </td>

                      {/* HITL Action Buttons */}
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* 0. AI Voice Call & Feedback Simulator */}
                          {onOpenVoiceCall && (
                            <button
                              type="button"
                              onClick={() => onOpenVoiceCall(item)}
                              title="Call receiver's mobile number to coordinate delivery and take feedback"
                              className="bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-full flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
                            >
                              <PhoneCall className="w-3 h-3 text-emerald-200" />
                              <span>Call & Feedback</span>
                            </button>
                          )}

                          {/* 0.1 Send Real-Time Alert */}
                          {onOpenRealtimeAlert && (
                            <button
                              type="button"
                              onClick={() => onOpenRealtimeAlert(item)}
                              title="Send real-time alert to any custom WhatsApp or Email"
                              className="bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-full flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
                            >
                              <Send className="w-3 h-3" />
                              <span>Send Alert</span>
                            </button>
                          )}

                          {/* 1. WhatsApp Slot Link */}
                          <button
                            type="button"
                            onClick={() => onOpenWhatsApp(item)}
                            title="Send interactive WhatsApp delivery slot link"
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-full flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
                          >
                            <MessageSquare className="w-3 h-3" />
                            <span>WhatsApp</span>
                          </button>

                          {/* 2. Verify DIGIPIN */}
                          <button
                            type="button"
                            onClick={() => onOpenDigipin(item)}
                            title="Verify DIGIPIN 4m x 4m geofence coordinate vector"
                            className="bg-[#0F172A] hover:bg-slate-800 text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-full flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
                          >
                            <Navigation className="w-3 h-3 text-amber-300" />
                            <span>DIGIPIN</span>
                          </button>

                          {/* 3. Approve 2nd Attempt */}
                          <button
                            type="button"
                            onClick={() => onApprove2ndAttempt(item.ndr_case_id)}
                            title="Approve immediate Wave 2 slot assignment"
                            className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-semibold px-2.5 py-1.5 rounded-full flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <RefreshCw className="w-3 h-3 text-slate-600" />
                            <span>2nd Attempt</span>
                          </button>

                          {/* 4. Escalate RTO */}
                          <button
                            type="button"
                            onClick={() => onEscalateRTO(item.ndr_case_id)}
                            title="Escalate return to origin (logs immutable audit record)"
                            className="hover:bg-rose-50 text-rose-600 border border-rose-200 text-[11px] font-semibold px-2.5 py-1.5 rounded-full flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Ban className="w-3 h-3" />
                            <span>RTO</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sticky Floating Bottom Bar for Multi-Order Batch Actions */}
      {selectedIds.length >= 2 && (
        <div className="sticky bottom-4 z-30 bg-[#0F172A] text-white p-3.5 px-6 rounded-2xl shadow-2xl border border-slate-700 flex flex-wrap items-center justify-between gap-4 animate-in slide-in-from-bottom duration-200">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-sm">{selectedIds.length} Exceptions Selected</span>
            <span className="text-xs text-slate-400 hidden sm:inline">• Ready for multi-order batch matrix dispatch</span>
          </div>
          <div className="flex items-center gap-2">
            {onOpenBatchAlert && (
              <button
                type="button"
                onClick={() => {
                  const items = ndrQueue.filter((n) => selectedIds.includes(n.ndr_case_id));
                  onOpenBatchAlert(items);
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm cursor-pointer flex items-center gap-1.5 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Open Batch Alert Matrix ({selectedIds.length})</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleBulkApprove}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
            >
              Approve Wave 2
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="px-2.5 py-2 text-slate-400 hover:text-white text-xs transition-colors cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
