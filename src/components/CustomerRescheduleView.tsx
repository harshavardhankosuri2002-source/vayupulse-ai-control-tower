import React, { useState } from 'react';
import {
  Clock,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Building,
  User,
  Truck,
  ArrowLeft,
  Navigation,
  FileText,
  Sparkles,
  PhoneCall
} from 'lucide-react';
import { NdrQueueItem } from '../types/dispatch';

interface CustomerRescheduleViewProps {
  orderId: string;
  initialSlot?: string;
  order?: NdrQueueItem;
  onConfirmReschedule: (
    orderId: string,
    slot: string,
    handoverMode: string,
    landmarkNote: string
  ) => void;
  onBackToControlTower: () => void;
}

export const CustomerRescheduleView: React.FC<CustomerRescheduleViewProps> = ({
  orderId,
  initialSlot,
  order,
  onConfirmReschedule,
  onBackToControlTower
}) => {
  const [selectedSlot, setSelectedSlot] = useState<string>(
    initialSlot || '17:00–20:00 (Post-Office Evening)'
  );
  const [handoverMode, setHandoverMode] = useState<string>('Direct Handover (Personal Reception)');
  const [landmarkNote, setLandmarkNote] = useState<string>(order?.landmark || '');
  const [isConfirmed, setIsConfirmed] = useState<boolean>(false);

  const slots = [
    { id: 'slot-1', time: '09:00–12:00', label: 'Morning Priority Slot' },
    { id: 'slot-2', time: '12:00–15:00', label: 'Midday Delivery Window' },
    { id: 'slot-3', time: '15:00–18:00', label: 'Afternoon Express Window' },
    { id: 'slot-4', time: '17:00–20:00', label: 'Post-Office Evening Slot' },
    { id: 'slot-5', time: 'Tomorrow 10:00–13:00', label: 'Next Day Morning Wave' }
  ];

  const handoverOptions = [
    {
      id: 'direct',
      title: 'Direct Handover',
      desc: 'Deliver directly to consignee with standard delivery OTP.'
    },
    {
      id: 'security',
      title: 'Leave with Building Security',
      desc: 'Authorized drop at gate security or society reception desk.'
    },
    {
      id: 'neighbor',
      title: 'Leave with Neighbor',
      desc: 'Authorized drop at adjacent flat / neighbor.'
    }
  ];

  const handleConfirm = () => {
    onConfirmReschedule(orderId, selectedSlot, handoverMode, landmarkNote);
    setIsConfirmed(true);
  };

  const locality = order?.locality || 'Jubilee Hills';
  const city = order?.city || 'Hyderabad';
  const carrier = order?.carrier_code || 'DELH';
  const digipin = order?.digipin || 'DP-500033-104';
  const orderValue = order?.order_value_inr || 1450;
  const paymentMode = order?.payment_mode || 'Prepaid';

  return (
    <div className="min-h-screen bg-[#F4F6F9] p-4 sm:p-6 lg:p-10 flex flex-col items-center justify-center font-sans antialiased text-slate-900">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
        {/* Top Portal Banner */}
        <div className="bg-[#0F172A] text-white p-6 sm:p-7 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-center justify-between mb-4">
            <button
              onClick={onBackToControlTower}
              className="text-xs text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-full"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Control Tower</span>
            </button>

            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              <span>Verified Customer Portal</span>
            </span>
          </div>

          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                  VayuPulse AI Reschedule Portal
                </h1>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Select your preferred reattempt window & gate handover preference
              </p>
            </div>

            <div className="text-right shrink-0">
              <div className="text-xs text-slate-400 font-mono">Order ID</div>
              <div className="text-base sm:text-lg font-black text-amber-300 font-mono">
                {orderId}
              </div>
            </div>
          </div>
        </div>

        {/* Confirmed Success State View */}
        {isConfirmed ? (
          <div className="p-8 sm:p-10 text-center space-y-6 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                Delivery Slot Confirmed!
              </h2>
              <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
                Thank you! Your delivery associate from <strong>{carrier}</strong> has been notified with your updated slot and gate directions.
              </p>
            </div>

            {/* Summary Confirmation Pill */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-left max-w-lg mx-auto space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 text-xs">
                <span className="text-slate-500 font-medium">Confirmed Time Window:</span>
                <span className="font-extrabold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                  {selectedSlot}
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-slate-200 text-xs">
                <span className="text-slate-500 font-medium">Handover Preference:</span>
                <span className="font-bold text-slate-800">{handoverMode}</span>
              </div>

              {landmarkNote && (
                <div className="pb-2 border-b border-slate-200 text-xs">
                  <span className="text-slate-500 font-medium block mb-0.5">Gate / Landmark Note:</span>
                  <span className="font-medium text-slate-800 italic">"{landmarkNote}"</span>
                </div>
              )}

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">Verified DIGIPIN Geofence:</span>
                <span className="font-mono font-bold text-emerald-700">{digipin}</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onBackToControlTower}
                className="px-6 py-2.5 rounded-full bg-[#0F172A] hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all cursor-pointer inline-flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>← Return to Control Tower Operations</span>
              </button>
            </div>
          </div>
        ) : (
          /* Interactive Reschedule Form */
          <div className="p-6 sm:p-8 space-y-6">
            {/* Package Context Card */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold shrink-0">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-slate-900 text-sm">
                    {locality}, {city}
                  </div>
                  <div className="text-slate-500 text-[11px] mt-0.5 flex items-center gap-1.5">
                    <span>Carrier: <strong>{carrier}</strong></span>
                    <span>•</span>
                    <span>{paymentMode} (₹{orderValue})</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 font-mono text-[11px] bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                <Navigation className="w-3.5 h-3.5 text-blue-600" />
                <span>DIGIPIN: <strong>{digipin}</strong></span>
              </div>
            </div>

            {/* Step 1: Select Preferred Time Window */}
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-blue-600" />
                <span>1. Select Preferred Delivery Reattempt Slot:</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {slots.map((s) => {
                  const isSelected = selectedSlot.includes(s.time);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedSlot(`${s.time} (${s.label})`)}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-500/20 text-blue-950 font-bold'
                          : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm font-extrabold">{s.time}</span>
                        {isSelected && (
                          <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{s.label}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Handover Preference */}
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <User className="w-4 h-4 text-emerald-600" />
                <span>2. Package Handover Preference:</span>
              </label>

              <div className="space-y-2">
                {handoverOptions.map((opt) => {
                  const isSelected = handoverMode.includes(opt.title);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setHandoverMode(opt.title)}
                      className={`w-full p-3 rounded-2xl border text-left transition-all flex items-start justify-between gap-3 cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-500/20 text-emerald-950 font-bold'
                          : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-extrabold">{opt.title}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{opt.desc}</div>
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Gate Note / Landmark Directions */}
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-amber-600" />
                  <span>3. Entrance / Gate Security Instructions (Optional):</span>
                </span>
                <span className="text-[11px] text-slate-400 font-normal">Saves to driver route map</span>
              </label>

              <textarea
                rows={3}
                value={landmarkNote}
                onChange={(e) => setLandmarkNote(e.target.value)}
                placeholder="e.g. Opposite Ratnadeep Supermarket, Gate 2, guard clearance granted..."
                className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-3 text-xs text-slate-900 leading-relaxed focus:outline-none focus:border-blue-600 focus:bg-white"
              />

              {/* Quick suggestion chips */}
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <button
                  type="button"
                  onClick={() =>
                    setLandmarkNote('Gate 2 security entrance, building guard cleared')
                  }
                  className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-semibold transition-colors cursor-pointer"
                >
                  "Gate 2 security entrance"
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLandmarkNote('Call upon arrival at main society gate')
                  }
                  className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-semibold transition-colors cursor-pointer"
                >
                  "Call upon arrival at main gate"
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLandmarkNote('Opposite Ratnadeep Supermarket, 2nd floor Flat 204')
                  }
                  className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-semibold transition-colors cursor-pointer"
                >
                  "Opposite Ratnadeep, Flat 204"
                </button>
              </div>
            </div>

            {/* CTA Button */}
            <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-500">
                Window: <strong>{selectedSlot}</strong>
              </div>

              <button
                type="button"
                onClick={handleConfirm}
                className="w-full sm:w-auto px-7 py-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirm Delivery Slot</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

