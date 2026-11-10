import React from 'react';
import {
  FileCode,
  FileSpreadsheet,
  FileText,
  Target,
  ArrowUpRight
} from 'lucide-react';

interface DeliveryTargetGaugeProps {
  fadrRate: number;
  deliveredCount: number;
  totalShipments: number;
  onOpenKpiJsonModal: () => void;
  onOpenAuditLogs: () => void;
  onExportNdrQueueCSV: () => void;
  targetPct?: number;
}

export const DeliveryTargetGauge: React.FC<DeliveryTargetGaugeProps> = ({
  fadrRate,
  deliveredCount,
  totalShipments,
  onOpenKpiJsonModal,
  onOpenAuditLogs,
  onExportNdrQueueCSV,
  targetPct = 90.0
}) => {
  const currentPct = fadrRate;

  // Arc path generator for semi-circle (180 to 360 deg)
  const createArc = (startAngle: number, endAngle: number, radius: number) => {
    const cx = 110;
    const cy = 105;
    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;
    const x1 = cx + radius * Math.cos(startRad);
    const y1 = cy + radius * Math.sin(startRad);
    const x2 = cx + radius * Math.cos(endRad);
    const y2 = cy + radius * Math.sin(endRad);
    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`;
  };

  const currentAngle = 180 + (Math.min(currentPct, 100) / 100) * 180;
  const targetAngle = 180 + (targetPct / 100) * 180;

  return (
    <div className="bg-white rounded-[24px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#E2E8F0] flex flex-col justify-between h-full">
      {/* Card Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="font-extrabold text-sm text-slate-900 tracking-tight">
              First-Attempt Delivery Target
            </span>
            <span className="bg-emerald-50 text-emerald-700 border border-emerald-200/80 font-bold text-[10px] px-2 py-0.5 rounded-full flex items-center gap-0.5">
              <ArrowUpRight className="w-3 h-3" />
              +{(currentPct - 84.7).toFixed(1)}%
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Target SLA: {targetPct.toFixed(1)}% FADR
          </p>
        </div>

        <div className="flex items-center gap-1 text-[11px] text-slate-700 bg-slate-50 px-2.5 py-1 rounded-full border border-slate-200/80 font-medium">
          <Target className="w-3.5 h-3.5 text-blue-600" />
          <span>Target: <strong>{targetPct.toFixed(1)}%</strong></span>
        </div>
      </div>

      {/* Semi-Circular Gauge Visual Representation */}
      <div className="relative flex flex-col items-center justify-center my-1 pt-2">
        <svg className="w-56 h-32 overflow-visible" viewBox="0 0 220 120">
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="70%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
          </defs>

          {/* Background Track Arc */}
          <path
            d={createArc(180, 360, 80)}
            fill="none"
            stroke="#F1F5F9"
            strokeWidth="16"
            strokeLinecap="round"
          />

          {/* Filled Progress Arc */}
          <path
            d={createArc(180, currentAngle, 80)}
            fill="none"
            stroke="url(#gaugeGradient)"
            strokeWidth="16"
            strokeLinecap="round"
          />

          {/* Target SLA Indicator Tick */}
          {(() => {
            const rad = (targetAngle * Math.PI) / 180;
            const x1 = 110 + 68 * Math.cos(rad);
            const y1 = 105 + 68 * Math.sin(rad);
            const x2 = 110 + 92 * Math.cos(rad);
            const y2 = 105 + 92 * Math.sin(rad);
            return (
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#0F172A"
                strokeWidth="3"
                strokeLinecap="round"
              />
            );
          })()}
        </svg>

        {/* Floating Marker Label: Target */}
        <div className="absolute top-2 right-8 bg-[#0F172A] text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-md font-mono">
          Target {targetPct.toFixed(1)}%
        </div>

        {/* Center Readout */}
        <div className="text-center -mt-8">
          <div className="text-2xl font-extrabold text-slate-900 tracking-tight font-mono">
            {currentPct.toFixed(1)}% <span className="text-sm font-semibold font-sans text-slate-500">FADR</span>
          </div>
          <div className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2.5 py-0.5 rounded-full mt-1 inline-block">
            {deliveredCount.toLocaleString()} Successful / {totalShipments.toLocaleString()} pkgs
          </div>
        </div>
      </div>

      {/* Horizontal Artifact Pills Dock at the bottom */}
      <div className="mt-3 pt-3 border-t border-slate-100">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
          Artifacts &amp; Export Proofs
        </div>

        <div className="grid grid-cols-3 gap-2">
          {/* 1. JSON Schema Pill */}
          <button
            type="button"
            onClick={onOpenKpiJsonModal}
            title="Open GS1 EPCIS & KPI Dictionary Schema"
            className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex flex-col items-center justify-center gap-1 text-center transition-all cursor-pointer group"
          >
            <FileCode className="w-3.5 h-3.5 text-blue-600 group-hover:scale-110 transition-transform" />
            <span className="font-bold text-[10px] text-slate-800">JSON</span>
          </button>

          {/* 2. CSV Export Pill */}
          <button
            type="button"
            onClick={onExportNdrQueueCSV}
            title="Export NDR Queue Dataset as CSV"
            className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex flex-col items-center justify-center gap-1 text-center transition-all cursor-pointer group"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 group-hover:scale-110 transition-transform" />
            <span className="font-bold text-[10px] text-slate-800">CSV</span>
          </button>

          {/* 3. LOG Audit Trail Pill */}
          <button
            type="button"
            onClick={onOpenAuditLogs}
            title="Open Immutable SHA-256 Audit Ledger"
            className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex flex-col items-center justify-center gap-1 text-center transition-all cursor-pointer group"
          >
            <FileText className="w-3.5 h-3.5 text-amber-600 group-hover:scale-110 transition-transform" />
            <span className="font-bold text-[10px] text-slate-800">LOG</span>
          </button>
        </div>
      </div>
    </div>
  );
};
