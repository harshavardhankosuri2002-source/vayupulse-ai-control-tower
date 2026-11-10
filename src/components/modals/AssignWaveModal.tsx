import React, { useState } from 'react';
import { X, Truck, Layers, Weight, Box, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { FleetReadinessItem, DispatchWave } from '../../types/dispatch';

interface AssignWaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehicle: FleetReadinessItem | null;
  dispatchWaves: DispatchWave[];
  onConfirmAssign: (
    vehicleId: string,
    waveId: string,
    targetCluster: string,
    packagesCount: number,
    newWeightPct: number,
    newVolumePct: number
  ) => void;
}

export const AssignWaveModal: React.FC<AssignWaveModalProps> = ({
  isOpen,
  onClose,
  vehicle,
  dispatchWaves,
  onConfirmAssign
}) => {
  if (!isOpen || !vehicle) return null;

  const [selectedWaveId, setSelectedWaveId] = useState<string>('W1');
  const [targetCluster, setTargetCluster] = useState<string>(
    `${vehicle.city} Main Hub & Central Commercial Cluster`
  );
  const [packagesCount, setPackagesCount] = useState<number>(85);
  const [weightKg, setWeightKg] = useState<number>(Math.round(vehicle.payload_capacity_kg * 0.72));
  const [volumeL, setVolumeL] = useState<number>(Math.round(vehicle.volume_capacity_l * 0.68));

  // Capacity calculations
  const weightUtilPct = Math.round((weightKg / (vehicle.payload_capacity_kg || 1)) * 100);
  const volumeUtilPct = Math.round((volumeL / (vehicle.volume_capacity_l || 1)) * 100);

  const isWeightOverload = weightKg > vehicle.payload_capacity_kg;
  const isVolumeOverload = volumeL > vehicle.volume_capacity_l;
  const isOverload = isWeightOverload || isVolumeOverload;

  const handleConfirm = () => {
    if (isOverload) return;
    onConfirmAssign(
      vehicle.vehicle_id,
      selectedWaveId,
      targetCluster,
      packagesCount,
      weightUtilPct,
      volumeUtilPct
    );
    onClose();
  };

  const selectedWave = dispatchWaves.find((w) => w.wave_id === selectedWaveId) || dispatchWaves[0];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-[#0F172A] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-md">
              <Truck className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base tracking-tight text-white">
                  Assign Dispatch Wave
                </h3>
                <span className="bg-blue-500/20 text-blue-300 font-mono text-[11px] font-bold px-2 py-0.5 rounded-full border border-blue-400/30">
                  {vehicle.vehicle_id}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                {vehicle.city} • {vehicle.vehicle_type} ({vehicle.fuel_type})
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form */}
        <div className="p-6 space-y-5">
          {/* Wave Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Select Operational Dispatch Wave:
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {dispatchWaves.map((wave) => {
                const isSelected = wave.wave_id === selectedWaveId;
                return (
                  <button
                    key={wave.wave_id}
                    type="button"
                    onClick={() => setSelectedWaveId(wave.wave_id)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-500/20 text-blue-950 font-bold'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold">Wave {wave.wave_id}</span>
                      <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200">
                        {wave.time_slot}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {wave.vehicle_count} Vehicles • {wave.planned_packages} Pkgs
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Route & PIN Cluster Target */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Target Delivery Cluster / Hub Corridors:
            </label>
            <input
              type="text"
              value={targetCluster}
              onChange={(e) => setTargetCluster(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-medium focus:outline-none focus:border-blue-600"
            />
          </div>

          {/* Planned Load & Utilization Inputs */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Planned Parcels
              </label>
              <input
                type="number"
                min="10"
                max="250"
                value={packagesCount}
                onChange={(e) => setPackagesCount(Number(e.target.value) || 0)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1 flex items-center gap-1">
                <Weight className="w-3 h-3" />
                Weight (kg)
              </label>
              <input
                type="number"
                min="10"
                max={vehicle.payload_capacity_kg * 1.5}
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value) || 0)}
                className={`w-full border rounded-xl px-3 py-1.5 text-xs font-mono font-bold focus:outline-none ${
                  isWeightOverload
                    ? 'bg-rose-50 border-rose-500 text-rose-700'
                    : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600'
                }`}
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1 flex items-center gap-1">
                <Box className="w-3 h-3" />
                Volume (L)
              </label>
              <input
                type="number"
                min="10"
                max={vehicle.volume_capacity_l * 1.5}
                value={volumeL}
                onChange={(e) => setVolumeL(Number(e.target.value) || 0)}
                className={`w-full border rounded-xl px-3 py-1.5 text-xs font-mono font-bold focus:outline-none ${
                  isVolumeOverload
                    ? 'bg-rose-50 border-rose-500 text-rose-700'
                    : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-blue-600'
                }`}
              />
            </div>
          </div>

          {/* Capacity Utilization Progress Bars */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2.5">
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-600 font-medium">
                  Payload Weight: {weightKg} / {vehicle.payload_capacity_kg} kg
                </span>
                <span
                  className={`font-mono font-bold ${
                    isWeightOverload ? 'text-rose-600' : 'text-slate-900'
                  }`}
                >
                  {weightUtilPct}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isWeightOverload
                      ? 'bg-rose-600'
                      : weightUtilPct > 85
                      ? 'bg-amber-500'
                      : 'bg-blue-600'
                  }`}
                  style={{ width: `${Math.min(weightUtilPct, 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-600 font-medium">
                  Cubic Volume: {volumeL} / {vehicle.volume_capacity_l} L
                </span>
                <span
                  className={`font-mono font-bold ${
                    isVolumeOverload ? 'text-rose-600' : 'text-slate-900'
                  }`}
                >
                  {volumeUtilPct}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isVolumeOverload
                      ? 'bg-rose-600'
                      : volumeUtilPct > 85
                      ? 'bg-amber-500'
                      : 'bg-amber-600'
                  }`}
                  style={{ width: `${Math.min(volumeUtilPct, 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Overload Alert Warning */}
          {isOverload && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <strong className="font-bold">Telematics Capacity Exceeded:</strong>
                <p className="mt-0.5 text-rose-700">
                  {isWeightOverload && `Payload exceeds vehicle weight limit by ${weightKg - vehicle.payload_capacity_kg} kg. `}
                  {isVolumeOverload && `Volume exceeds cargo compartment by ${volumeL - vehicle.volume_capacity_l} L. `}
                  Reduce cargo load before wave dispatch can be authorized.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex items-center justify-between">
          <div className="text-[11px] text-slate-500">
            Assigned to Wave {selectedWave.wave_id} ({selectedWave.time_slot})
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-xs font-semibold text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isOverload}
              className="px-5 py-2 rounded-full text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Confirm Wave Assignment</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

