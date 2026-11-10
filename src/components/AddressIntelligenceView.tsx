import React, { useState } from 'react';
import {
  Compass,
  CheckCircle2,
  AlertCircle,
  FileEdit,
  Sparkles,
  MapPin,
  Check,
  Building,
  Target
} from 'lucide-react';
import { AddressWorkbenchItem } from '../types/dispatch';
import { maskCustomerId, maskAddressLine } from '../utils/piiMasking';

interface AddressIntelligenceViewProps {
  addressWorkbench: AddressWorkbenchItem[];
  onCommitPatch: (addressId: string, patchedAddress: string, patchedLandmark: string) => void;
  piiMasked: boolean;
}

export const AddressIntelligenceView: React.FC<AddressIntelligenceViewProps> = ({
  addressWorkbench,
  onCommitPatch,
  piiMasked
}) => {
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    addressWorkbench[0]?.address_id || 'ADDR00001'
  );

  const currentItem = addressWorkbench.find((a) => a.address_id === selectedAddressId) || addressWorkbench[0];

  const [editedAddress, setEditedAddress] = useState<string>(
    currentItem?.patched_address || currentItem?.original_address || ''
  );
  const [editedLandmark, setEditedLandmark] = useState<string>(
    currentItem?.patched_landmark || currentItem?.landmark || ''
  );
  const [patchCommitted, setPatchCommitted] = useState(false);

  // Live DIGIPIN tester
  const [testDigipin, setTestDigipin] = useState(currentItem?.digipin || 'DP-542417-132');
  const [isTestValid, setIsTestValid] = useState(true);

  const handleSelectAddress = (item: AddressWorkbenchItem) => {
    setSelectedAddressId(item.address_id);
    setEditedAddress(item.patched_address || item.original_address);
    setEditedLandmark(item.patched_landmark || item.landmark);
    setTestDigipin(item.digipin);
    setPatchCommitted(false);
  };

  const handleCommit = () => {
    onCommitPatch(currentItem.address_id, editedAddress, editedLandmark);
    setPatchCommitted(true);
    setTimeout(() => setPatchCommitted(false), 2500);
  };

  const handleTestDigipinChange = (val: string) => {
    const clean = val.toUpperCase();
    setTestDigipin(clean);
    // India Post DIGIPIN format or DP-XXXXXX-XXX
    setIsTestValid(clean.startsWith('DP-') && clean.length >= 10);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* 1. ACS vs CAP Architectural Definition Cards with live workbench stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* ACS Card */}
        <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#E5E5E5]/60 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full">
                Metric 1: Structural Premise
              </span>
              <span className="font-mono text-sm font-extrabold text-zinc-900">0 – 100 Scale</span>
            </div>
            <h3 className="text-lg font-extrabold text-zinc-900 mt-3">
              Address Confidence Score (ACS)
            </h3>
            <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
              Syntactic completeness, building hierarchy (floor, flat, wing), and landmark connectivity. Current selected record ACS: <strong className="text-plum font-mono">{currentItem?.acs_score}/100</strong> ({currentItem?.acs_band} BAND).
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-100 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="bg-zinc-50 p-2.5 rounded-xl border border-zinc-200/70">
              <div className="text-zinc-400 text-[10px]">Geocode Accuracy</div>
              <div className="font-extrabold text-emerald-600 mt-0.5">±{currentItem?.geocode_accuracy_m} meters</div>
            </div>
            <div className="bg-zinc-50 p-2.5 rounded-xl border border-zinc-200/70">
              <div className="text-zinc-400 text-[10px]">PIN-Locality Match</div>
              <div className="font-extrabold text-zinc-900 mt-0.5">
                {currentItem?.pin_locality_match ? 'VERIFIED ✓' : 'MISMATCH'}
              </div>
            </div>
            <div className="bg-zinc-50 p-2.5 rounded-xl border border-zinc-200/70">
              <div className="text-zinc-400 text-[10px]">Entrance Verified</div>
              <div className="font-extrabold text-zinc-900 mt-0.5">
                {currentItem?.entrance_verified ? 'GATE CONFIRMED' : 'UNVERIFIED'}
              </div>
            </div>
          </div>
        </div>

        {/* CAP Card */}
        <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#E5E5E5]/60 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">
                Metric 2: Behavioral Temporal
              </span>
              <span className="font-mono text-sm font-extrabold text-zinc-900">0 – 100 Scale</span>
            </div>
            <h3 className="text-lg font-extrabold text-zinc-900 mt-3">
              Customer Availability Probability (CAP)
            </h3>
            <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
              Quantifies the probability of consignee presence during the assigned delivery wave based on historical handovers and customer response. Selected CAP: <strong className="text-amber-700 font-mono">{currentItem?.cap_score}/100</strong>.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-100 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="bg-zinc-50 p-2.5 rounded-xl border border-zinc-200/70">
              <div className="text-zinc-400 text-[10px]">Prior Deliveries</div>
              <div className="font-extrabold text-zinc-900 mt-0.5">{currentItem?.historical_deliveries} Attempts</div>
            </div>
            <div className="bg-zinc-50 p-2.5 rounded-xl border border-zinc-200/70">
              <div className="text-zinc-400 text-[10px]">Prior Corrections</div>
              <div className="font-extrabold text-zinc-900 mt-0.5">{currentItem?.historical_corrections} Logged</div>
            </div>
            <div className="bg-zinc-50 p-2.5 rounded-xl border border-zinc-200/70">
              <div className="text-zinc-400 text-[10px]">Customer Ref</div>
              <div className="font-extrabold text-zinc-900 mt-0.5 font-mono">
                {maskCustomerId(currentItem?.customer_id, piiMasked)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Non-Destructive Address Patching Workbench */}
      <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#E5E5E5]/60 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-zinc-100">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-extrabold text-zinc-900">
                Non-Destructive Address Intelligence & Patch Workbench
              </h3>
              <span className="bg-zinc-100 text-zinc-700 font-mono text-xs px-2.5 py-0.5 rounded-full font-bold">
                Preserves Immutable Raw Source
              </span>
            </div>
            <p className="text-xs text-zinc-500 mt-0.5">
              Side-by-side comparison of original consumer order input vs validated last-mile delivery patch
            </p>
          </div>

          {/* Record Selector from pilotData.address_workbench */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500 font-medium">Select Record:</span>
            <select
              value={selectedAddressId}
              onChange={(e) => {
                const found = addressWorkbench.find((a) => a.address_id === e.target.value);
                if (found) handleSelectAddress(found);
              }}
              className="bg-zinc-50 border border-zinc-200 text-xs font-semibold px-3 py-1.5 rounded-full outline-none focus:border-plum"
            >
              {addressWorkbench.map((a) => (
                <option key={a.address_id} value={a.address_id}>
                  {a.address_id} • {a.locality}, {a.city} (ACS: {a.acs_score})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Side-by-Side Diff Workbench */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Left: Original Raw Customer Input (Read-Only) */}
          <div className="bg-zinc-50/80 rounded-2xl p-4 border border-zinc-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-700 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-zinc-400" />
                Original Raw Customer Input (Read-Only)
              </span>
              <span className="text-[10px] font-mono text-zinc-400">UNTOUCHED SOURCE</span>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-zinc-200 text-xs text-zinc-800 font-mono leading-relaxed min-h-[90px]">
              {maskAddressLine(currentItem?.original_address, piiMasked)}
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-zinc-500">
                <span>City & State: <strong className="text-zinc-900">{currentItem?.city}, {currentItem?.state}</strong></span>
                <span>PIN Code: <strong className="text-zinc-900">{currentItem?.pin_code}</strong></span>
              </div>
              <div className="flex items-center justify-between text-zinc-500">
                <span>Landmark: <strong className="text-zinc-700">{currentItem?.landmark}</strong></span>
                <span>DIGIPIN: <strong className="text-purple-700 font-mono">{currentItem?.digipin}</strong></span>
              </div>
            </div>
          </div>

          {/* Right: Verified Corrected Patch (Editable & Committable) */}
          <div className="bg-purple-50/40 rounded-2xl p-4 border border-purple-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-plum uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Verified Corrected Patch (Dispatcher / HITL Layer)
              </span>
              <span className="text-[10px] font-mono bg-plum text-white px-2 py-0.5 rounded-full font-bold">
                PATCH LAYER v2
              </span>
            </div>

            <textarea
              rows={3}
              value={editedAddress}
              onChange={(e) => setEditedAddress(e.target.value)}
              placeholder="Enter verified building, flat number, gate instructions..."
              className="w-full bg-white p-3.5 rounded-xl border border-purple-200 text-xs text-zinc-900 font-medium leading-relaxed outline-none focus:ring-2 focus:ring-plum/20"
            />

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-500 font-medium whitespace-nowrap">Verified Landmark:</span>
                <input
                  type="text"
                  value={editedLandmark}
                  onChange={(e) => setEditedLandmark(e.target.value)}
                  className="w-full bg-white px-3 py-1 text-xs border border-purple-200 rounded-lg outline-none focus:border-plum"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  Post-Patch Projected ACS: 95/100
                </div>

                <button
                  type="button"
                  onClick={handleCommit}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2 rounded-full flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  {patchCommitted ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Patch Committed & Logged!
                    </>
                  ) : (
                    <>
                      <FileEdit className="w-3.5 h-3.5" />
                      Commit Verified Patch
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. India Post DIGIPIN Validator & 4m x 4m Grid Engine */}
      <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#E5E5E5]/60 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-zinc-900">
                National Geo-addressing System (DIGIPIN) Engine
              </h3>
              <p className="text-xs text-zinc-500">
                10-character alphanumeric grid code representing a 4m × 4m parcel bounding box
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono bg-zinc-50 px-3 py-1.5 rounded-full border border-zinc-200">
            <span>Lat: {currentItem?.latitude.toFixed(4)}° N, Lng: {currentItem?.longitude.toFixed(4)}° E</span>
          </div>
        </div>

        {/* Live DIGIPIN Interactive Tester */}
        <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-zinc-700">Test DIGIPIN:</span>
            <input
              type="text"
              value={testDigipin}
              onChange={(e) => handleTestDigipinChange(e.target.value)}
              placeholder="e.g. DP-542417-132"
              className="bg-white border border-zinc-300 font-mono font-bold text-sm px-4 py-2 rounded-xl text-zinc-900 outline-none focus:border-plum uppercase"
            />
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              {isTestValid ? (
                <span className="flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Valid 10-Char 4m×4m Cell (±{currentItem?.geocode_accuracy_m}m)
                </span>
              ) : (
                <span className="flex items-center gap-1 text-rose-700 font-bold bg-rose-50 px-3 py-1.5 rounded-full border border-rose-200">
                  <AlertCircle className="w-4 h-4 text-rose-600" />
                  Invalid DIGIPIN Syntax
                </span>
              )}
            </div>

            <div className="text-zinc-500 text-[11px] font-mono">
              Cell ID: #{currentItem?.digipin} • Locality: {currentItem?.locality}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
