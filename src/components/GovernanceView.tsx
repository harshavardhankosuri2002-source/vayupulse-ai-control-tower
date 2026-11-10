import React from 'react';
import {
  ShieldCheck,
  BatteryCharging,
  Weight,
  Box,
  Eye,
  EyeOff,
  Code2,
  Lock,
  AlertOctagon,
  Radio,
  ExternalLink,
  Fuel,
  Gauge,
  Truck
} from 'lucide-react';
import { FleetReadinessItem, GovernanceLogItem } from '../types/dispatch';
import { maskCustomerId } from '../utils/piiMasking';

interface GovernanceViewProps {
  fleet: FleetReadinessItem[];
  governanceLogs: GovernanceLogItem[];
  piiMasked: boolean;
  onTogglePiiMask: () => void;
  onOpenKpiJsonModal: () => void;
  onOpenAuditLogs: () => void;
  onOpenAssignWave?: (vehicle: FleetReadinessItem) => void;
}

export const GovernanceView: React.FC<GovernanceViewProps> = ({
  fleet,
  governanceLogs,
  piiMasked,
  onTogglePiiMask,
  onOpenKpiJsonModal,
  onOpenAuditLogs,
  onOpenAssignWave
}) => {
  const safetyHoldCount = fleet.filter((v) => v.safety_hold).length;
  const consentAlertsCount = governanceLogs.filter(
    (g) => g.dpdp_compliance_flag === 'CONSENT_OVERRIDE_ALERT'
  ).length;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* 1. Governance Top Controls & DPDP Act 2023 Masking Toggle Card */}
      <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#E5E5E5]/60 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#18181B] text-white flex items-center justify-center font-bold shadow-sm">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-zinc-900 tracking-tight">
                Governance, Fleet Telematics & DPDP Act 2023 Guardrails
              </h2>
              <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold px-2.5 py-0.5 rounded-full">
                Audit Active
              </span>
              {consentAlertsCount > 0 && (
                <span className="bg-rose-100 text-rose-800 border border-rose-200 text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <AlertOctagon className="w-3 h-3 text-rose-600" />
                  {consentAlertsCount} Consent Alerts
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-500 mt-0.5">
              Automated physical asset safety constraints & statutory personal data privacy protection
            </p>
          </div>
        </div>

        {/* DPDP Act 2023 PII Masking Interactive Toggle */}
        <div className="flex items-center gap-3 bg-zinc-50 p-2 pl-3.5 rounded-full border border-zinc-200">
          <div className="text-xs font-semibold text-zinc-700 flex items-center gap-1.5">
            {piiMasked ? (
              <EyeOff className="w-4 h-4 text-purple-700" />
            ) : (
              <Eye className="w-4 h-4 text-rose-600" />
            )}
            <span>DPDP PII Masking:</span>
          </div>

          <button
            type="button"
            onClick={onTogglePiiMask}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              piiMasked
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-rose-600 text-white shadow-xs'
            }`}
          >
            {piiMasked ? 'Masked (DPDP Standard)' : 'UNMASKED (Audited)'}
          </button>
        </div>
      </div>

      {/* 2. Fleet Readiness & Non-Overridable Safety Holds from pilotData.fleet_readiness */}
      <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#E5E5E5]/60 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-100">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-extrabold text-zinc-900">
                Fleet Readiness & Telematics Asset Monitor
              </h3>
              <span className="bg-zinc-100 text-zinc-700 text-xs px-2.5 py-0.5 rounded-full font-bold">
                {fleet.length} Monitored Commercial Vehicles
              </span>
              {safetyHoldCount > 0 && (
                <span className="bg-rose-100 text-rose-800 text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  {safetyHoldCount} Safety Locked (Dispatch Disabled)
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-500 mt-0.5">
              Payload weight ({fleet[0]?.payload_capacity_kg} kg max) and volume ({fleet[0]?.volume_capacity_l} L max) utilization with telematics lockout
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-blue-600" />
              Weight Util
            </span>
            <span className="flex items-center gap-1 ml-2">
              <span className="w-3 h-3 rounded bg-[#F59E42]" />
              Volume Util
            </span>
            <span className="flex items-center gap-1 ml-2">
              <span className="w-3 h-3 rounded bg-rose-500" />
              Safety Hold Active
            </span>
          </div>
        </div>

        {/* Fleet Vehicle Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {fleet.map((v) => {
            return (
              <div
                key={v.vehicle_id}
                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                  v.safety_hold
                    ? 'bg-rose-50/50 border-rose-300 ring-1 ring-rose-200'
                    : 'bg-zinc-50/70 border-zinc-200 hover:border-zinc-300'
                }`}
              >
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-zinc-900">{v.vehicle_id}</span>
                      <span className="text-[11px] font-mono text-zinc-500 bg-white px-2 py-0.5 rounded border border-zinc-200">
                        {v.city}
                      </span>
                    </div>
                    <div className="text-xs text-zinc-500 mt-1 flex items-center gap-2">
                      <span>{v.vehicle_type}</span>
                      <span>•</span>
                      <span className="font-semibold text-zinc-700 flex items-center gap-1">
                        <Fuel className="w-3 h-3" />
                        {v.fuel_type}
                      </span>
                      <span>•</span>
                      <span className="font-mono">{v.odometer_km.toLocaleString()} km</span>
                    </div>
                  </div>

                  {v.safety_hold ? (
                    <div className="flex items-center gap-1 bg-rose-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs">
                      <Lock className="w-3 h-3" />
                      DISPATCH LOCKED
                    </div>
                  ) : v.status ? (
                    <div className="flex items-center gap-1 text-blue-700 bg-blue-50 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-blue-200">
                      <Truck className="w-3.5 h-3.5 text-blue-600" />
                      {v.status}
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-emerald-700 bg-emerald-50 text-[11px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                      <Gauge className="w-3.5 h-3.5" />
                      Ready
                    </div>
                  )}
                </div>

                {/* Safety Hold Notice if defective */}
                {v.safety_hold ? (
                  <div className="my-3 p-2.5 bg-rose-100/80 rounded-xl text-[11px] text-rose-950 font-medium flex items-start gap-2 border border-rose-200">
                    <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <strong>Non-Overridable Telematics Hold:</strong>
                      <div className="text-rose-900 mt-0.5 leading-snug">{v.hold_reason}</div>
                      <div className="text-[10px] text-rose-700 mt-1">Maintenance due in {v.maintenance_due_in_km} km</div>
                    </div>
                  </div>
                ) : (
                  <div className="my-3 space-y-2 text-xs">
                    {/* Weight Utilization */}
                    <div>
                      <div className="flex items-center justify-between text-[11px] text-zinc-500 mb-1">
                        <span className="flex items-center gap-1">
                          <Weight className="w-3 h-3" />
                          Payload Capacity ({v.payload_capacity_kg} kg)
                        </span>
                        <span className="font-mono font-bold text-zinc-800">
                          {v.weight_utilisation_pct}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-zinc-200 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            v.weight_utilisation_pct > 90 ? 'bg-amber-500' : 'bg-blue-600'
                          }`}
                          style={{ width: `${v.weight_utilisation_pct}%` }}
                        />
                      </div>
                    </div>

                    {/* Volume Utilization */}
                    <div>
                      <div className="flex items-center justify-between text-[11px] text-zinc-500 mb-1">
                        <span className="flex items-center gap-1">
                          <Box className="w-3 h-3" />
                          Volume Capacity ({v.volume_capacity_l} L)
                        </span>
                        <span className="font-mono font-bold text-zinc-800">
                          {v.volume_utilisation_pct}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-zinc-200 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            v.volume_utilisation_pct > 90 ? 'bg-amber-500' : 'bg-amber-500'
                          }`}
                          style={{ width: `${v.volume_utilisation_pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Dispatch Button State */}
                <div className="mt-2 pt-2 border-t border-zinc-200/80 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-zinc-500">
                    Service: {v.maintenance_due_in_km} km remaining
                  </span>
                  <button
                    disabled={v.safety_hold}
                    onClick={() => !v.safety_hold && onOpenAssignWave?.(v)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                      v.safety_hold
                        ? 'bg-zinc-200 text-zinc-400 cursor-not-allowed'
                        : 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shadow-xs active:scale-95'
                    }`}
                  >
                    {v.safety_hold ? 'Dispatch Disabled' : v.status ? 'Re-assign Wave' : 'Assign Wave'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. DPDP Act 2023 Interaction Logs highlighting CONSENT_OVERRIDE_ALERT */}
      <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#E5E5E5]/60 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-zinc-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-50 text-plum flex items-center justify-center font-bold">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-zinc-900">
                  DPDP Act 2023 Interaction & Compliance Audit Stream
                </h3>
                <span className="flex items-center gap-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                  <Radio className="w-3 h-3 animate-pulse text-emerald-600" />
                  Real-Time Audit
                </span>
              </div>
              <p className="text-xs text-zinc-500">
                Logged customer notifications with channel consent status and automated violation detection
              </p>
            </div>
          </div>

          <button
            onClick={onOpenKpiJsonModal}
            className="flex items-center gap-1.5 text-xs font-bold text-plum hover:text-plum-dark bg-purple-50 hover:bg-purple-100 px-4 py-2 rounded-full border border-purple-200 transition-colors cursor-pointer"
          >
            <span>View KPI Dictionary & Schema</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Live Interaction Table */}
        <div className="overflow-x-auto rounded-2xl border border-zinc-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 text-zinc-500 text-[10px] uppercase border-b border-zinc-200">
              <tr>
                <th className="p-3 font-bold">Interaction & Order</th>
                <th className="p-3 font-bold">Customer ID</th>
                <th className="p-3 font-bold">Channel & Template</th>
                <th className="p-3 font-bold">Consent Status</th>
                <th className="p-3 font-bold text-right">DPDP Compliance Flag</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 font-medium text-zinc-800">
              {governanceLogs.map((log) => {
                const isAlert = log.dpdp_compliance_flag === 'CONSENT_OVERRIDE_ALERT';
                const displayCustId = piiMasked
                  ? log.customer_id.replace(/\d{3}$/, '***')
                  : log.customer_id;

                return (
                  <tr
                    key={log.interaction_id}
                    className={`transition-colors ${
                      isAlert
                        ? 'bg-rose-50/70 hover:bg-rose-100/60 font-semibold'
                        : 'hover:bg-zinc-50/80'
                    }`}
                  >
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-zinc-900">{log.interaction_id}</span>
                        <span className="text-zinc-400">•</span>
                        <span className="font-mono text-zinc-600">{log.order_id}</span>
                      </div>
                      <div className="text-[10px] text-zinc-400 font-mono mt-0.5">
                        {log.timestamp} • Status: {log.delivery_status}
                      </div>
                    </td>

                    <td className="p-3 font-mono text-xs">
                      {displayCustId}
                    </td>

                    <td className="p-3">
                      <span className="font-bold text-zinc-800">{log.channel}</span>
                      <span className="text-zinc-400 mx-1">/</span>
                      <span className="text-zinc-600">{log.template_type}</span>
                    </td>

                    <td className="p-3">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          log.consent_status === 'OPT_IN'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {log.consent_status}
                      </span>
                    </td>

                    <td className="p-3 text-right">
                      {isAlert ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-rose-600 text-white px-2.5 py-1 rounded-full shadow-xs">
                          <AlertOctagon className="w-3 h-3" />
                          CONSENT_OVERRIDE_ALERT
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          COMPLIANT
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
