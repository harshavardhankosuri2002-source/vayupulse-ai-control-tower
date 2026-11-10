import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Sparkles,
  Send,
  Bot,
  User,
  ShieldCheck,
  CheckCircle2,
  Zap,
  RotateCcw,
  Clock,
  MapPin,
  Lock,
  ChevronDown,
  MessageSquare,
  Cpu,
  Key,
  ExternalLink
} from 'lucide-react';
import {
  AiAgentService,
  ChatMessage,
  AgentAction,
  AgentContextState,
  formatExceptionReasonHuman
} from '../../services/aiAgentService';
import { NdrQueueItem } from '../../types/dispatch';
import { maskPhone, maskAddressLine } from '../../utils/piiMasking';

interface AiAgentDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  context: AgentContextState;
  onApplyAddressPatch: (orderId: string, landmarkNote: string) => void;
  onApplyReattemptSchedule: (orderId: string, windowSlot: string) => void;
  onAppendAuditLog: (action: any, shipmentId: string, details: string) => void;
  onApplyCancelOrder?: (orderId: string, reason: string) => void;
  onOpenRealtimeAlert?: (order: NdrQueueItem) => void;
  piiMasked?: boolean;
}

export const AiAgentDrawer: React.FC<AiAgentDrawerProps> = ({
  isOpen,
  onClose,
  context,
  onApplyAddressPatch,
  onApplyReattemptSchedule,
  onAppendAuditLog,
  onApplyCancelOrder,
  onOpenRealtimeAlert,
  piiMasked = true
}) => {
  if (!isOpen) return null;

  const [mode, setMode] = useState<'ops' | 'customer'>('ops');
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    context.selectedOrder?.order_id || context.ndrQueue[0]?.order_id || 'ORD000007'
  );

  const selectedOrder = context.ndrQueue.find((n) => n.order_id === selectedOrderId) || context.ndrQueue[0];

  // Conversation history maintained per mode
  const [opsMessages, setOpsMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-ops-init',
      sender: 'agent',
      mode: 'ops',
      text: `Hey Mamata! I'm monitoring live dispatch telemetry across our 6 pilot hubs (1,500 sample orders). Overall FADR is holding at **88.9%**, but we have **${context.ndrQueue.length} exceptions** in the queue.\n\nI noticed an anomaly in **500003 Begumpet** (FADR dropped -13.9% vs baseline), and vehicles **VEH0003** & **VEH0004** are currently under non-overridable telematics safety hold. What would you like to review or optimize?`,
      timestamp: 'Just now'
    }
  ]);

  const [customerMessages, setCustomerMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(AiAgentService.getApiKey());
  const [hasKey, setHasKey] = useState(AiAgentService.hasApiKey());
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize or re-tailor customer conversation when selected order changes
  useEffect(() => {
    if (selectedOrder) {
      const friendlyReason = formatExceptionReasonHuman(
        selectedOrder.ndr_reason_code,
        selectedOrder.ndr_reason_category
      );
      const initialGreeting: ChatMessage = {
        id: `msg-cust-init-${selectedOrder.order_id}`,
        sender: 'agent',
        mode: 'customer',
        text: `Hi! I'm reaching out from the delivery team regarding your order ${selectedOrder.order_id} with ${selectedOrder.carrier_code} in ${selectedOrder.locality}.\n\nOur delivery associate couldn't complete the drop earlier today due to ${friendlyReason}. We want to ensure your package reaches you safely—could you let me know if tomorrow morning (10 AM–1 PM) or evening (5 PM–8 PM) works best for you?`,
        timestamp: 'Just now'
      };
      setCustomerMessages([initialGreeting]);
    }
  }, [selectedOrderId]);

  const activeMessages = mode === 'ops' ? opsMessages : customerMessages;

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages, isTyping]);

  const renderFormattedText = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
        return (
          <strong key={idx} className="font-extrabold text-inherit">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isTyping) return;

    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      sender: 'user',
      mode,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    if (mode === 'ops') {
      setOpsMessages((prev) => [...prev, userMsg]);
    } else {
      setCustomerMessages((prev) => [...prev, userMsg]);
    }

    setInputText('');
    setIsTyping(true);

    try {
      // Dispatch to AI Agent Service (Gemini 2.5 Flash API or Smart Local Fallback)
      const currentContext = { ...context, selectedOrder };
      const reply = await AiAgentService.sendMessage(
        text,
        activeMessages,
        mode,
        currentContext
      );

      const agentMsg: ChatMessage = {
        id: `msg-agent-${Date.now()}`,
        sender: 'agent',
        mode,
        text: reply.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actions: reply.actions
      };

      // Execute tool actions in live React state
      if (reply.actions && reply.actions.length > 0) {
        reply.actions.forEach((act) => {
          if (act.type === 'extractAndPatchAddress') {
            onApplyAddressPatch(act.orderId || selectedOrder.order_id, act.details);
          } else if (act.type === 'scheduleReattempt') {
            onApplyReattemptSchedule(act.orderId || selectedOrder.order_id, act.details);
          } else if (act.type === 'checkConsentAndSafety') {
            onAppendAuditLog('SAFETY_HOLD_TOGGLED', act.orderId || 'FLEET', act.details);
          } else if (act.type === 'logAuditTrail') {
            onAppendAuditLog('WHATSAPP_SENT', act.orderId || selectedOrder.order_id, act.details);
          } else if (act.type === 'cancelOrder') {
            onApplyCancelOrder?.(act.orderId || selectedOrder.order_id, act.details);
          }
        });
      }

      if (mode === 'ops') {
        setOpsMessages((prev) => [...prev, agentMsg]);
      } else {
        setCustomerMessages((prev) => [...prev, agentMsg]);
      }
    } catch (e) {
      console.error('Agent generation failed', e);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleResetChat = () => {
    if (mode === 'ops') {
      setOpsMessages([
        {
          id: `msg-ops-reset-${Date.now()}`,
          sender: 'agent',
          mode: 'ops',
          text: `Telemetry reset. Ready to analyze hub KPIs, inspect PIN anomalies, or audit vehicle holds. What's on your mind?`,
          timestamp: 'Just now'
        }
      ]);
    } else {
      setCustomerMessages([
        {
          id: `msg-cust-reset-${Date.now()}`,
          sender: 'agent',
          mode: 'customer',
          text: `Hi! Checking in on your order ${selectedOrder.order_id} in ${selectedOrder.locality}. Would you like us to schedule a delivery reattempt tomorrow?`,
          timestamp: 'Just now'
        }
      ]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-[#F5F5F4] h-full shadow-2xl flex flex-col border-l border-zinc-200 transform transition-transform ease-out duration-300">
        {/* Drawer Header */}
        <div className="bg-[#18181B] text-white p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold tracking-tight text-white">VayuPulse AI</h2>
                <button
                  type="button"
                  onClick={() => setShowApiKeyModal(!showApiKeyModal)}
                  className={`text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 cursor-pointer transition-all ${
                    hasKey
                      ? 'bg-amber-400 text-[#18181B] hover:bg-amber-300'
                      : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700 border border-zinc-700'
                  }`}
                  title="Configure Gemini API Key"
                >
                  <Cpu className="w-3 h-3" />
                  {hasKey ? 'Gemini 2.5 Flash' : 'Smart NLP Engine'}
                </button>
              </div>
              <p className="text-[11px] text-zinc-400">
                Grounded in live pilotData.js telemetry & HITL state
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowApiKeyModal(!showApiKeyModal)}
              title="Configure Gemini API Key"
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                showApiKeyModal || hasKey
                  ? 'bg-amber-400 text-zinc-950 font-bold'
                  : 'bg-white/10 hover:bg-white/20 text-zinc-300 hover:text-white'
              }`}
            >
              <Key className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleResetChat}
              title="Reset conversation"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* API Key Configuration Banner */}
        {showApiKeyModal && (
          <div className="bg-[#242428] text-white p-4 border-b border-zinc-700 animate-in slide-in-from-top-2 duration-150 shrink-0">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                <Key className="w-3.5 h-3.5" />
                <span>Configure Google Gemini API Key</span>
              </div>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-zinc-400 hover:text-amber-300 flex items-center gap-1 transition-colors underline decoration-zinc-600"
              >
                <span>Get API Key</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <p className="text-[11px] text-zinc-300 mb-3 leading-relaxed">
              Enter your Gemini API key to enable live LLM reasoning (Gemini 2.5 Flash). You can also set <code>VITE_GEMINI_API_KEY</code> in <code>.env.local</code>.
            </p>
            <div className="flex items-center gap-2">
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="Paste AIzaSy... key here"
                className="flex-1 bg-[#18181B] border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-zinc-500 font-mono focus:border-amber-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  AiAgentService.setApiKey(apiKeyInput);
                  setHasKey(AiAgentService.hasApiKey());
                  setShowApiKeyModal(false);
                }}
                className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold rounded-lg text-xs cursor-pointer transition-colors shadow-xs"
              >
                Save
              </button>
              {hasKey && (
                <button
                  type="button"
                  onClick={() => {
                    AiAgentService.setApiKey('');
                    setApiKeyInput('');
                    setHasKey(false);
                  }}
                  className="px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-rose-400 font-medium rounded-lg text-xs cursor-pointer transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        )}

        {/* Dual-Mode Switcher Pill Bar */}
        <div className="bg-white px-5 py-3 border-b border-zinc-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center bg-[#EFEFED] p-1 rounded-full border border-zinc-200 w-full sm:w-auto">
            <button
              onClick={() => setMode('ops')}
              className={`flex-1 sm:flex-initial px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${mode === 'ops'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
                }`}
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Ops Co-Pilot Mode</span>
            </button>

            <button
              onClick={() => setMode('customer')}
              className={`flex-1 sm:flex-initial px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${mode === 'customer'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
                }`}
            >
              <MessageSquare className="w-3.5 h-3.5 text-amber-300" />
              <span>Customer Coordinator</span>
            </button>
          </div>

          {/* Mode Badge Indicator */}
          <span className="hidden sm:inline-block text-[11px] font-semibold text-zinc-500 font-mono">
            {mode === 'ops' ? 'Dispatcher Persona' : 'WhatsApp Sim'}
          </span>
        </div>

        {/* Customer Mode Order Selector Sub-Bar */}
        {mode === 'customer' && (
          <div className="bg-zinc-50 px-5 py-2.5 border-b border-zinc-200 flex items-center justify-between gap-2 text-xs shrink-0">
            <span className="font-semibold text-zinc-600 flex items-center gap-1">
              <span>Target Order:</span>
            </span>

            <div className="flex items-center gap-2">
              <select
                value={selectedOrderId}
                onChange={(e) => setSelectedOrderId(e.target.value)}
                className="bg-white border border-zinc-300 font-mono font-bold text-xs py-1 px-3 rounded-full text-zinc-900 outline-none focus:border-blue-600 cursor-pointer"
              >
                {context.ndrQueue.slice(0, 15).map((n) => (
                  <option key={n.ndr_case_id} value={n.order_id}>
                    {n.order_id} • {n.locality} ({n.ndr_reason_code})
                  </option>
                ))}
              </select>

              {onOpenRealtimeAlert && selectedOrder && (
                <button
                  type="button"
                  onClick={() => onOpenRealtimeAlert(selectedOrder)}
                  title="Send live WhatsApp or Email alert to any customer phone/email"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
                >
                  <Send className="w-3 h-3" />
                  <span>Send Live Alert</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Chat Messages Stream */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {activeMessages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1.5`}
              >
                <div className="flex items-center gap-1.5 text-[10px] text-zinc-400 font-mono px-1">
                  <span>
                    {isUser
                      ? mode === 'customer'
                        ? `Customer (${selectedOrder.order_id})`
                        : 'Dispatcher (You)'
                      : mode === 'ops'
                        ? 'Ops Co-Pilot'
                        : 'Delivery Coordinator'}
                  </span>
                  <span>•</span>
                  <span>{msg.timestamp}</span>
                </div>

                <div
                  className={`max-w-[88%] rounded-2xl p-4 text-xs leading-relaxed shadow-sm ${isUser
                      ? (mode === 'ops' ? 'bg-slate-900 text-white rounded-br-xs' : 'bg-blue-600 text-white rounded-br-xs')
                      : 'bg-white text-zinc-800 border border-zinc-200/80 rounded-bl-xs'
                    }`}
                >
                  <div className="whitespace-pre-line font-medium">{renderFormattedText(msg.text)}</div>

                  {/* Inline Agent Action Pills */}
                  {msg.actions && msg.actions.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-zinc-100 space-y-2">
                      <div className="text-[10px] font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1">
                        <Zap className="w-3 h-3 text-amber-500 fill-amber-500" />
                        <span>Real-Time State Mutations:</span>
                      </div>

                      {msg.actions.map((act, i) => (
                        <div
                          key={i}
                          className="bg-[#FFF6ED] border border-[#F59E42]/60 rounded-xl p-2.5 text-[11px] text-[#8C4A00] flex items-start gap-2 shadow-2xs"
                        >
                          <div className="w-5 h-5 rounded-full bg-[#F59E42] text-white flex items-center justify-center shrink-0 mt-0.5">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <div className="font-extrabold text-zinc-950">{act.label}</div>
                            <div className="text-zinc-700 text-[10px] mt-0.5">{act.details}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-center gap-2 text-zinc-400 text-xs bg-white border border-zinc-200 rounded-full px-4 py-2 w-max animate-pulse">
              <Bot className="w-3.5 h-3.5 text-plum" />
              <span>Agent is reasoning and checking telemetry...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-5 py-2 bg-white border-t border-zinc-200 flex items-center gap-1.5 overflow-x-auto scrollbar-none shrink-0">
          {mode === 'ops' ? (
            <>
              <button
                type="button"
                onClick={() => handleSendMessage('Why did Begumpet 500003 FADR drop so sharply?')}
                className="whitespace-nowrap px-3 py-1 bg-zinc-100 hover:bg-zinc-200/80 rounded-full text-[11px] font-semibold text-zinc-700 cursor-pointer transition-colors"
              >
                Why Begumpet FADR dropped?
              </button>
              <button
                type="button"
                onClick={() => handleSendMessage('Which vehicles have overdue safety holds?')}
                className="whitespace-nowrap px-3 py-1 bg-zinc-100 hover:bg-zinc-200/80 rounded-full text-[11px] font-semibold text-zinc-700 cursor-pointer transition-colors"
              >
                Audit Safety Holds
              </button>
              <button
                type="button"
                onClick={() => handleSendMessage('Check DPDP Act consent alerts and opt-outs')}
                className="whitespace-nowrap px-3 py-1 bg-zinc-100 hover:bg-zinc-200/80 rounded-full text-[11px] font-semibold text-zinc-700 cursor-pointer transition-colors"
              >
                DPDP Consent Alerts
              </button>
              <button
                type="button"
                onClick={() => handleSendMessage('Compare best vs lowest performing hub')}
                className="whitespace-nowrap px-3 py-1 bg-zinc-100 hover:bg-zinc-200/80 rounded-full text-[11px] font-semibold text-zinc-700 cursor-pointer transition-colors"
              >
                Compare Hub SLAs
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleSendMessage('office mein hoon till 7, shaam ko 7 baje ke baad deliver kar do')}
                className="whitespace-nowrap px-3 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-full text-[11px] font-semibold text-amber-900 cursor-pointer transition-colors"
              >
                "office mein hoon till 7, shaam ko aao"
              </button>
              <button
                type="button"
                onClick={() => handleSendMessage('security guard ko de do gate 2 par, opposite metro pillar 14')}
                className="whitespace-nowrap px-3 py-1 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-full text-[11px] font-semibold text-purple-900 cursor-pointer transition-colors"
              >
                "security ko de do, gate 2 opposite metro"
              </button>
              <button
                type="button"
                onClick={() => handleSendMessage('kal subah 10 baje bhej do please')}
                className="whitespace-nowrap px-3 py-1 bg-zinc-100 hover:bg-zinc-200 rounded-full text-[11px] font-semibold text-zinc-700 cursor-pointer transition-colors"
              >
                "kal subah 10 baje bhej do"
              </button>
            </>
          )}
        </div>

        {/* Message Input Box */}
        <div className="p-4 bg-white border-t border-zinc-200 flex items-center gap-2 shrink-0">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              mode === 'ops'
                ? 'Ask Ops Co-Pilot about FADR anomalies, fleet holds, or dispatch reassignments...'
                : 'Reply as customer (e.g. "office mein hoon till 7", "gate 2 landmark ratnadeep")...'
            }
            className="flex-1 bg-zinc-50 border border-zinc-200 rounded-full px-4 py-2.5 text-xs text-zinc-900 outline-none focus:border-plum focus:bg-white transition-all font-medium"
          />

          <button
            type="button"
            onClick={() => handleSendMessage()}
            disabled={!inputText.trim() || isTyping}
            className="w-9 h-9 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center transition-all disabled:opacity-40 cursor-pointer shadow-xs shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

