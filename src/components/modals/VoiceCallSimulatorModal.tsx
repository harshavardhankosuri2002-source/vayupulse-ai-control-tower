import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Phone,
  PhoneOff,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  User,
  ShieldCheck,
  Send,
  Radio,
  Clock,
  RotateCcw,
  Star,
  Edit2,
  PhoneCall,
  Check,
  MessageSquare
} from 'lucide-react';
import { NdrQueueItem } from '../../types/dispatch';

interface VoiceCallSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: NdrQueueItem | null;
  onConfirmVoiceReschedule: (
    orderId: string,
    slot: string,
    handoverMode: string,
    landmarkNote: string,
    transcript: string,
    feedbackRating?: number,
    feedbackNotes?: string,
    receiverPhone?: string
  ) => void;
}

interface CallTurn {
  sender: 'ai' | 'customer';
  text: string;
  timestamp: string;
}

export const VoiceCallSimulatorModal: React.FC<VoiceCallSimulatorModalProps> = ({
  isOpen,
  onClose,
  order,
  onConfirmVoiceReschedule
}) => {
  if (!isOpen || !order) return null;

  // Receiver Mobile Number (Editable by user to test with any phone number)
  const initialPhone = order.customer_masked_phone
    ? order.customer_masked_phone.replace('****', '9845')
    : '+91 98984 50434';
  const [receiverPhone, setReceiverPhone] = useState<string>(initialPhone);
  const [isEditingPhone, setIsEditingPhone] = useState<boolean>(false);
  const [phoneInputDraft, setPhoneInputDraft] = useState<string>(initialPhone);

  // Call States: 'idle' | 'ringing' | 'connected' | 'ended'
  const [callState, setCallState] = useState<'idle' | 'ringing' | 'connected' | 'ended'>('ringing');
  const [callSeconds, setCallSeconds] = useState(0);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Transcript & Dialogue Flow
  const [turns, setTurns] = useState<CallTurn[]>([]);
  const [speechInput, setSpeechInput] = useState('');
  const [hasCollectedHandover, setHasCollectedHandover] = useState(false);
  const [hasCollectedFeedback, setHasCollectedFeedback] = useState(false);

  // Collected feedback data
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackNotes, setFeedbackNotes] = useState<string>('Smooth communication & quick resolution');
  const [confirmedSlot, setConfirmedSlot] = useState<string>('17:00–20:00 (Evening Express)');
  const [confirmedMode, setConfirmedMode] = useState<string>('Direct Handover');
  const [confirmedLandmark, setConfirmedLandmark] = useState<string>(order.landmark || '');

  const recognitionRef = useRef<any>(null);

  // Web Audio API Ring Tone Synthesizer
  const playPhoneTone = (type: 'ring' | 'connect' | 'end') => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (type === 'ring') {
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.setValueAtTime(480, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.8);
      } else if (type === 'connect') {
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else {
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      }
    } catch (e) {
      // AudioContext catch
    }
  };

  // Text-to-Speech Engine
  const speakText = (text: string, onEnd?: () => void) => {
    if (!soundEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (onEnd) onEnd();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05;
    utterance.pitch = 1.0;
    const voices = window.speechSynthesis.getVoices();
    const naturalVoice = voices.find((v) => v.lang === 'en-IN' || v.lang === 'en-US' || v.name.includes('Natural'));
    if (naturalVoice) utterance.voice = naturalVoice;

    setIsAiSpeaking(true);
    utterance.onend = () => {
      setIsAiSpeaking(false);
      if (onEnd) onEnd();
    };
    utterance.onerror = () => {
      setIsAiSpeaking(false);
      if (onEnd) onEnd();
    };

    window.speechSynthesis.speak(utterance);
  };

  // Speech Recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-IN';

        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          handleProcessCustomerReply(transcript);
        };

        recognition.onend = () => setIsListening(false);
        recognition.onerror = () => setIsListening(false);
        recognitionRef.current = recognition;
      }
    }
  }, []);

  // Initiate call to the specified receiver number
  const startCallToReceiver = (targetPhone?: string) => {
    const dialed = targetPhone || receiverPhone;
    setCallState('ringing');
    setCallSeconds(0);
    setTurns([]);
    setHasCollectedHandover(false);
    setHasCollectedFeedback(false);
    setIsEditingPhone(false);

    playPhoneTone('ring');

    setTimeout(() => {
      playPhoneTone('connect');
      setCallState('connected');

      const initialAiMessage =
        `Hello! This is VayuPulse Autonomous Agent calling on behalf of ${order.carrier_code} regarding your shipment ${order.order_id} in ${order.locality}. Our rider missed you earlier today. Would you like us to reattempt this evening between 5 PM and 8 PM, deliver tomorrow morning, or leave it with your society security guard?`;

      setTurns([
        {
          sender: 'ai',
          text: initialAiMessage,
          timestamp: '00:02'
        }
      ]);

      speakText(initialAiMessage);
    }, 2000);
  };

  // Auto-start initial call on mount
  useEffect(() => {
    startCallToReceiver(initialPhone);

    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [order.order_id]);

  // Call timer ticker
  useEffect(() => {
    let interval: any = null;
    if (callState === 'connected') {
      interval = setInterval(() => {
        setCallSeconds((s) => s + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [callState]);

  const handleStartListening = () => {
    if (recognitionRef.current && !isListening) {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        setIsListening(false);
      }
    }
  };

  // Process customer input for both stages: Handover choice & Feedback rating
  const handleProcessCustomerReply = (reply: string) => {
    if (!reply.trim()) return;

    const lower = reply.toLowerCase();
    const nowTime = `00:${callSeconds < 10 ? '0' + callSeconds : callSeconds}`;

    const newTurns: CallTurn[] = [...turns, { sender: 'customer', text: reply, timestamp: nowTime }];

    // STAGE 1: Collect Handover / Reschedule decision, then actively prompt for Feedback
    if (!hasCollectedHandover) {
      let slot = '17:00–20:00 (Evening Express)';
      let mode = 'Direct Handover';
      let landmark = order.landmark || '';

      if (lower.includes('security') || lower.includes('guard') || lower.includes('gate') || lower.includes('reception')) {
        mode = 'Leave with Building Security';
        landmark = 'Authorized drop with gate security guard (Confirmed via Voice Call)';
      } else if (lower.includes('tomorrow') || lower.includes('kal')) {
        slot = 'Tomorrow 10:00–13:00 (Morning Wave)';
        mode = 'Next-Day Morning Attempt';
      } else if (lower.includes('cancel') || lower.includes('return') || lower.includes('don\'t want') || lower.includes('wapas')) {
        mode = 'RTO Requested by Consignee';
      } else if (lower.includes('5') || lower.includes('8') || lower.includes('evening') || lower.includes('shaam')) {
        slot = '17:00–20:00 (Evening Express)';
      } else {
        landmark = reply.slice(0, 50);
      }

      setConfirmedSlot(slot);
      setConfirmedMode(mode);
      setConfirmedLandmark(landmark);
      setHasCollectedHandover(true);

      // AI specifically asks for receiver feedback
      const feedbackPromptAi =
        `Understood, I have locked that instruction! Before you go, could you please give us quick feedback on your delivery experience today? How would you rate the service from 1 to 5 stars, and do you have any comments for our delivery team?`;

      const turnsWithPrompt: CallTurn[] = [
        ...newTurns,
        {
          sender: 'ai',
          text: feedbackPromptAi,
          timestamp: `00:${callSeconds + 2}`
        }
      ];

      setTurns(turnsWithPrompt);
      setSpeechInput('');
      speakText(feedbackPromptAi);
      return;
    }

    // STAGE 2: Parse Receiver Feedback & Rating
    let rating = 5;
    if (lower.includes('1') || lower.includes('one') || lower.includes('worst') || lower.includes('poor') || lower.includes('bad')) {
      rating = 1;
    } else if (lower.includes('2') || lower.includes('two')) {
      rating = 2;
    } else if (lower.includes('3') || lower.includes('three') || lower.includes('average') || lower.includes('delay')) {
      rating = 3;
    } else if (lower.includes('4') || lower.includes('four') || lower.includes('good')) {
      rating = 4;
    } else {
      rating = 5;
    }

    setFeedbackRating(rating);
    setFeedbackNotes(reply);
    setHasCollectedFeedback(true);

    const feedbackAcknowledgeAi =
      `Thank you so much for your ${rating}-star rating! We have recorded your feedback: "${reply.slice(0, 45)}...". Our hub supervisor and quality assurance team have logged this into our dispatch system. Have a wonderful day!`;

    const finalTurns: CallTurn[] = [
      ...newTurns,
      {
        sender: 'ai',
        text: feedbackAcknowledgeAi,
        timestamp: `00:${callSeconds + 2}`
      }
    ];

    setTurns(finalTurns);
    setSpeechInput('');

    speakText(feedbackAcknowledgeAi, () => {
      // Complete call and commit feedback
      setTimeout(() => {
        setCallState('ended');
        playPhoneTone('end');
        const transcriptString = finalTurns.map((t) => `${t.sender.toUpperCase()}: ${t.text}`).join('\n');
        onConfirmVoiceReschedule(
          order.order_id,
          confirmedSlot,
          confirmedMode,
          confirmedLandmark,
          transcriptString,
          rating,
          reply,
          receiverPhone
        );
      }, 1500);
    });
  };

  // Direct 1-click rating selection
  const handleSelectRatingChip = (rating: number, note: string) => {
    handleProcessCustomerReply(`${rating} Stars - ${note}`);
  };

  const handleEndCall = () => {
    setCallState('ended');
    playPhoneTone('end');
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    const transcriptString = turns.map((t) => `${t.sender.toUpperCase()}: ${t.text}`).join('\n');
    onConfirmVoiceReschedule(
      order.order_id,
      confirmedSlot,
      confirmedMode,
      confirmedLandmark,
      transcriptString || 'Call completed by operator.',
      feedbackRating,
      feedbackNotes,
      receiverPhone
    );
  };

  const handleSavePhoneAndRedial = () => {
    const cleaned = phoneInputDraft.trim();
    if (!cleaned) return;
    setReceiverPhone(cleaned);
    setIsEditingPhone(false);
    startCallToReceiver(cleaned);
  };

  const formattedTimer = `00:${callSeconds < 10 ? '0' + callSeconds : callSeconds}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#0F172A] text-white rounded-3xl sm:rounded-[36px] shadow-2xl border border-slate-700/80 w-full max-w-xl overflow-hidden flex flex-col relative max-h-[92vh]">
        {/* Top Header: Voice Engine Badge & Audio Toggles */}
        <div className="px-6 pt-4 pb-3 flex items-center justify-between text-xs text-slate-400 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-bold text-slate-200">VayuPulse AI Voice Feedback Engine</span>
            <span className="text-[10px] bg-slate-800 text-emerald-400 px-1.5 py-0.5 rounded font-mono font-bold">
              VoLTE HD
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              title={soundEnabled ? 'Mute AI Voice' : 'Unmute AI Voice'}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-rose-400" />}
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Receiver Phone Number Configuration Strip (Editable) */}
        <div className="bg-slate-900/90 border-b border-slate-800 p-3 px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-1 min-w-[240px]">
              <PhoneCall className="w-4 h-4 text-blue-400 shrink-0" />
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Receiver Mobile:
              </span>

              {isEditingPhone ? (
                <div className="flex items-center gap-1.5 flex-1">
                  <input
                    type="text"
                    value={phoneInputDraft}
                    onChange={(e) => setPhoneInputDraft(e.target.value)}
                    placeholder="Enter receiver phone (e.g. +91 98984 50434)"
                    className="bg-slate-950 border border-blue-500 rounded-lg px-2.5 py-1 text-xs text-white font-mono font-bold outline-none flex-1"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={handleSavePhoneAndRedial}
                    className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Dial</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPhoneInputDraft(receiverPhone);
                      setIsEditingPhone(false);
                    }}
                    className="text-slate-400 hover:text-white text-xs px-1.5 py-1"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-sm text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/80">
                    {receiverPhone}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPhoneInputDraft(receiverPhone);
                      setIsEditingPhone(true);
                    }}
                    title="Change Receiver Mobile Number"
                    className="flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 hover:underline cursor-pointer font-medium"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>Change Number</span>
                  </button>
                </div>
              )}
            </div>

            {/* Quick Test Number presets */}
            <div className="hidden sm:flex items-center gap-1.5 text-[10px]">
              <span className="text-slate-500">Presets:</span>
              <button
                type="button"
                onClick={() => {
                  setReceiverPhone('+91 98984 50434');
                  startCallToReceiver('+91 98984 50434');
                }}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-0.5 rounded cursor-pointer transition-colors font-mono"
              >
                +91 98984 50434
              </button>
              <button
                type="button"
                onClick={() => {
                  setReceiverPhone('+91 98765 00123');
                  startCallToReceiver('+91 98765 00123');
                }}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-0.5 rounded cursor-pointer transition-colors font-mono"
              >
                +91 98765 00123
              </button>
            </div>
          </div>
        </div>

        {/* Active Call Card & Audio Visualizer */}
        <div className="p-4 sm:p-5 text-center space-y-2 bg-gradient-to-b from-slate-900 to-[#0F172A]">
          <div className="mx-auto w-14 h-14 rounded-full bg-blue-600/20 border-2 border-blue-500/40 flex items-center justify-center text-blue-400 shadow-xl relative">
            <User className="w-7 h-7" />
            {isAiSpeaking && (
              <span className="absolute -inset-1 rounded-full border-2 border-emerald-400 animate-ping opacity-75" />
            )}
          </div>

          <div>
            <h3 className="text-base font-black tracking-tight text-white flex items-center justify-center gap-2">
              <span>{receiverPhone}</span>
              <span className="text-xs font-normal text-slate-400">({order.order_id})</span>
            </h3>
            <p className="text-xs text-slate-400">
              Consignee in {order.locality}, {order.city} • Carrier: <strong className="text-slate-200">{order.carrier_code}</strong>
            </p>
          </div>

          {/* Call Status Pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-xs font-mono">
            {callState === 'ringing' ? (
              <span className="text-amber-400 animate-pulse font-bold flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5" />
                Calling Receiver ({receiverPhone})...
              </span>
            ) : callState === 'connected' ? (
              <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                Call Connected ({formattedTimer})
              </span>
            ) : (
              <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Feedback Recorded & Call Completed
              </span>
            )}
          </div>

          {/* Animated Audio Equalizer Waveform */}
          <div className="h-7 flex items-center justify-center gap-1 pt-1">
            {[35, 70, 85, 45, 95, 55, 80, 40, 90, 60, 30].map((h, i) => (
              <div
                key={i}
                className="w-1 bg-gradient-to-t from-blue-500 to-emerald-400 rounded-full transition-all duration-150"
                style={{
                  height: isAiSpeaking || isListening ? `${h}%` : '20%',
                  opacity: isAiSpeaking || isListening ? 1 : 0.4
                }}
              />
            ))}
          </div>
        </div>

        {/* Live Conversation Transcript Feed */}
        <div className="flex-1 max-h-48 overflow-y-auto p-4 space-y-2.5 bg-slate-950/70 border-t border-slate-800 text-xs">
          {turns.map((t, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${t.sender === 'ai' ? 'items-start' : 'items-end'}`}
            >
              <span className="text-[10px] text-slate-500 mb-0.5 font-mono">
                {t.sender === 'ai' ? 'VayuPulse AI Voice' : `Receiver (${receiverPhone})`} • {t.timestamp}
              </span>
              <div
                className={`p-3 rounded-2xl max-w-[88%] text-xs leading-relaxed ${
                  t.sender === 'ai'
                    ? 'bg-slate-800 text-slate-200 border border-slate-700'
                    : 'bg-blue-600 text-white font-medium shadow-md'
                }`}
              >
                {t.text}
              </div>
            </div>
          ))}
        </div>

        {/* Stage 1: Handover Choice Quick Chips */}
        {callState === 'connected' && !hasCollectedHandover && (
          <div className="p-3 bg-slate-900 border-t border-slate-800">
            <div className="text-[10px] uppercase font-bold text-slate-400 mb-1.5 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Step 1: Choose Delivery / Handover Option:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => handleProcessCustomerReply('Office mein hoon, gate security guard ko de do please')}
                className="text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded-full border border-slate-700 transition-colors cursor-pointer"
              >
                "Gate security ko de do"
              </button>
              <button
                type="button"
                onClick={() => handleProcessCustomerReply('Deliver this evening between 5 PM and 8 PM')}
                className="text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded-full border border-slate-700 transition-colors cursor-pointer"
              >
                "Today 5 to 8 PM"
              </button>
              <button
                type="button"
                onClick={() => handleProcessCustomerReply('Please reattempt tomorrow morning, not home today')}
                className="text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded-full border border-slate-700 transition-colors cursor-pointer"
              >
                "Deliver tomorrow morning"
              </button>
              <button
                type="button"
                onClick={() => handleProcessCustomerReply('Cancel order, I do not want it')}
                className="text-[11px] bg-rose-950/60 hover:bg-rose-900 text-rose-300 px-2.5 py-1 rounded-full border border-rose-800 transition-colors cursor-pointer"
              >
                "Cancel order"
              </button>
            </div>
          </div>
        )}

        {/* Stage 2: Take Feedback Rating & Feedback Chips */}
        {callState === 'connected' && hasCollectedHandover && (
          <div className="p-3 bg-emerald-950/40 border-t border-emerald-900/60 animate-in fade-in duration-200">
            <div className="text-[11px] font-bold text-emerald-300 mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>Step 2: Collect Receiver Rating & Feedback:</span>
              </div>
              <span className="text-[10px] text-emerald-400/80 font-mono">1-Click Feedback</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={() => handleSelectRatingChip(5, 'Excellent service, rider was very polite')}
                className="text-[11px] font-semibold bg-emerald-900/60 hover:bg-emerald-800 text-emerald-100 p-2 rounded-xl border border-emerald-700/60 transition-all text-left cursor-pointer flex flex-col gap-0.5"
              >
                <span className="text-amber-300 font-bold">⭐⭐⭐⭐⭐ 5 Stars</span>
                <span className="text-[10px] text-emerald-300">"Excellent service"</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectRatingChip(4, 'Good delivery experience, satisfied')}
                className="text-[11px] font-semibold bg-blue-900/60 hover:bg-blue-800 text-blue-100 p-2 rounded-xl border border-blue-700/60 transition-all text-left cursor-pointer flex flex-col gap-0.5"
              >
                <span className="text-amber-300 font-bold">⭐⭐⭐⭐ 4 Stars</span>
                <span className="text-[10px] text-blue-300">"Good experience"</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectRatingChip(3, 'Delivery was delayed, please improve ETA')}
                className="text-[11px] font-semibold bg-amber-950/60 hover:bg-amber-900 text-amber-100 p-2 rounded-xl border border-amber-700/60 transition-all text-left cursor-pointer flex flex-col gap-0.5"
              >
                <span className="text-amber-300 font-bold">⭐⭐⭐ 3 Stars</span>
                <span className="text-[10px] text-amber-300">"Delivery delayed"</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectRatingChip(1, 'Rider did not call before reaching')}
                className="text-[11px] font-semibold bg-rose-950/60 hover:bg-rose-900 text-rose-100 p-2 rounded-xl border border-rose-700/60 transition-all text-left cursor-pointer flex flex-col gap-0.5"
              >
                <span className="text-rose-400 font-bold">⭐ 1 Star</span>
                <span className="text-[10px] text-rose-300">"Rider didn't call"</span>
              </button>
            </div>
          </div>
        )}

        {/* Post-Call Summary Card (When Call Ends) */}
        {callState === 'ended' && (
          <div className="p-4 bg-slate-900 border-t border-slate-800 space-y-3 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Call Finished & Feedback Stored Successfully</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">Duration: {formattedTimer}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-slate-950 p-3 rounded-2xl border border-slate-800">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Receiver Number Called:</span>
                <strong className="text-white font-mono">{receiverPhone}</strong>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Consignee Rating:</span>
                <strong className="text-amber-400 font-bold">
                  {'⭐'.repeat(feedbackRating)} ({feedbackRating}/5 Stars)
                </strong>
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Feedback Note:</span>
                <span className="text-slate-200 font-medium">"{feedbackNotes}"</span>
              </div>
              <div className="sm:col-span-2 pt-1 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Resolution: <strong className="text-slate-200">{confirmedSlot}</strong> ({confirmedMode})</span>
                <span className="text-emerald-400 font-bold">Audit Trail Committed ✓</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setIsEditingPhone(true);
                  setCallState('idle');
                }}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold cursor-pointer transition-colors"
              >
                Call Another Number
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-md"
              >
                Done & Apply to Dashboard
              </button>
            </div>
          </div>
        )}

        {/* Cellular Action Bar */}
        {callState !== 'ended' && (
          <div className="p-3 sm:p-4 bg-slate-950 flex items-center justify-between gap-3 border-t border-slate-800">
            {/* Custom Typed Speech Input */}
            <div className="flex-1 flex items-center bg-slate-900 border border-slate-700 rounded-full px-3 py-1.5">
              <input
                type="text"
                value={speechInput}
                onChange={(e) => setSpeechInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleProcessCustomerReply(speechInput);
                }}
                placeholder={
                  !hasCollectedHandover
                    ? "Type handover response (e.g. security guard, tomorrow)..."
                    : "Type feedback rating or comment (e.g. 5 stars, great service)..."
                }
                className="w-full bg-transparent text-xs text-white outline-none placeholder-slate-500"
              />
              {speechInput.trim() && (
                <button
                  onClick={() => handleProcessCustomerReply(speechInput)}
                  className="text-blue-400 hover:text-white p-1 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Microphone Recognition Button */}
            <button
              type="button"
              onClick={handleStartListening}
              title={isListening ? 'Listening to microphone...' : 'Speak into Microphone'}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                isListening
                  ? 'bg-rose-600 text-white animate-pulse'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
              }`}
            >
              <Mic className="w-4 h-4" />
            </button>

            {/* Hang Up Button */}
            <button
              type="button"
              onClick={handleEndCall}
              title="End Call and Commit Feedback"
              className="w-10 h-10 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center transition-colors cursor-pointer shadow-lg shadow-rose-600/30"
            >
              <PhoneOff className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
