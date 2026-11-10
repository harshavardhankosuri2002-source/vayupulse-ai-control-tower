import React, { useState } from 'react';
import { SlidersHorizontal, ArrowUpRight } from 'lucide-react';
import { CarrierScorecardItem } from '../types/dispatch';

interface CarrierScorecardTableProps {
  carriers: CarrierScorecardItem[];
  onInspectCarrier?: (carrier: CarrierScorecardItem) => void;
}

export const CarrierScorecardTable: React.FC<CarrierScorecardTableProps> = ({
  carriers,
  onInspectCarrier
}) => {
  const [useNormalizedFadr, setUseNormalizedFadr] = useState(true);

  return (
    <div className="bg-white rounded-[24px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#E2E8F0] flex flex-col justify-between h-full">
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div>
          <h4 className="font-extrabold text-sm text-slate-900 tracking-tight">
            Cohort-Normalized Carrier Scorecard
          </h4>
          <p className="text-[11px] text-slate-500">
            {useNormalizedFadr ? 'Cohort-Normalized FADR' : 'Raw Observed FADR'} (Click row to inspect)
          </p>
        </div>

        {/* Toggle between Raw FADR and Cohort-Normalized FADR */}
        <button
          type="button"
          onClick={() => setUseNormalizedFadr(!useNormalizedFadr)}
          className={`flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full border transition-all cursor-pointer ${
            useNormalizedFadr
              ? 'bg-blue-50 text-blue-700 border-blue-200 shadow-xs'
              : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
          }`}
        >
          <SlidersHorizontal className="w-3 h-3" />
          <span>{useNormalizedFadr ? 'Normalized' : 'Raw FADR'}</span>
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto mt-2">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="text-slate-400 text-[10px] uppercase border-b border-slate-100 font-bold">
              <th className="pb-1.5 font-bold">Carrier Partner</th>
              <th className="pb-1.5 font-bold text-center">ACS / CAP</th>
              <th className="pb-1.5 font-bold text-right">Cost/Del</th>
              <th className="pb-1.5 font-bold text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium">
            {carriers.map((car) => {
              const displayFadr = useNormalizedFadr
                ? car.normalized_fadr_pct
                : car.raw_fadr_pct;
              return (
                <tr
                  key={car.carrier_id}
                  onClick={() => onInspectCarrier?.(car)}
                  className="hover:bg-slate-50/90 transition-colors cursor-pointer group"
                >
                  <td className="py-2.5">
                    <div className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors flex items-center gap-1">
                      <span>{car.name}</span>
                      <ArrowUpRight className="w-3 h-3 text-slate-300 group-hover:text-blue-600 transition-colors" />
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {car.code} • {displayFadr.toFixed(1)}% ({car.shipments} pkgs)
                    </div>
                  </td>
                  <td className="py-2.5 text-center font-mono">
                    <span className="text-slate-900 font-bold">{car.mean_acs.toFixed(1)}</span>
                    <span className="text-slate-400 mx-1">/</span>
                    <span className="text-slate-600">{car.mean_cap.toFixed(1)}</span>
                  </td>
                  <td className="py-2.5 text-right font-mono font-bold text-slate-900">
                    ₹{car.cost_per_delivery_inr.toFixed(2)}
                  </td>
                  <td className="py-2.5 text-right">
                    <span
                      className={`inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        car.status === 'Optimal'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : car.status === 'Watchlist'
                          ? 'bg-blue-50 text-blue-800 border border-blue-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {car.status === 'Optimal' ? '↗' : '↘'} {car.status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
