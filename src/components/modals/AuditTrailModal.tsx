import React, { useState } from 'react';
import { X, ShieldCheck, Hash, Filter, Download, Copy, Check } from 'lucide-react';
import { AuditTrailEntry } from '../../types/dispatch';

interface AuditTrailModalProps {
  logs: AuditTrailEntry[];
  isOpen: boolean;
  onClose: () => void;
}

export const AuditTrailModal: React.FC<AuditTrailModalProps> = ({ logs, isOpen, onClose }) => {
  if (!isOpen) return null;

  const [filterAction, setFilterAction] = useState<string>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredLogs = filterAction === 'ALL'
    ? logs
    : logs.filter((l) => l.action === filterAction);

  const handleCopyHash = (id: string, hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Timestamp', 'Operator', 'ShipmentID', 'Action', 'Details', 'SHA256Hash'];
    const rows = logs.map((l) => [
      l.id,
      `"${l.timestamp}"`,
      `"${l.operatorId}"`,
      `"${l.shipmentId}"`,
      `"${l.action}"`,
      `"${l.details.replace(/"/g, '""')}"`,
      `"${l.hash}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `HITL_Audit_Trail_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-modal w-full max-w-3xl overflow-hidden border border-zinc-200 flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="bg-[#18181B] text-white px-6 py-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base">Immutable HITL Governance & Audit Trail</h3>
                <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-mono px-2 py-0.5 rounded-full border border-emerald-500/30">
                  SHA-256 Chained
                </span>
              </div>
              <p className="text-xs text-zinc-400">Cryptographically verifiable human-in-the-loop decisions & overrides</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filters and Actions Bar */}
        <div className="px-6 py-3.5 bg-zinc-50 border-b border-zinc-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-zinc-500" />
            <select
              value={filterAction}
              onChange={(e) => setFilterAction(e.target.value)}
              className="bg-white border border-zinc-300 rounded-full text-xs px-3 py-1.5 font-medium text-zinc-700 outline-none focus:border-plum"
            >
              <option value="ALL">All Actions ({logs.length})</option>
              <option value="WHATSAPP_SENT">WhatsApp Reschedule Links</option>
              <option value="DIGIPIN_VERIFIED">DIGIPIN Verified & Re-aligned</option>
              <option value="ATTEMPT_APPROVED">2nd Attempt Approvals</option>
              <option value="RTO_ESCALATED">RTO Escalations</option>
              <option value="ADDRESS_PATCHED">Address Patches</option>
              <option value="SAFETY_HOLD_TOGGLED">Safety Hold Telemetry</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 text-xs font-semibold bg-white border border-zinc-300 hover:bg-zinc-100 text-zinc-800 px-3.5 py-1.5 rounded-full shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export Audit CSV
          </button>
        </div>

        {/* Log Entries List */}
        <div className="p-6 overflow-y-auto space-y-3.5 flex-1 divide-y divide-zinc-100">
          {filteredLogs.map((entry) => (
            <div key={entry.id} className="pt-3.5 first:pt-0 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold bg-zinc-100 px-2 py-0.5 rounded text-zinc-800">
                    {entry.id}
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                      entry.action === 'RTO_ESCALATED'
                        ? 'bg-rose-100 text-rose-800 border border-rose-200'
                        : entry.action === 'SAFETY_HOLD_TOGGLED'
                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                        : 'bg-plum/10 text-plum border border-plum/20'
                    }`}
                  >
                    {entry.action}
                  </span>
                  <span className="font-mono text-xs font-medium text-zinc-600 bg-zinc-50 px-2 py-0.5 rounded border border-zinc-200">
                    {entry.shipmentId}
                  </span>
                </div>
                <div className="text-[11px] text-zinc-500 font-mono">{entry.timestamp}</div>
              </div>

              <p className="text-xs text-zinc-700 leading-relaxed font-normal">{entry.details}</p>

              <div className="flex items-center justify-between text-[11px] bg-zinc-50 px-3 py-2 rounded-xl border border-zinc-200/80">
                <div className="text-zinc-500">
                  Operator: <strong className="text-zinc-800">{entry.operatorId}</strong>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 font-mono text-[10px] text-zinc-500">
                    <Hash className="w-3 h-3 text-zinc-400" />
                    <span>{entry.hash.slice(0, 16)}...{entry.hash.slice(-8)}</span>
                  </div>
                  <button
                    onClick={() => handleCopyHash(entry.id, entry.hash)}
                    title="Copy full cryptographic hash"
                    className="p-1 hover:bg-zinc-200 rounded text-zinc-600 transition-colors"
                  >
                    {copiedId === entry.id ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-zinc-50 border-t border-zinc-200 flex items-center justify-between text-xs text-zinc-500 shrink-0">
          <span>Compliant with Indian DPDP Act 2023 & ISO/IEC 27001 Access Audit Standards</span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#18181B] hover:bg-zinc-800 text-white rounded-full font-semibold transition-colors"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};

