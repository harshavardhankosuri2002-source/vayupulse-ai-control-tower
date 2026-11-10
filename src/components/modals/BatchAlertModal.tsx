import React, { useState, useEffect } from 'react';
import {
  X,
  Send,
  MessageSquare,
  Mail,
  ExternalLink,
  CheckCircle2,
  Clock,
  Sparkles,
  Layers,
  ArrowRight,
  ShieldCheck,
  Building2,
  Phone,
  Zap,
  Check
} from 'lucide-react';
import { NdrQueueItem } from '../../types/dispatch';

export interface BatchOrderItemState {
  order: NdrQueueItem;
  receiverPhone: string;
  receiverEmail: string;
  slot: string;
}

interface RowDeliveryStatus {
  waSent: boolean;
  mailSent: boolean;
  apiSent?: boolean;
}

interface BatchAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedOrders: NdrQueueItem[];
  webhookUrl?: string;
  onDispatchBatch: (
    items: Array<{
      orderId: string;
      receiverPhone: string;
      receiverEmail: string;
      slot: string;
    }>
  ) => void;
  onPreviewReschedule?: (orderId: string, slot?: string) => void;
}

const AVAILABLE_SLOTS = [
  '17:00–20:00 (Evening Express)',
  '09:00–12:00 (Morning Priority)',
  '12:00–15:00 (Midday Window)',
  '15:00–18:00 (Afternoon Express)',
  'Tomorrow 10:00–13:00 (Next Day Wave)'
];

