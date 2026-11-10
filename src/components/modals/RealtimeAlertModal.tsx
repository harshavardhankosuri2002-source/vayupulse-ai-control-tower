import React, { useState, useEffect } from 'react';
import {
  X,
  Send,
  MessageSquare,
  Mail,
  ExternalLink,
  CheckCircle2,
  Phone,
  ShieldCheck,
  Sparkles,
  Building2,
  Clock,
  Eye,
  UserCheck
} from 'lucide-react';
import { NdrQueueItem } from '../../types/dispatch';

interface RealtimeAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: NdrQueueItem | null;
  onSendAlert: (
    channel: 'WHATSAPP' | 'EMAIL',
    recipient: string,
    message: string,
    orderId: string,
    senderPhone?: string,
    senderEmail?: string,
    selectedSlot?: string
  ) => void;
  onPreviewReschedule?: (orderId: string, slot?: string) => void;
}

export const RealtimeAlertModal: React.FC<RealtimeAlertModalProps> = ({
  isOpen,
  onClose,
  order,
  onSendAlert,
  onPreviewReschedule
}) => {
  if (!isOpen || !order) return null;

  const [activeChannel, setActiveChannel] = useState<'WHATSAPP' | 'EMAIL'>('WHATSAPP');

  // Sender / Control Tower Desk Contact (persisted in localStorage)
  const [senderPhone, setSenderPhone] = useState<string>(() => {
    return (
      (typeof window !== 'undefined' && localStorage.getItem('VAYUPULSE_SENDER_PHONE')) ||
      '+91 80000 11223'
    );
  });
  const [senderEmail, setSenderEmail] = useState<string>(() => {
    return (
      (typeof window !== 'undefined' && localStorage.getItem('VAYUPULSE_SENDER_EMAIL')) ||
      'dispatch@vayupulse.local'
    );
  });

  // Receiver Contact (editable per order)
  const [receiverPhone, setReceiverPhone] = useState<string>('+91 9898450434');
  const [receiverEmail, setReceiverEmail] = useState<string>('recipient@example.com');

  // Assigned Time Slot
  const [selectedSlot, setSelectedSlot] = useState<string>('17:00–20:00 (Evening Express)');
  const [customMessage, setCustomMessage] = useState<string>('');

  // Persist Sender updates to localStorage
  const handleSenderPhoneChange = (val: string) => {
    setSenderPhone(val);
    if (typeof window !== 'undefined') localStorage.setItem('VAYUPULSE_SENDER_PHONE', val);
  };

  const handleSenderEmailChange = (val: string) => {
    setSenderEmail(val);
    if (typeof window !== 'undefined') localStorage.setItem('VAYUPULSE_SENDER_EMAIL', val);
  };

  // Generate In-App Reschedule URL using actual current origin and path
  const getRescheduleUrl = (orderId: string, slot: string) => {
    if (typeof window === 'undefined') return `/reschedule/${orderId}`;
    const origin = window.location.origin;
    const pathname = window.location.pathname;
    return `${origin}${pathname}?reschedule=${orderId}&slot=${encodeURIComponent(slot)}`;
  };

  // Pre-populate realistic message when order or slot or sender changes
  useEffect(() => {
    if (order) {
      // Pre-fill receiver phone from order if available
      if (order.customer_masked_phone) {
        setReceiverPhone(order.customer_masked_phone.replace('****', '9845'));
      }
      setReceiverEmail(`customer_${order.order_id.toLowerCase()}@example.com`);

      const currentRescheduleUrl = getRescheduleUrl(order.order_id, selectedSlot);
      const defaultMsg =
        `Hi! This is VayuPulse AI Last-Mile Support regarding your order ${order.order_id} with ${order.carrier_code} in ${order.locality} (PIN: ${order.pin_code}, DIGIPIN: ${order.digipin}).\n\n` +
        `Our delivery partner was unable to complete the drop earlier today. We have assigned a reattempt window for:\n` +
        `🕒 ${selectedSlot}\n\n` +
        `You can confirm this slot, pick another window, or leave gate security drop instructions via your personal self-reschedule link:\n` +
        `${currentRescheduleUrl}\n\n` +
        `Control Tower Desk Contact: ${senderPhone} | ${senderEmail}\n` +
        `Thank you for helping us deliver your package safely!`;
      setCustomMessage(defaultMsg);
    }
  }, [order, selectedSlot, senderPhone, senderEmail]);

  const handleSendWhatsApp = () => {
    const sanitized = receiverPhone.replace(/[^0-9]/g, '');
    const encodedText = encodeURIComponent(customMessage);
    const waUrl = `https://wa.me/${sanitized}?text=${encodedText}`;

    // Open WhatsApp Web / App directly in a new tab
    window.open(waUrl, '_blank');

    onSendAlert(
      'WHATSAPP',
      receiverPhone,
      customMessage,
      order.order_id,
      senderPhone,
      senderEmail,
      selectedSlot
    );
    onClose();
  };

  const handleSendEmail = () => {
    const subject = encodeURIComponent(
      `VayuPulse AI: Delivery Reattempt & Slot Selection for Order ${order.order_id}`
    );
    const body = encodeURIComponent(customMessage);
    const mailtoUrl = `mailto:${receiverEmail}?subject=${subject}&body=${body}`;

    window.open(mailtoUrl, '_blank');

    onSendAlert(
      'EMAIL',
      receiverEmail,
      customMessage,
      order.order_id,
      senderPhone,
      senderEmail,
      selectedSlot
    );
    onClose();
  };

  const handlePreview = () => {
    const url = getRescheduleUrl(order.order_id, selectedSlot);
    if (onPreviewReschedule) {
      onPreviewReschedule(order.order_id, selectedSlot);
      onClose();
    } else {
      window.open(url, '_blank');
    }
  };

  const currentRescheduleUrl = getRescheduleUrl(order.order_id, selectedSlot);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200 my-4">
        {/* Header */}
        <div className="bg-[#0F172A] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-md">
              <Send className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base tracking-tight text-white">
                  Send Real-Time Dispatch Alert
                </h3>
                <span className="bg-emerald-500/20 text-emerald-300 font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                  {order.order_id}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                {order.locality}, {order.city} • DIGIPIN: <span className="font-mono text-emerald-300">{order.digipin}</span>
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

        {/* Channel Selector Tab Pill Bar */}
        <div className="bg-slate-100 p-2 px-6 flex items-center gap-2 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setActiveChannel('WHATSAPP')}
            className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeChannel === 'WHATSAPP'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>WhatsApp Instant Dispatch (wa.me)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveChannel('EMAIL')}
            className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeChannel === 'EMAIL'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            <Mail className="w-4 h-4" />
            <span>Email Alert (mailto / Webhook)</span>
          </button>
        </div>

        {/* Modal Form */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Two-Column Contact Header: SENDER vs RECEIVER */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            {/* Column 1: SENDER (Control Tower Desk Contact) */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 uppercase tracking-wider pb-1 border-b border-slate-200">
                <Building2 className="w-3.5 h-3.5 text-blue-600" />
                <span>Sender / Control Tower Desk</span>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                  Sender WhatsApp / Phone:
                </label>
                <input
                  type="text"
                  value={senderPhone}
                  onChange={(e) => handleSenderPhoneChange(e.target.value)}
                  placeholder="+91 80000 11223"
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-900 font-mono font-bold focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                  Sender Ops Email:
                </label>
                <input
                  type="email"
                  value={senderEmail}
                  onChange={(e) => handleSenderEmailChange(e.target.value)}
                  placeholder="dispatch@vayupulse.local"
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            {/* Column 2: RECEIVER (Customer / Consignee) */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 uppercase tracking-wider pb-1 border-b border-slate-200">
                <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Receiver / Consignee Contact</span>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                  Receiver WhatsApp Number:
                </label>
                <input
                  type="text"
                  value={receiverPhone}
                  onChange={(e) => setReceiverPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-900 font-mono font-bold focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                  Receiver Email Address:
                </label>
                <input
                  type="email"
                  value={receiverEmail}
                  onChange={(e) => setReceiverEmail(e.target.value)}
                  placeholder="customer@example.com"
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>
          </div>

          {/* Assigned Slot Dropdown */}
          <div className="bg-white p-3.5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600" />
              <div>
                <div className="text-xs font-bold text-slate-900">Assigned Reattempt Slot:</div>
                <div className="text-[11px] text-slate-500">Embedded in link for instant 1-click confirmation</div>
              </div>
            </div>

            <select
              value={selectedSlot}
              onChange={(e) => setSelectedSlot(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-900 outline-none focus:border-blue-600 cursor-pointer"
            >
              <option value="09:00–12:00 (Morning Priority)">09:00–12:00 (Morning Priority)</option>
              <option value="12:00–15:00 (Midday Drop)">12:00–15:00 (Midday Drop)</option>
              <option value="15:00–18:00 (Afternoon Express)">15:00–18:00 (Afternoon Express)</option>
              <option value="17:00–20:00 (Evening Express)">17:00–20:00 (Evening Express)</option>
              <option value="Tomorrow 10:00–13:00 (Next Day Wave)">Tomorrow 10:00–13:00 (Next Day Wave)</option>
            </select>
          </div>

          {/* Editable Alert Message Body */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center justify-between">
              <span>Customer Alert Message (Auto-Formatted):</span>
              <span className="text-[10px] text-slate-400">Includes live working reschedule link</span>
            </label>
            <textarea
              rows={7}
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-900 leading-relaxed font-sans focus:outline-none focus:border-blue-600 focus:bg-white"
            />
          </div>

          {/* Working In-App Reschedule URL Banner with Preview Button */}
          <div className="p-3.5 bg-blue-50/70 rounded-2xl border border-blue-200 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 overflow-hidden flex-1 min-w-[240px]">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
              <div className="truncate">
                <span className="text-blue-900 font-bold block">Live Customer Self-Reschedule URL:</span>
                <span className="font-mono text-[11px] text-blue-700 truncate block">
                  {currentRescheduleUrl}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePreview}
              className="px-3.5 py-1.5 bg-white hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-xl border border-blue-300 flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-xs"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview Customer Link ↗</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex items-center justify-between">
          <div className="text-[11px] text-slate-500 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Opens {activeChannel === 'WHATSAPP' ? 'WhatsApp (wa.me)' : 'Email Client'} cleanly</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-xs font-semibold text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Cancel
            </button>

            {activeChannel === 'WHATSAPP' ? (
              <button
                type="button"
                onClick={handleSendWhatsApp}
                className="px-5 py-2 rounded-full text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Send via WhatsApp</span>
                <ExternalLink className="w-3 h-3 ml-0.5 opacity-80" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSendEmail}
                className="px-5 py-2 rounded-full text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Send via Email</span>
                <ExternalLink className="w-3 h-3 ml-0.5 opacity-80" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
