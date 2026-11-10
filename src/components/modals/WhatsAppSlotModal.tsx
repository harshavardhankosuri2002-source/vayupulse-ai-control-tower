import React, { useState } from 'react';
import { X, Send, CheckCircle2, ShieldCheck, Clock, MessageSquare, Smartphone } from 'lucide-react';
import { NdrQueueItem } from '../../types/dispatch';

interface WhatsAppSlotModalProps {
  item: NdrQueueItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (caseId: string, slotSelected: string) => void;
  piiMasked: boolean;
}

export const WhatsAppSlotModal: React.FC<WhatsAppSlotModalProps> = ({
  item,
  isOpen,
  onClose,
  onSuccess,
  piiMasked
}) => {
  if (!isOpen || !item) return null;

  const [selectedSlot, setSelectedSlot] = useState<string>(
    item.reattempt_window ? `Tomorrow, ${item.reattempt_window}` : 'Tomorrow, 10:00 AM - 01:00 PM'
  );
  const [isSending, setIsSending] = useState(false);
  const [simulatedReplyReceived, setSimulatedReplyReceived] = useState(false);

  const displayPhone = !piiMasked
    ? item.customer_masked_phone.replace('****', '9821')
    : item.customer_masked_phone;

  const handleSendLink = () => {
    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      setSimulatedReplyReceived(true);
    }, 1100);
  };

  const handleConfirmResolution = () => {
    onSuccess(item.ndr_case_id, selectedSlot);
    onClose();
    setSimulatedReplyReceived(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-modal w-full max-w-lg overflow-hidden border border-zinc-200">
        {/* Header */}
        <div className="bg-[#075E54] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base">WhatsApp Interactive Dispatch Bot</h3>
                <ShieldCheck className="w-4 h-4 text-emerald-300" />
              </div>
              <p className="text-xs text-emerald-100">Official Meta Business API • {item.hub_id} ({item.city})</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-3.5 flex items-center justify-between text-xs">
            <div>
              <span className="text-zinc-500">Order: </span>
              <span className="font-semibold text-zinc-900">{item.order_id}</span>
            </div>
            <div>
              <span className="text-zinc-500">Phone: </span>
              <span className="font-mono font-medium text-zinc-800">{displayPhone}</span>
            </div>
            <div className="bg-plum/10 text-plum font-semibold px-2 py-0.5 rounded-full text-[11px]">
              {item.ndr_case_id}
            </div>
          </div>

          {/* Simulated WhatsApp Chat View */}
          <div className="bg-[#E5DDD5] rounded-2xl p-4 space-y-3 max-h-[340px] overflow-y-auto border border-[#D1D7DB]">
            <div className="flex justify-center">
              <span className="bg-[#FCF4CB] text-[#54656F] text-[10px] px-2.5 py-1 rounded-md shadow-xs">
                Messages and calls are end-to-end encrypted
              </span>
            </div>

            {/* Outgoing WhatsApp Interactive Template */}
            <div className="bg-white rounded-xl rounded-tl-none p-3.5 shadow-sm max-w-[90%] text-xs space-y-2 text-zinc-800">
              <div className="font-semibold text-[#075E54] flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5" />
                Dispatch Delivery Notification
              </div>
              <p>
                Hi valued customer, our delivery partner for order{' '}
                <span className="font-mono font-bold text-zinc-900">{item.order_id}</span> encountered an exception ({item.ndr_reason_code}).
              </p>
              <p className="text-zinc-600">
                Please select your preferred alternative 3-hour delivery slot below to confirm First-Attempt handover:
              </p>

              {/* Slot Options */}
              <div className="space-y-1.5 pt-1">
                {[
                  'Tomorrow, 10:00 AM - 01:00 PM',
                  'Tomorrow, 02:00 PM - 05:00 PM',
                  'Tomorrow, 05:00 PM - 08:00 PM'
                ].map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    disabled={isSending || simulatedReplyReceived}
                    onClick={() => setSelectedSlot(slot)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium border transition-all flex items-center justify-between cursor-pointer ${
                      selectedSlot === slot
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs'
                        : 'bg-zinc-50 hover:bg-zinc-100 border-zinc-200 text-zinc-700'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-zinc-500" />
                      {slot}
                    </span>
                    {selectedSlot === slot && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  </button>
                ))}
              </div>
              <div className="text-[10px] text-zinc-400 text-right">09:12 AM ✓✓</div>
            </div>

            {/* Customer Reply simulation */}
            {simulatedReplyReceived && (
              <div className="flex justify-end">
                <div className="bg-[#D9FDD3] rounded-xl rounded-tr-none p-3 shadow-sm max-w-[85%] text-xs space-y-1 text-zinc-800">
                  <div className="text-[11px] font-semibold text-emerald-900">Customer Selected:</div>
                  <div className="bg-white/80 px-2 py-1 rounded text-emerald-950 font-medium">
                    {selectedSlot}
                  </div>
                  <div className="text-[10px] text-emerald-700 text-right">09:13 AM ✓✓</div>
                </div>
              </div>
            )}
          </div>

          {/* Action Footer */}
          {!simulatedReplyReceived ? (
            <div className="pt-2 flex items-center justify-between">
              <span className="text-xs text-zinc-500">
                Reason: <strong className="text-rose-600">{item.ndr_reason_code}</strong> ({item.ndr_reason_category})
              </span>
              <button
                type="button"
                onClick={handleSendLink}
                disabled={isSending}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-5 py-2.5 rounded-full flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                {isSending ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Sending Template...
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    Send Interactive Slot Link
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="pt-2 bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-emerald-900">Customer Reschedule Confirmed!</p>
                <p className="text-[11px] text-emerald-700">
                  Slot locked: <strong>{selectedSlot}</strong>. Ready to auto-reschedule wave.
                </p>
              </div>
              <button
                type="button"
                onClick={handleConfirmResolution}
                className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-sm cursor-pointer"
              >
                Apply & Close Exception
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