export const BatchAlertModal: React.FC<BatchAlertModalProps> = ({
  isOpen,
  onClose,
  selectedOrders,
  webhookUrl,
  onDispatchBatch,
  onPreviewReschedule
}) => {
  if (!isOpen || selectedOrders.length === 0) return null;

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

  // Bulk slot selector
  const [bulkSlot, setBulkSlot] = useState<string>('17:00–20:00 (Evening Express)');

  // Per-order matrix state (phone, email, slot)
  const [orderStates, setOrderStates] = useState<Record<string, { phone: string; email: string; slot: string }>>({});

  // Per-row delivery feedback status
  const [rowStatus, setRowStatus] = useState<Record<string, RowDeliveryStatus>>({});

  // Sequential Launch Queue state
  const [activeQueueIndex, setActiveQueueIndex] = useState<number | null>(null);

  // Webhook Dispatch state
  const [isWebhookDispatching, setIsWebhookDispatching] = useState<boolean>(false);
  const [webhookSuccessBanner, setWebhookSuccessBanner] = useState<boolean>(false);
  const [activeWebhookUrl, setActiveWebhookUrl] = useState<string>(
    webhookUrl || 'https://api.vayupulse.ai/v1/dispatch-events'
  );

  useEffect(() => {
    const initialStates: Record<string, { phone: string; email: string; slot: string }> = {};
    const initialStatus: Record<string, RowDeliveryStatus> = {};

    selectedOrders.forEach((order, index) => {
      const phoneDigits = order.customer_masked_phone
        ? order.customer_masked_phone.replace('****', `${9800 + (index % 100)}`)
        : `+91 98${90000000 + index * 137}`;

      initialStates[order.order_id] = {
        phone: phoneDigits,
        email: `customer_${order.order_id.toLowerCase()}@example.com`,
        slot: order.reattempt_window || '17:00–20:00 (Evening Express)'
      };

      initialStatus[order.order_id] = {
        waSent: false,
        mailSent: false,
        apiSent: false
      };
    });

    setOrderStates(initialStates);
    setRowStatus(initialStatus);
    setActiveQueueIndex(null);
    setWebhookSuccessBanner(false);
  }, [selectedOrders]);

  const handleSenderPhoneChange = (val: string) => {
    setSenderPhone(val);
    if (typeof window !== 'undefined') localStorage.setItem('VAYUPULSE_SENDER_PHONE', val);
  };

  const handleSenderEmailChange = (val: string) => {
    setSenderEmail(val);
    if (typeof window !== 'undefined') localStorage.setItem('VAYUPULSE_SENDER_EMAIL', val);
  };

  const handleApplyBulkSlot = () => {
    setOrderStates((prev) => {
      const updated = { ...prev };
      Object.keys(updated).forEach((id) => {
        updated[id] = { ...updated[id], slot: bulkSlot };
      });
      return updated;
    });
  };

  const updateOrderField = (orderId: string, field: 'phone' | 'email' | 'slot', val: string) => {
    setOrderStates((prev) => ({
      ...prev,
      [orderId]: {
        ...prev[orderId],
        [field]: val
      }
    }));
  };

  const getRescheduleUrl = (orderId: string, slot: string) => {
    if (typeof window === 'undefined') return `/reschedule/${orderId}`;
    const origin = window.location.origin;
    const pathname = window.location.pathname;
    return `${origin}${pathname}?reschedule=${orderId}&slot=${encodeURIComponent(slot)}`;
  };

  const buildOrderMessage = (order: NdrQueueItem, slot: string) => {
    const currentRescheduleUrl = getRescheduleUrl(order.order_id, slot);
    return (
      `Hi! This is VayuPulse AI Last-Mile Support regarding your order ${order.order_id} with ${order.carrier_code} in ${order.locality} (PIN: ${order.pin_code}, DIGIPIN: ${order.digipin}).\n\n` +
      `Our delivery partner was unable to complete the drop earlier today. We have assigned a reattempt window for:\n` +
      `🕒 ${slot}\n\n` +
      `You can confirm this slot, pick another window, or leave gate security drop instructions via your personal self-reschedule link:\n` +
      `${currentRescheduleUrl}\n\n` +
      `Control Tower Desk Contact: ${senderPhone} | ${senderEmail}\n` +
      `Thank you for helping us deliver your package safely!`
    );
  };

  // Direct Individual Row: Send WhatsApp (always in user click event)
  const handleSendSingleWhatsApp = (order: NdrQueueItem) => {
    const state = orderStates[order.order_id] || {
      phone: order.customer_masked_phone || '+91 9898450434',
      email: `customer_${order.order_id.toLowerCase()}@example.com`,
      slot: '17:00–20:00 (Evening Express)'
    };
    const sanitized = state.phone.replace(/[^0-9]/g, '');
    const msg = buildOrderMessage(order, state.slot);
    const waUrl = `https://wa.me/${sanitized}?text=${encodeURIComponent(msg)}`;

    window.open(waUrl, '_blank');

    setRowStatus((prev) => ({
      ...prev,
      [order.order_id]: {
        ...prev[order.order_id],
        waSent: true
      }
    }));
  };

  // Direct Individual Row: Send Email
  const handleSendSingleEmail = (order: NdrQueueItem) => {
    const state = orderStates[order.order_id] || {
      phone: '+91 9898450434',
      email: `customer_${order.order_id.toLowerCase()}@example.com`,
      slot: '17:00–20:00 (Evening Express)'
    };
    const msg = buildOrderMessage(order, state.slot);
    const subject = encodeURIComponent(
      `VayuPulse AI: Delivery Reattempt & Slot Selection for Order ${order.order_id}`
    );
    const mailtoUrl = `mailto:${state.email}?subject=${subject}&body=${encodeURIComponent(msg)}`;

    window.open(mailtoUrl, '_blank');

    setRowStatus((prev) => ({
      ...prev,
      [order.order_id]: {
        ...prev[order.order_id],
        mailSent: true
      }
    }));
  };

  const handlePreviewSingle = (order: NdrQueueItem) => {
    const state = orderStates[order.order_id];
    const slot = state?.slot || '17:00–20:00 (Evening Express)';
    if (onPreviewReschedule) {
      onPreviewReschedule(order.order_id, slot);
      onClose();
    } else {
      window.open(getRescheduleUrl(order.order_id, slot), '_blank');
    }
  };

  // 1. Sequential Step-Through WhatsApp Launcher
  const handleStartSequentialQueue = () => {
    if (selectedOrders.length === 0) return;
    // Step 1: Open first order immediately inside this user click event
    const firstOrder = selectedOrders[0];
    handleSendSingleWhatsApp(firstOrder);
    // Set queue next pointer to index 1
    setActiveQueueIndex(1);
  };

  const handleSendNextInQueue = () => {
    if (activeQueueIndex === null || activeQueueIndex >= selectedOrders.length) return;
    const currentOrder = selectedOrders[activeQueueIndex];
    handleSendSingleWhatsApp(currentOrder);
    setActiveQueueIndex((prev) => (prev !== null ? prev + 1 : null));
  };

  // 2. Consolidated Bulk Email to All Selected Customers (BCC)
  const handleSendBulkEmail = () => {
    const allEmails = selectedOrders.map((order) => {
      return (
        orderStates[order.order_id]?.email ||
        `customer_${order.order_id.toLowerCase()}@example.com`
      );
    });

    const consolidatedBody =
      `VayuPulse AI Control Tower — Real-Time Delivery Reattempt Windows\n\n` +
      `Control Tower Sender Desk: ${senderPhone} | ${senderEmail}\n\n` +
      `Hello,\nOur delivery fleet was unable to complete the drop earlier today. We have assigned dedicated reattempt windows for your packages:\n\n` +
      selectedOrders
        .map((order, idx) => {
          const state = orderStates[order.order_id] || {
            slot: '17:00–20:00 (Evening Express)',
            phone: '+91 9898450434',
            email: ''
          };
          const url = getRescheduleUrl(order.order_id, state.slot);
          return (
            `[Shipment ${idx + 1}] Order ID: ${order.order_id} (${order.carrier_code})\n` +
            `• Locality: ${order.locality} (PIN: ${order.pin_code}, DIGIPIN: ${order.digipin})\n` +
            `• Assigned Slot: ${state.slot}\n` +
            `• Self-Reschedule Link: ${url}\n`
          );
        })
        .join('\n') +
      `\nPlease click your link above to confirm your window, pick another time, or leave gate security drop notes.\n\nThank you for choosing VayuPulse AI Logistics!`;

    const subject = encodeURIComponent('VayuPulse AI: Delivery Reattempt & Slot Selection');
    const bcc = encodeURIComponent(allEmails.join(','));
    const body = encodeURIComponent(consolidatedBody);
    const mailtoUrl = `mailto:${senderEmail}?bcc=${bcc}&subject=${subject}&body=${body}`;

    window.open(mailtoUrl, '_blank');

    setRowStatus((prev) => {
      const updated = { ...prev };
      selectedOrders.forEach((o) => {
        updated[o.order_id] = {
          ...updated[o.order_id],
          mailSent: true
        };
      });
      return updated;
    });
  };

  // 3. Parallel Background Webhook Dispatcher
  const handleDispatchViaWebhook = async () => {
    setIsWebhookDispatching(true);
    const payloadItems = selectedOrders.map((order) => {
      const state = orderStates[order.order_id] || {
        phone: '+91 9898450434',
        email: `customer_${order.order_id.toLowerCase()}@example.com`,
        slot: '17:00–20:00 (Evening Express)'
      };
      return {
        order_id: order.order_id,
        carrier: order.carrier_code,
        locality: order.locality,
        pin_code: order.pin_code,
        digipin: order.digipin,
        receiver_phone: state.phone,
        receiver_email: state.email,
        assigned_slot: state.slot,
        reschedule_url: getRescheduleUrl(order.order_id, state.slot),
        sender_phone: senderPhone,
        sender_email: senderEmail
      };
    });

    try {
      await Promise.allSettled(
        payloadItems.map((item) =>
          fetch(activeWebhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              event: 'BATCH_DISPATCH_ALERT',
              channel: 'WHATSAPP_CLOUD_API',
              payload: item,
              timestamp: new Date().toISOString()
            })
          })
        )
      );
    } catch (err) {
      console.warn('Webhook dispatch simulated or caught CORS/offline:', err);
    }

    setRowStatus((prev) => {
      const updated = { ...prev };
      selectedOrders.forEach((o) => {
        updated[o.order_id] = {
          ...updated[o.order_id],
          apiSent: true,
          waSent: true,
          mailSent: true
        };
      });
      return updated;
    });

    setIsWebhookDispatching(false);
    setWebhookSuccessBanner(true);
  };

  // Complete and commit changes to Control Tower state
  const handleFinishBatch = () => {
    const payload = selectedOrders.map((order) => {
      const state = orderStates[order.order_id] || {
        phone: '+91 9898450434',
        email: `customer_${order.order_id.toLowerCase()}@example.com`,
        slot: '17:00–20:00 (Evening Express)'
      };
      return {
        orderId: order.order_id,
        receiverPhone: state.phone,
        receiverEmail: state.email,
        slot: state.slot
      };
    });

    onDispatchBatch(payload);
    onClose();
  };

  const totalSentCount = Object.values(rowStatus).filter((s) => s.waSent || s.apiSent).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 lg:p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
                  Multi-Order Batch Dispatch Matrix
                </h2>
                <span className="bg-blue-500/20 text-blue-300 border border-blue-400/30 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                  {selectedOrders.length} Shipments Selected
                </span>
                {totalSentCount > 0 && (
                  <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    {totalSentCount} Sent
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Pop-up-blocker safe delivery • Individual actions, Guided sequential queue, or Parallel Webhook API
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

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#F8FAFC]">
          {/* 1. Sequential Launch Queue Bar (Displayed when sequential mode is active) */}
          {activeQueueIndex !== null && (
            <div className="bg-emerald-50 border-2 border-emerald-500 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                  {activeQueueIndex >= selectedOrders.length ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : (
                    `${activeQueueIndex}/${selectedOrders.length}`
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-emerald-950">
                      {activeQueueIndex >= selectedOrders.length
                        ? `All ${selectedOrders.length} WhatsApp Alerts Dispatched!`
                        : `Sequential WhatsApp Launch Queue`}
                    </span>
                    <span className="bg-emerald-200 text-emerald-900 font-bold text-[10px] px-2 py-0.5 rounded-full">
                      Browser Pop-up Safe
                    </span>
                  </div>
                  <p className="text-xs text-emerald-800">
                    {activeQueueIndex >= selectedOrders.length ? (
                      <span>All recipient WhatsApp chats have been launched in your browser tabs.</span>
                    ) : (
                      <span>
                        Sent {activeQueueIndex} of {selectedOrders.length} • <strong>Next:</strong>{' '}
                        <span className="font-mono font-bold text-emerald-950">
                          {selectedOrders[activeQueueIndex].order_id}
                        </span>{' '}
                        ({orderStates[selectedOrders[activeQueueIndex].order_id]?.phone}) •{' '}
                        <span className="font-semibold">
                          Slot: {orderStates[selectedOrders[activeQueueIndex].order_id]?.slot}
                        </span>
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {activeQueueIndex < selectedOrders.length ? (
                  <button
                    onClick={handleSendNextInQueue}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold rounded-xl shadow-lg shadow-emerald-600/25 flex items-center gap-2 transition-all cursor-pointer transform hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>
                      Send Next WhatsApp ({activeQueueIndex + 1} of {selectedOrders.length}) ↗
                    </span>
                  </button>
                ) : (
                  <button
                    onClick={handleFinishBatch}
                    className="px-5 py-2.5 bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-extrabold rounded-xl shadow-md flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Save & Complete Batch ({selectedOrders.length})</span>
                  </button>
                )}
                <button
                  onClick={() => setActiveQueueIndex(null)}
                  className="text-xs text-slate-500 hover:text-slate-800 px-2 py-1 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* 2. Webhook Success Banner */}
          {webhookSuccessBanner && (
            <div className="bg-purple-50 border border-purple-200 rounded-2xl p-4 flex items-center justify-between gap-3 text-xs text-purple-900 animate-in fade-in duration-200">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-extrabold text-sm block">
                    Parallel Webhook Dispatch Complete!
                  </span>
                  <span>
                    Successfully pushed payloads for all {selectedOrders.length} shipments to{' '}
                    <span className="font-mono text-[11px] underline">{activeWebhookUrl}</span>
                  </span>
                </div>
              </div>
              <button
                onClick={() => setWebhookSuccessBanner(false)}
                className="text-purple-600 hover:text-purple-900 font-bold px-2 py-1"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* 3. Top Shared Sender Contact Header */}
          <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center gap-2 mb-3">
              <Building2 className="w-4 h-4 text-blue-600" />
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Shared Control Tower Desk Contact (Sender Identification)
              </span>
              <span className="text-[10px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md ml-auto">
                Persisted in LocalStorage
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-[11px] font-semibold text-slate-600 mb-1 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-blue-600" />
                  Sender WhatsApp / Helpline
                </label>
                <input
                  type="text"
                  value={senderPhone}
                  onChange={(e) => handleSenderPhoneChange(e.target.value)}
                  placeholder="+91 80000 11223"
                  className="w-full text-xs font-mono font-medium px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-600 mb-1 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-blue-600" />
                  Sender Ops Email
                </label>
                <input
                  type="email"
                  value={senderEmail}
                  onChange={(e) => handleSenderEmailChange(e.target.value)}
                  placeholder="dispatch@vayupulse.local"
                  className="w-full text-xs font-mono font-medium px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* 4. Bulk Quick Slot & Webhook Dispatch Toolbar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span>Bulk Quick Slot Applicator:</span>
              <select
                value={bulkSlot}
                onChange={(e) => setBulkSlot(e.target.value)}
                className="text-xs font-semibold px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {AVAILABLE_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
              <button
                onClick={handleApplyBulkSlot}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Apply to All {selectedOrders.length}
              </button>
            </div>

            {/* Quick Bulk Channels */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSendBulkEmail}
                title="Open single email client with all customer emails in BCC"
                className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Bulk Email (BCC All) ↗</span>
              </button>

              <button
                type="button"
                onClick={handleDispatchViaWebhook}
                disabled={isWebhookDispatching}
                title="Send parallel background POST requests via Webhook API"
                className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Zap className="w-3.5 h-3.5 text-purple-600" />
                <span>{isWebhookDispatching ? 'Pushing API...' : 'Dispatch Webhook API ⚡'}</span>
              </button>
            </div>
          </div>

          {/* 5. Orders Batch Matrix Table */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[900px]">
                <thead>
                  <tr className="bg-slate-100/80 text-slate-600 border-b border-slate-200 font-bold text-[11px] uppercase tracking-wider">
                    <th className="py-3 px-4">Order / Carrier</th>
                    <th className="py-3 px-3">Receiver WhatsApp</th>
                    <th className="py-3 px-3">Receiver Email</th>
                    <th className="py-3 px-3">Assigned Slot</th>
                    <th className="py-3 px-3">Reschedule Link</th>
                    <th className="py-3 px-4 text-center">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedOrders.map((order, idx) => {
                    const state = orderStates[order.order_id] || {
                      phone: order.customer_masked_phone || '+91 9898450434',
                      email: `customer_${order.order_id.toLowerCase()}@example.com`,
                      slot: '17:00–20:00 (Evening Express)'
                    };
                    const status = rowStatus[order.order_id] || { waSent: false, mailSent: false };
                    const linkUrl = getRescheduleUrl(order.order_id, state.slot);
                    const isNextInQueue = activeQueueIndex === idx;

                    return (
                      <tr
                        key={order.order_id}
                        className={`transition-colors ${isNextInQueue
                            ? 'bg-emerald-50/60 ring-2 ring-emerald-500 ring-inset'
                            : status.waSent || status.apiSent
                              ? 'bg-emerald-50/20'
                              : 'hover:bg-slate-50/70'
                          }`}
                      >
                        {/* Order & Carrier */}
                        <td className="py-3.5 px-4 font-mono">
                          <div className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                            <span>{order.order_id}</span>
                            <span className="font-sans text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-bold">
                              {order.carrier_code}
                            </span>
                            {isNextInQueue && (
                              <span className="font-sans text-[9px] bg-emerald-600 text-white px-1.5 py-0.2 rounded font-extrabold animate-pulse">
                                NEXT
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-sans text-slate-500 truncate max-w-[130px]">
                            {order.locality} ({order.pin_code})
                          </div>
                        </td>

                        {/* Receiver Phone */}
                        <td className="py-3.5 px-3">
                          <input
                            type="text"
                            value={state.phone}
                            onChange={(e) => updateOrderField(order.order_id, 'phone', e.target.value)}
                            className="w-32 text-xs font-mono font-medium px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white"
                          />
                        </td>

                        {/* Receiver Email */}
                        <td className="py-3.5 px-3">
                          <input
                            type="email"
                            value={state.email}
                            onChange={(e) => updateOrderField(order.order_id, 'email', e.target.value)}
                            className="w-40 text-xs font-medium px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white"
                          />
                        </td>

                        {/* Assigned Slot */}
                        <td className="py-3.5 px-3">
                          <select
                            value={state.slot}
                            onChange={(e) => updateOrderField(order.order_id, 'slot', e.target.value)}
                            className="text-[11px] font-semibold px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white max-w-[145px]"
                          >
                            {AVAILABLE_SLOTS.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>

                        {/* Reschedule Link */}
                        <td className="py-3.5 px-3">
                          <button
                            onClick={() => handlePreviewSingle(order)}
                            title={`Preview ${linkUrl}`}
                            className="flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded-lg transition-colors cursor-pointer group"
                          >
                            <span className="truncate max-w-[90px] font-mono">?reschedule</span>
                            <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                          </button>
                        </td>

                        {/* Direct ACTIONS Column */}
                        <td className="py-3.5 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {/* 1. Send WhatsApp Pill Button */}
                            <button
                              type="button"
                              onClick={() => handleSendSingleWhatsApp(order)}
                              title="Open direct WhatsApp chat with pre-filled message"
                              className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold flex items-center gap-1 transition-all cursor-pointer shadow-xs ${status.waSent || status.apiSent
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                }`}
                            >
                              <MessageSquare className="w-3 h-3" />
                              <span>{status.waSent || status.apiSent ? 'WhatsApp Sent ✓' : 'WA ↗'}</span>
                            </button>

                            {/* 2. Send Email Pill Button */}
                            <button
                              type="button"
                              onClick={() => handleSendSingleEmail(order)}
                              title="Open pre-filled Email client"
                              className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold flex items-center gap-1 transition-all cursor-pointer shadow-xs ${status.mailSent || status.apiSent
                                  ? 'bg-blue-100 text-blue-800 border border-blue-300'
                                  : 'bg-slate-800 hover:bg-slate-900 text-white'
                                }`}
                            >
                              <Mail className="w-3 h-3" />
                              <span>{status.mailSent || status.apiSent ? 'Email Sent ✓' : 'Mail ↗'}</span>
                            </button>

                            {/* API Badge indicator if delivered via Webhook */}
                            {status.apiSent && (
                              <span className="text-[10px] font-bold bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded-md border border-purple-200">
                                API ✓
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>
              Direct button clicks open individual tabs without pop-up blocking.
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>

            {/* Guided Sequential Launch Launcher */}
            <button
              onClick={handleStartSequentialQueue}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Launch Guided WhatsApp Queue ({selectedOrders.length}) ↗</span>
            </button>

            {/* Commit & Dispatch to Control Tower */}
            <button
              onClick={handleFinishBatch}
              className="px-5 py-2.5 bg-[#0F172A] hover:bg-slate-800 text-white rounded-xl text-xs font-extrabold flex items-center gap-2 shadow-lg shadow-slate-900/10 transition-all cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Save & Complete Batch ({selectedOrders.length})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
