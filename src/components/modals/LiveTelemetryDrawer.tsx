import React, { useState } from 'react';
import {
  X,
  Radio,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Truck,
  RefreshCw,
  Code2,
  ShieldAlert,
  Battery,
  MapPin,
  Compass
} from 'lucide-react';
import { FleetReadinessItem, GovernanceLogItem } from '../../types/dispatch';

interface LiveTelemetryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  fleet: FleetReadinessItem[];
  governanceLogs: GovernanceLogItem[];
}

export const LiveTelemetryDrawer: React.FC<LiveTelemetryDrawerProps> = ({
  isOpen,
  onClose,
  fleet,
  governanceLogs
}) => {
  if (!isOpen) return null;

  const [simulatedPings, setSimulatedPings] = useState<Record<string, number>>({
    VEH0001: 12,
    VEH0002: 28,
    VEH0003: 215, // Stale (> 180s)
    VEH0004: 198, // Stale (> 180s)
    VEH0005: 45,
    VEH0006: 62
  });

  const [activeTab, setActiveTab] = useState<'vehicles' | 'epcis'>('vehicles');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefreshPings = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setSimulatedPings((prev) => ({
        ...prev,
        VEH0001: Math.floor(Math.random() * 15) + 3,
        VEH0002: Math.floor(Math.random() * 20) + 5,
        VEH0005: Math.floor(Math.random() * 25) + 10,
        VEH0006: Math.floor(Math.random() * 30) + 12
      }));
      setIsRefreshing(false);
    }, 600);
  };

  const freshCount = Object.values(simulatedPings).filter((s) => s <= 180).length;
  const staleCount = Object.values(simulatedPings).filter((s) => s > 180).length;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-[#F8FAFC] h-full shadow-2xl flex flex-col border-l border-slate-200 transform transition-transform ease-out duration-300">
        {/* Header */}
        <div className="bg-[#0F172A] text-white p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold tracking-tight text-white">
                  Live Telemetry & GS1 EPCIS Stream
                </h2>
                <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  Real-Time
                </span>
              </div>
              <p className="text-xs text-slate-400">
                30s GPS pings, staleness watchdog (&gt;180s threshold), and canonical event payloads
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Telemetry Overview Strip */}
        <div className="p-4 bg-white border-b border-slate-200/80 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4 text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Fleet Monitored</span>
              <span className="font-mono font-bold text-slate-900 text-sm">{fleet.length} Vehicles</span>
            </div>
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Fresh Pings (&le;180s)</span>
              <span className="font-mono font-bold text-emerald-600 text-sm flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {freshCount} Normal
              </span>
            </div>
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Stale Warnings</span>
              <span className="font-mono font-bold text-rose-600 text-sm flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                {staleCount} Alert
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefreshPings}
            disabled={isRefreshing}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Ping Now</span>
          </button>
        </div>

        {/* Tabs: Vehicles Telemetry vs Canonical GS1 EPCIS */}
        <div className="px-5 pt-3 bg-white border-b border-slate-200 flex items-center gap-4 text-xs font-bold">
          <button
            onClick={() => setActiveTab('vehicles')}
            className={`pb-2.5 border-b-2 transition-all cursor-pointer ${
              activeTab === 'vehicles'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Vehicle Telemetry Units ({fleet.length})
          </button>
          <button
            onClick={() => setActiveTab('epcis')}
            className={`pb-2.5 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'epcis'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Canonical GS1 EPCIS 2.0 Feed</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {activeTab === 'vehicles' ? (
            <div className="space-y-3">
              {fleet.map((veh) => {
                const pingAgeSec = simulatedPings[veh.vehicle_id] || 45;
                const isStale = pingAgeSec > 180;

                return (
                  <div
                    key={veh.vehicle_id}
                    className={`bg-white rounded-2xl p-4 border transition-all shadow-xs ${
                      isStale || veh.safety_hold
                        ? 'border-rose-300 ring-1 ring-rose-200'
                        : 'border-slate-200/80 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs ${
                            veh.safety_hold
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-[#0F172A] text-white'
                          }`}
                        >
                          <Truck className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-sm text-slate-900 font-mono">
                              {veh.vehicle_id}
                            </span>
                            <span className="text-xs text-slate-500 font-medium">
                              {veh.vehicle_type}
                            </span>
                            <span className="bg-slate-100 text-slate-700 font-mono text-[10px] font-bold px-1.5 py-0.5 rounded">
                              {veh.fuel_type}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-3 mt-0.5">
                            <span>City: <strong>{veh.city}</strong></span>
                            <span>•</span>
                            <span>Odo: <strong>{veh.odometer_km.toLocaleString()} km</strong></span>
                          </div>
                        </div>
                      </div>

                      {/* Ping Age Badge */}
                      <div className="text-right">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            isStale
                              ? 'bg-rose-100 text-rose-800 border border-rose-300 animate-pulse'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          <Clock className="w-3 h-3" />
                          <span>Updated {pingAgeSec}s ago</span>
                        </span>
                        {isStale && (
                          <div className="text-[10px] text-rose-600 font-bold mt-1">
                            Stale Telematics Warning
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Safety Hold Warning Banner if hold active */}
                    {veh.safety_hold && (
                      <div className="mt-3 p-2.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-xs text-rose-900">
                        <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                        <div>
                          <strong>Non-Overridable Safety Hold:</strong> {veh.hold_reason}
                        </div>
                      </div>
                    )}

                    {/* Progress indicators */}
                    <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                          <span>Weight Utilisation</span>
                          <span className="font-bold text-slate-800 font-mono">
                            {veh.weight_utilisation_pct}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-600 rounded-full"
                            style={{ width: `${veh.weight_utilisation_pct}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                          <span>Volume Utilisation</span>
                          <span className="font-bold text-slate-800 font-mono">
                            {veh.volume_utilisation_pct}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-600 rounded-full"
                            style={{ width: `${veh.volume_utilisation_pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-slate-900 text-slate-100 p-4 rounded-2xl font-mono text-xs overflow-x-auto border border-slate-800">
                <div className="text-amber-400 font-bold text-[11px] mb-2 uppercase tracking-wider flex items-center justify-between">
                  <span>Canonical EPCIS 2.0 JSON-LD Sample</span>
                  <span className="text-slate-400 text-[10px]">ISO/IEC 19987:2024</span>
                </div>
                <pre className="text-[11px] leading-relaxed text-slate-300">
{`{
  "@context": "https://ref.gs1.org/standards/epcis/2.0.0/epcis-context.jsonld",
  "isA": "EPCISDocument",
  "schemaVersion": "2.0",
  "creationDate": "${new Date().toISOString()}",
  "epcisBody": {
    "eventList": [
      {
        "type": "ObjectEvent",
        "action": "OBSERVE",
        "bizStep": "urn:epcglobal:cbv:bizstep:delivering",
        "disposition": "urn:epcglobal:cbv:disp:in_progress",
        "readPoint": { "id": "urn:epc:id:sgln:8901234.500081.0" },
        "bizLocation": { "id": "urn:epc:id:sgln:8901234.HUBHYD.0" },
        "epcList": [
          "urn:epc:id:sscc:8901234.0000000007"
        ],
        "eventTime": "${new Date().toISOString()}",
        "eventTimeZoneOffset": "+05:30",
        "sensorElementList": [
          {
            "sensorMetadata": { "deviceInfo": "VEH0001-CAN-BUS" },
            "sensorReport": [
              { "type": "gs1:Speed", "value": 34.2, "uom": "KMH" },
              { "type": "gs1:GPSFreshness", "value": 12, "uom": "SEC" }
            ]
          }
        ]
      }
    ]
  }
}`}
                </pre>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
                <h4 className="font-bold text-slate-900">Canonical Standards Interoperability:</h4>
                <p className="text-slate-600 leading-relaxed text-[11px]">
                  All last-mile telematics pings and dispatch wave handovers conform to GS1 Electronic Product Code Information Services (EPCIS 2.0). Every 30-second ping is cryptographically hashed and verified against our immutable audit ledger.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
