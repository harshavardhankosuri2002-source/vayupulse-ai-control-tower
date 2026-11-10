import React, { useState } from 'react';
import { X, MapPin, Navigation, CheckCircle2, AlertTriangle, Layers, Compass, Check } from 'lucide-react';
import { NdrQueueItem } from '../../types/dispatch';

interface DigipinVerifyModalProps {
  item: NdrQueueItem | null;
  isOpen: boolean;
  onClose: () => void;
  onVerifyAndPatch: (caseId: string, updatedDigipin: string) => void;
}

export const DigipinVerifyModal: React.FC<DigipinVerifyModalProps> = ({
  item,
  isOpen,
  onClose,
  onVerifyAndPatch
}) => {
  if (!isOpen || !item) return null;

  const [isNormalizing, setIsNormalizing] = useState(false);
  const [isResolved, setIsResolved] = useState(false);

  // If geocode deviation or entrance unverified
  const isCriticalDeviation = !item.entrance_verified || item.ndr_reason_code === 'ADDR-02';
  const deviationMeters = isCriticalDeviation ? 340 : 18;

  const handleNormalizeAndFix = () => {
    setIsNormalizing(true);
    setTimeout(() => {
      setIsNormalizing(false);
      setIsResolved(true);
      onVerifyAndPatch(item.ndr_case_id, item.digipin);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-modal w-full max-w-xl overflow-hidden border border-zinc-200">
        {/* Modal Header */}
        <div className="bg-[#0F172A] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
              <Compass className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="font-bold text-base">DIGIPIN Geofence & Boundary Verifier</h3>
              <p className="text-xs text-slate-300">National Geo-addressing System • 4m × 4m High-Precision Grid</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Top Status Banner */}
          <div
            className={`p-4 rounded-2xl border flex items-start gap-3 ${
              isResolved
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : isCriticalDeviation
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            {isResolved ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
            ) : isCriticalDeviation ? (
              <AlertTriangle className="w-5 h-5 text-rose-600 mt-0.5 shrink-0" />
            ) : (
              <Check className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
            )}
            <div className="text-xs space-y-1">
              <div className="font-bold text-sm">
                {isResolved
                  ? 'DIGIPIN Normalized & Geofence Re-aligned'
                  : isCriticalDeviation
                  ? `Geofence Variance: ${deviationMeters}m Deviation`
                  : `Sub-boundary Variance: ${deviationMeters}m (Within Tolerable Range)`}
              </div>
              <p className="leading-relaxed">
                {isResolved
                  ? 'Drop-point synchronized to primary ingress gate. Driver route re-sequenced.'
                  : isCriticalDeviation
                  ? 'Driver drop-point is outside the legal 250m dispatch threshold for this 4m × 4m parcel cell. Auto-normalization recommended.'
                  : 'Parcel drop-point is near verified landmark perimeter.'}
              </p>
            </div>
          </div>

          {/* Interactive Synthetic Map & Cell Grid */}
          <div className="relative h-56 bg-slate-900 rounded-2xl overflow-hidden border border-zinc-300 flex items-center justify-center">
            {/* Visual Grid Lines */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#334155_1px,transparent_1px),linear-gradient(to_bottom,#334155_1px,transparent_1px)] bg-[size:28px_28px] opacity-40" />

            {/* Hub Geofence Radius Circle */}
            <div
              className={`absolute w-44 h-44 rounded-full border-2 border-dashed ${
                isResolved ? 'border-emerald-400 bg-emerald-500/10' : 'border-rose-400 bg-rose-500/10'
              } flex items-center justify-center`}
            >
              <span className="text-[10px] font-mono text-zinc-300 bg-black/60 px-2 py-0.5 rounded-full">
                {isResolved ? 'Normalized Geofence (4m × 4m Cell)' : '250m Hub Geofence Perimeter'}
              </span>
            </div>

            {/* Target DIGIPIN Pin */}
            <div className="absolute top-12 left-1/3 flex flex-col items-center">
              <div className="w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg border-2 border-white animate-bounce">
                <MapPin className="w-4 h-4" />
              </div>
              <span className="mt-1 text-[10px] font-mono font-bold bg-white text-zinc-900 px-2 py-0.5 rounded-md shadow-sm">
                Target: {item.digipin}
              </span>
            </div>

            {/* Driver Current Location Pin */}
            <div className={`absolute ${isResolved ? 'top-14 left-[38%]' : 'bottom-10 right-1/4'} flex flex-col items-center transition-all duration-700`}>
              <div className="w-7 h-7 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-lg border-2 border-white">
                <Navigation className="w-4 h-4 rotate-45" />
              </div>
              <span className="mt-1 text-[10px] font-mono font-bold bg-white text-zinc-900 px-2 py-0.5 rounded-md shadow-sm">
                Driver GPS: {isResolved ? 'Synced' : `+${deviationMeters}m Delta`}
              </span>
            </div>

            {/* Line connecting points */}
            {!isResolved && (
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                <line
                  x1="36%"
                  y1="35%"
                  x2="72%"
                  y2="75%"
                  stroke="#F43F5E"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
              </svg>
            )}

            {/* Badge overlay */}
            <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-black/70 backdrop-blur-xs text-white text-[11px] px-3 py-1.5 rounded-full">
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span>{item.city} Master Grid ({item.hub_id}) • 4m × 4m Cell Layer</span>
            </div>
          </div>

          {/* Coordinate & Landmark Inspector */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-3">
              <div className="text-zinc-500 text-[11px] mb-1">Target DIGIPIN & Locality</div>
              <div className="font-mono font-bold text-sm text-zinc-900">{item.digipin}</div>
              <div className="text-[11px] text-zinc-500 mt-1">
                {item.locality}, {item.city} ({item.pin_code})
              </div>
            </div>

            <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-3">
              <div className="text-zinc-500 text-[11px] mb-1">Carrier & Landmark</div>
              <div className="font-semibold text-zinc-900">{item.carrier_code} ({item.order_id})</div>
              <div className="text-[11px] text-zinc-500 mt-1 truncate">
                {item.landmark || item.address_line}
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex items-center justify-between border-t border-zinc-100">
            <div className="text-xs text-zinc-500">
              Address Confidence: <strong className="text-emerald-700">{item.acs_score}/100</strong>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full border border-zinc-200 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 cursor-pointer"
              >
                Close
              </button>

              {!isResolved ? (
                <button
                  type="button"
                  disabled={isNormalizing}
                  onClick={handleNormalizeAndFix}
                  className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-5 py-2.5 rounded-full flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  {isNormalizing ? (
                    <>
                      <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Normalizing 4m×4m Cell...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 text-emerald-300" />
                      Auto-Normalize DIGIPIN & Drop-Point
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-5 py-2.5 rounded-full cursor-pointer"
                >
                  Done (Geofence Updated)
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
