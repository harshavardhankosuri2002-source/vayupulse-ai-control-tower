import {
  NdrQueueItem,
  AddressWorkbenchItem,
  FleetReadinessItem,
  GovernanceLogItem,
  HubKpi,
  PinCohort
} from '../types/dispatch';

export interface AgentAction {
  type: 'extractAndPatchAddress' | 'scheduleReattempt' | 'checkConsentAndSafety' | 'logAuditTrail' | 'cancelOrder';
  label: string;
  orderId?: string;
  details: string;
  metadata?: Record<string, any>;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent' | 'system';
  mode: 'ops' | 'customer';
  text: string;
  timestamp: string;
  actions?: AgentAction[];
}

export interface AgentContextState {
  hubKpis: HubKpi[];
  ndrQueue: NdrQueueItem[];
  addressWorkbench: AddressWorkbenchItem[];
  fleet: FleetReadinessItem[];
  governanceLogs: GovernanceLogItem[];
  pinCohorts: PinCohort[];
  selectedHubId: string;
  selectedOrder?: NdrQueueItem;
}

/**
 * Translates raw exception codes into friendly human language for customers.
 * Never leaks raw strings like CARRIER_EXECUTION_ISSUE or CUST-01.
 */
export const formatExceptionReasonHuman = (code: string, category?: string): string => {
  switch (code) {
    case 'CARR-01':
      return 'a hub sorting delay on our end';
    case 'CUST-01':
      return "our rider couldn't reach you on call";
    case 'CUST-02':
      return "you weren't available when our rider arrived";
    case 'ADDR-01':
    case 'ADDR-02':
    case 'ADDR-03':
      return "our rider had trouble finding the exact entrance";
    case 'ACCESS-01':
      return "gate security entry wasn't cleared";
    case 'ROUTE-01':
      return "a route detour during delivery";
    case 'DATA-01':
      return "a slight dispatch sync delay";
    case 'PAY-01':
      return "a payment verification issue at the doorstep";
    case 'VEH-01':
      return "a vehicle maintenance delay";
    default:
      if (category) {
        return category.toLowerCase().replace(/_/g, ' ');
      }
      return 'a delivery attempt delay';
  }
};

export class AiAgentService {
  private static customApiKey: string = '';

  public static getApiKey(): string {
    if (this.customApiKey) return this.customApiKey;
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('VITE_GEMINI_API_KEY') || localStorage.getItem('GEMINI_API_KEY');
      if (stored) return stored;
    }
    return (import.meta as any).env?.VITE_GEMINI_API_KEY || '';
  }

  public static setApiKey(key: string): void {
    this.customApiKey = key.trim();
    if (typeof window !== 'undefined') {
      if (key.trim()) {
        localStorage.setItem('VITE_GEMINI_API_KEY', key.trim());
      } else {
        localStorage.removeItem('VITE_GEMINI_API_KEY');
        localStorage.removeItem('GEMINI_API_KEY');
      }
    }
  }

  public static hasApiKey(): boolean {
    const key = this.getApiKey();
    return Boolean(key && key.length > 5);
  }

  /**
   * Main chat completion dispatcher: calls Gemini 2.5 Flash if API key is present,
   * otherwise uses the intelligent local state-machine engine.
   */
  public static async sendMessage(
    userInput: string,
    history: ChatMessage[],
    mode: 'ops' | 'customer',
    context: AgentContextState
  ): Promise<{ text: string; actions: AgentAction[]; isError?: boolean }> {
    if (this.hasApiKey()) {
      try {
        return await this.callGeminiApi(userInput, history, mode, context);
      } catch (err: any) {
        console.warn('Gemini API call failed:', err);
        const fallback = this.localIntelligentFallback(userInput, history, mode, context);
        return {
          text: `⚠️ [Gemini 2.5 Flash API Notice: ${err?.message || 'Invalid Key / Network Timeout'} - Offline engine handled request]:\n\n${fallback.text}`,
          actions: fallback.actions,
          isError: true
        };
      }
    }
    return this.localIntelligentFallback(userInput, history, mode, context);
  }

  /**
   * Calls Google Gemini 2.5 Flash API with multi-turn history and system instructions.
   */
  private static async callGeminiApi(
    userInput: string,
    history: ChatMessage[],
    mode: 'ops' | 'customer',
    context: AgentContextState
  ): Promise<{ text: string; actions: AgentAction[] }> {
    const key = this.getApiKey();
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`;

    const selectedOrder = context.selectedOrder || context.ndrQueue[0];
    const friendlyReason = formatExceptionReasonHuman(
      selectedOrder?.ndr_reason_code || 'CUST-01',
      selectedOrder?.ndr_reason_category
    );

    const systemPrompt = mode === 'ops'
      ? `You are an elite, sharp, collaborative Last-Mile Operations Co-Pilot for the VayuPulse AI Control Tower.
You speak like an insightful logistics colleague—concise, proactive, analytical, and grounded strictly in the live operational data. Never sound robotic or repetitive.
LIVE DATA SUMMARY:
- Hubs: ${JSON.stringify(context.hubKpis.map(h => ({ id: h.hub_id, city: h.city, fadr: h.fadr_pct, ndr: h.ndr_count, cost: h.cost_per_delivery_inr })))}
- Pin Cohorts: ${JSON.stringify(context.pinCohorts.slice(0, 8).map(c => ({ pin: c.pin_code, loc: c.locality, fadr: c.fadr_pct, delta: c.delta_vs_baseline_pct, cost: c.cost_per_delivery_inr })))}
- Vehicles with Safety Hold: ${JSON.stringify(context.fleet.filter(v => v.safety_hold).map(v => ({ id: v.vehicle_id, city: v.city, reason: v.hold_reason, due_km: v.maintenance_due_in_km })))}
- Open NDR Cases Count: ${context.ndrQueue.length}
If an action is requested, append:
[ACTIONS_JSON]
[{"type": "scheduleReattempt"|"extractAndPatchAddress"|"checkConsentAndSafety"|"cancelOrder", "orderId": "ORD...", "details": "...", "label": "..."}]
[/ACTIONS_JSON]`
      : `You are a warm, empathetic, human-sounding last-mile delivery coordinator on WhatsApp for order ${selectedOrder?.order_id} in ${selectedOrder?.locality}, ${selectedOrder?.city}.
Delivery delay context: "${friendlyReason}".
CRITICAL CONVERSATIONAL RULES:
1. Speak in 1 to 3 short, polite, natural sentences max. Exactly how a friendly delivery agent chats on WhatsApp.
2. NEVER mention raw codes like CUST-01, ADDR-02, CARR-01, CARRIER_EXECUTION_ISSUE, or RTO-01.
3. NEVER repeat the previous question or greeting if the customer answers negatively ("no", "not free", "busy", "neither"). Instead, offer helpful alternatives (holding for another day, leaving with security/neighbor, or canceling).
4. If the customer wants to cancel, confirm politely that a return request has been initiated.
5. Understand colloquial Indian phrases and Hinglish naturally ("office mein hoon", "shaam ko aao", "security ko de do", "gate 2", "kal subah").
6. If an action occurred, emit:
[ACTIONS_JSON]
[{"type": "extractAndPatchAddress"|"scheduleReattempt"|"cancelOrder", "orderId": "${selectedOrder?.order_id}", "details": "...", "label": "..."}]
[/ACTIONS_JSON]`;

    // Filter valid chat turns
    const contents: any[] = [];
    const recentHistory = history.filter(m => m.sender === 'user' || m.sender === 'agent').slice(-6);

    for (const msg of recentHistory) {
      contents.push({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      });
    }

    contents.push({
      role: 'user',
      parts: [{ text: userInput }]
    });

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }]
        },
        contents,
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: 500
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API HTTP Error: ${response.status}`);
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

    let actions: AgentAction[] = [];
    let cleanText = rawText;
    const match = rawText.match(/\[ACTIONS_JSON\]([\s\S]*?)\[\/ACTIONS_JSON\]/);
    if (match) {
      try {
        actions = JSON.parse(match[1].trim());
        cleanText = rawText.replace(/\[ACTIONS_JSON\][\s\S]*?\[\/ACTIONS_JSON\]/, '').trim();
      } catch (e) {
        console.warn('Failed to parse actions JSON from Gemini response', e);
      }
    }

    return { text: cleanText, actions };
  }

  /**
   * Intelligent local state-machine engine.
   * Tracks conversational turn history, understands messy Hinglish and negative/ambiguous replies,
   * extracts landmarks and delivery windows, and NEVER repeats the opening prompt.
   */
  public static localIntelligentFallback(
    userInput: string,
    history: ChatMessage[],
    mode: 'ops' | 'customer',
    context: AgentContextState
  ): { text: string; actions: AgentAction[] } {
    const rawInput = userInput.trim();
    const input = rawInput.toLowerCase();
    const actions: AgentAction[] = [];

    // Analyze conversation history
    const userTurnCount = history.filter((m) => m.sender === 'user').length + 1;
    const lastAgentMessage = [...history].reverse().find((m) => m.sender === 'agent');
    const lastAgentText = lastAgentMessage ? lastAgentMessage.text.toLowerCase() : '';

    // ==========================================
    // MODE 1: OPS CO-PILOT
    // ==========================================
    if (mode === 'ops') {
      // Begumpet / FADR drop
      if (input.includes('begumpet') || (input.includes('fadr') && (input.includes('drop') || input.includes('why') || input.includes('low')))) {
        const begumpet = context.pinCohorts.find((c) => c.pin_code === '500003' || c.locality.toLowerCase().includes('begumpet'));
        const fadr = begumpet ? begumpet.fadr_pct : 75.0;
        const delta = begumpet ? begumpet.delta_vs_baseline_pct : -13.9;
        const cost = begumpet ? begumpet.cost_per_delivery_inr : 45.5;

        return {
          text: `In 500003 Begumpet, First-Attempt Delivery dropped to ${fadr}% (${delta}% vs baseline), pushing delivery cost to ₹${cost.toFixed(2)}/pkg.\n\nTwo root causes:\n1. Customer Unreachable during midday business hours (34% of attempts).\n2. Commercial complexes lacking designated delivery gate access points.\n\nRecommendation: Shift Begumpet parcels from midday to the 17:00–20:00 evening window where availability reaches 84%. Would you like me to reschedule the open Begumpet cases?`,
          actions: []
        };
      }

      // Safety Holds
      if (input.includes('safety') || input.includes('vehicle') || input.includes('hold') || input.includes('overdue') || input.includes('fleet')) {
        const heldVehicles = context.fleet.filter((v) => v.safety_hold);
        const count = heldVehicles.length;

        actions.push({
          type: 'checkConsentAndSafety',
          label: 'Telematics Fleet Lock Enforced',
          details: `Blocked dispatch on ${count} vehicles: ${heldVehicles.map(v => `${v.vehicle_id} (${v.city}, ${v.maintenance_due_in_km}km)`).join(', ')}`
        });

        return {
          text: `I've audited all 30 fleet vehicles. Currently ${count} vehicles are locked under non-overridable Safety Hold:\n\n` +
            heldVehicles.map(v => `• ${v.vehicle_id} (${v.city} • ${v.vehicle_type} ${v.fuel_type}): ${v.hold_reason}. Overdue by ${Math.abs(v.maintenance_due_in_km)} km.`).join('\n') +
            `\n\nDispatch has been automatically disabled on these vehicles. Parcels have been re-assigned to reserve commercial assets.`,
          actions
        };
      }

      // DPDP / Consent
      if (input.includes('consent') || input.includes('dpdp') || input.includes('privacy') || input.includes('opt-out') || input.includes('alert')) {
        const consentAlerts = context.governanceLogs.filter(g => g.dpdp_compliance_flag === 'CONSENT_OVERRIDE_ALERT');
        const optOuts = context.governanceLogs.filter(g => g.consent_status === 'OPT_OUT');

        actions.push({
          type: 'checkConsentAndSafety',
          label: 'DPDP 2023 Statutory Verification',
          details: `Validated ${optOuts.length} opt-out records. Flagged ${consentAlerts.length} override alerts.`
        });

        return {
          text: `Under DPDP Act 2023 rules, automated WhatsApp and SMS notifications are blocked for customers who have opted out:\n\n` +
            `• ${optOuts.length} customers have active OPT_OUT preferences.\n` +
            `• ${consentAlerts.length} alert flagged (Interaction ${consentAlerts[0]?.interaction_id || 'INT0000004'} for Order ${consentAlerts[0]?.order_id || 'ORD000002'}).\n\n` +
            `Outbound notifications for these orders are rerouted to consented in-app notifications or driver calls with consent recording.`,
          actions
        };
      }

      // Hub comparison
      if (input.includes('hub') || input.includes('best') || input.includes('compare') || input.includes('delhi') || input.includes('bengaluru') || input.includes('hyderabad')) {
        const topHub = [...context.hubKpis].sort((a, b) => b.fadr_pct - a.fadr_pct)[0];
        const lowHub = [...context.hubKpis].sort((a, b) => a.fadr_pct - b.fadr_pct)[0];

        return {
          text: `Here is the current multi-hub benchmark across the 1,500 sample orders:\n\n` +
            `• Top Performer: ${topHub.hub_name} at ${topHub.fadr_pct}% FADR (${topHub.ndr_count} NDRs, ₹${topHub.cost_per_delivery_inr}/del).\n` +
            `• Lowest Rate: ${lowHub.hub_name} at ${lowHub.fadr_pct}% FADR (${lowHub.ndr_count} NDRs).\n` +
            `• National Average: 88.9% FADR against the 90.0% SLA target.\n\n` +
            `Gated entry restrictions in ${lowHub.city} are the primary cause of open exceptions. DIGIPIN normalization can recover an estimated +3.2% FADR.`,
          actions: []
        };
      }

      // Action execution
      if (input.includes('reschedule') || input.includes('approve') || input.includes('fix') || input.includes('execute') || input.includes('action')) {
        const openCase = context.ndrQueue.find(n => !n.case_status.startsWith('RESOLVED')) || context.ndrQueue[0];
        actions.push({
          type: 'scheduleReattempt',
          orderId: openCase.order_id,
          label: `Reattempt Scheduled: ${openCase.order_id}`,
          details: `Assigned ${openCase.order_id} to Wave 2 with route re-sequencing.`
        });
        actions.push({
          type: 'logAuditTrail',
          orderId: openCase.order_id,
          label: 'Audit Log Committed',
          details: `Operator confirmed batch wave reallocation for exception ${openCase.ndr_case_id}.`
        });

        return {
          text: `Executed. Re-allocated order ${openCase.order_id} (${openCase.locality}) to the next dispatch wave. The delivery slot is locked for 10:00–13:00 tomorrow and route sequence refreshed for carrier ${openCase.carrier_code}.`,
          actions
        };
      }

      // Default Ops Co-Pilot response
      return {
        text: `Looking at live dispatch telemetry across our 6 hubs:\n\n` +
          `• 1,500 active shipments tracked with ${context.ndrQueue.length} exceptions in the queue.\n` +
          `• Overall FADR is 88.9% (0.9% above baseline, 1.1% from target).\n` +
          `• Top focus areas: Begumpet (500003) slot shifts, plus VEH0003 & VEH0004 safety holds.\n\n` +
          `Would you like me to inspect a specific hub, review carrier SLAs, or auto-triage reachable customer exceptions?`,
        actions: []
      };
    }

    // ==========================================
    // MODE 2: CUSTOMER COORDINATION SIMULATOR
    // ==========================================
    const selectedOrder = context.selectedOrder || context.ndrQueue[0];
    const orderId = selectedOrder.order_id;
    const locality = selectedOrder.locality;
    const carrier = selectedOrder.carrier_code;

    // 0. EXCEPTION REASON EXPLANATION ("reason?", "why?", "what happened?", "kya hua?", "problem", "issue")
    if (
      input === 'reason' ||
      input === 'reason?' ||
      input.includes('why') ||
      input.includes('what happened') ||
      input.includes('kya hua') ||
      input.includes('karan') ||
      input.includes('cause') ||
      input.includes('delay') ||
      input.includes('problem') ||
      input.includes('issue') ||
      input.includes('not delivered')
    ) {
      const reasonHuman = formatExceptionReasonHuman(
        selectedOrder.ndr_reason_code,
        selectedOrder.ndr_reason_category
      );
      return {
        text: `Earlier today, our ${carrier} delivery partner was unable to complete the drop for order ${orderId} due to ${reasonHuman} in ${locality}. We sincerely apologize for the delay! Would tomorrow morning (10 AM–1 PM) or evening (5 PM–8 PM) work best for your reattempt?`,
        actions: []
      };
    }

    // 1. CANCELLATION / RETURN REQUEST
    if (
      input.includes('cancel') ||
      input.includes('return') ||
      input.includes("don't want") ||
      input.includes('dont want') ||
      input.includes('wapas') ||
      input.includes('reject') ||
      input.includes('refund') ||
      input.includes('not needed')
    ) {
      actions.push({
        type: 'cancelOrder',
        orderId,
        label: `Order Cancellation Initiated (${orderId})`,
        details: `Customer requested order cancellation. Dispatch cancelled; Return to Origin (RTO) initiated.`
      });
      actions.push({
        type: 'logAuditTrail',
        orderId,
        label: 'RTO Initiated via Chat',
        details: `Customer confirmed cancellation during coordination chat. Initiated supervisor RTO workflow.`
      });

      return {
        text: `I understand! I have cancelled the reattempt for order ${orderId} and marked it for Return to Origin. Our dispatch supervisor will process this right away, and if this was prepaid, your refund will be credited to your original payment method within 3–5 business days. Thank you for letting us know!`,
        actions
      };
    }

    // 2. NEGATIVE / REFUSAL / AMBIGUOUS REPLIES ("no", "neither", "busy", "not free", "can't")
    const isNegative =
      input === 'no' ||
      input === 'nope' ||
      input === 'neither' ||
      input === 'neither works' ||
      input === 'nahi' ||
      input === 'not available' ||
      input === 'busy' ||
      input === 'not free' ||
      input === "can't" ||
      input === 'cant' ||
      input === 'cannot' ||
      input.includes('not possible');

    if (isNegative) {
      // If the customer already rejected the morning/evening slots, offer hold, security, or cancel
      return {
        text: `No problem at all! Would you prefer we hold order ${orderId} for another day this week, leave it with your building security or a neighbor, or would you like to cancel and return the order?`,
        actions: []
      };
    }

    // 3. SHORT CONFIRMATION ("yes", "okay", "sure", "theek hai")
    const isAffirmative =
      input === 'yes' ||
      input === 'yeah' ||
      input === 'yep' ||
      input === 'sure' ||
      input === 'ok' ||
      input === 'okay' ||
      input === 'haan' ||
      input === 'theek hai' ||
      input === 'fine' ||
      input === 'alright';

    if (isAffirmative) {
      if (lastAgentText.includes('security') || lastAgentText.includes('neighbor')) {
        actions.push({
          type: 'extractAndPatchAddress',
          orderId,
          label: `Gate Security Handover Confirmed`,
          details: `Rider authorized to deliver package ${orderId} to building security / guard.`
        });
        actions.push({
          type: 'scheduleReattempt',
          orderId,
          label: `Reattempt Scheduled: Tomorrow Morning`,
          details: `Delivery scheduled for tomorrow morning with security handover.`
        });

        return {
          text: `Great, thank you! I've added a note for the ${carrier} delivery partner to hand order ${orderId} directly to building security tomorrow. You'll receive an SMS as soon as it's dropped off.`,
          actions
        };
      }

      // Default affirmative: lock morning slot
      actions.push({
        type: 'scheduleReattempt',
        orderId,
        label: `Delivery Reattempt Confirmed`,
        details: `Customer confirmed reattempt for ${orderId}. Scheduled for tomorrow morning 10:00–13:00.`
      });

      return {
        text: `Perfect! I've locked in tomorrow morning (10:00 AM – 1:00 PM) for your order ${orderId} in ${locality}. Our delivery partner will keep you updated on arrival.`,
        actions
      };
    }

    // 4. EVENING / OFFICE HOURS / HINGLISH ("office mein hoon", "shaam ko", "after 7", "after 8")
    if (
      input.includes('office') ||
      input.includes('till') ||
      input.includes('shaam') ||
      input.includes('evening') ||
      input.includes('baad') ||
      input.includes('after') ||
      input.includes('post') ||
      input.includes('7') ||
      input.includes('8') ||
      input.includes('6') ||
      input.includes('5')
    ) {
      const windowSlot = 'Tomorrow, 17:00-20:00 (Evening Slot)';
      actions.push({
        type: 'scheduleReattempt',
        orderId,
        label: `Evening Window Locked: 5 PM – 8 PM`,
        details: `Customer requested evening drop after office hours for order ${orderId}.`
      });
      actions.push({
        type: 'logAuditTrail',
        orderId,
        label: 'Evening Wave Assigned',
        details: `Consignee availability confirmed after work hours. Scheduled for evening wave.`
      });

      return {
        text: `Got it! I understand you're at work during the day. I have scheduled order ${orderId} for tomorrow evening between 5:00 PM and 8:00 PM so you'll be home to receive it. Our ${carrier} rider will reach out before arrival!`,
        actions
      };
    }

    // 5. SECURITY / GATE / GUARD / NEIGHBOR HANDOVER ("security ko de do", "gate 2", "guard")
    if (
      input.includes('security') ||
      input.includes('guard') ||
      input.includes('gate') ||
      input.includes('watchman') ||
      input.includes('chowkidar') ||
      input.includes('neighbor') ||
      input.includes('padosi') ||
      input.includes('reception') ||
      input.includes('de do')
    ) {
      const dropInstruction = rawInput.length > 60 ? rawInput.slice(0, 60) : rawInput;
      actions.push({
        type: 'extractAndPatchAddress',
        orderId,
        label: `Address Patched: Gate Ingress Verified (+23 ACS)`,
        details: `Customer delivery instruction: "${dropInstruction}". Gate delivery authorized.`
      });
      actions.push({
        type: 'scheduleReattempt',
        orderId,
        label: `Reattempt Scheduled: Tomorrow Morning`,
        details: `Rider briefed for security gate handover in ${locality}.`
      });
      actions.push({
        type: 'logAuditTrail',
        orderId,
        label: 'Security Handover Logged',
        details: `Non-destructive patch: authorized security handover while preserving original record.`
      });

      return {
        text: `Thanks for the instructions! I have updated the rider manifest with your note ("${dropInstruction}") and scheduled the delivery for tomorrow morning. Our rider will drop it directly with your building security as requested.`,
        actions
      };
    }

    // 6. MORNING / EARLY / "kal subah"
    if (
      input.includes('kal') ||
      input.includes('subah') ||
      input.includes('morning') ||
      input.includes('10') ||
      input.includes('11') ||
      input.includes('12') ||
      input.includes('early')
    ) {
      const windowSlot = 'Tomorrow, 10:00-13:00 (Morning Slot)';
      actions.push({
        type: 'scheduleReattempt',
        orderId,
        label: `Morning Window Locked: 10 AM – 1 PM`,
        details: `Customer confirmed morning slot for order ${orderId}.`
      });

      return {
        text: `Done! I've locked in tomorrow morning between 10:00 AM and 1:00 PM for order ${orderId} in ${locality}. You'll receive a delivery partner update as soon as the rider heads your way.`,
        actions
      };
    }

    // 7. LANDMARK / METRO / ROAD / ADDRESS NOTE
    if (
      input.includes('metro') ||
      input.includes('pillar') ||
      input.includes('ratnadeep') ||
      input.includes('landmark') ||
      input.includes('opposite') ||
      input.includes('behind') ||
      input.includes('near') ||
      input.includes('flat') ||
      input.includes('tower') ||
      input.includes('address')
    ) {
      const landmarkNote = rawInput.length > 60 ? rawInput.slice(0, 60) : rawInput;
      actions.push({
        type: 'extractAndPatchAddress',
        orderId,
        label: `Landmark Verified: +23 ACS`,
        details: `Extracted location landmark: "${landmarkNote}". Geocode updated.`
      });
      actions.push({
        type: 'scheduleReattempt',
        orderId,
        label: `Route Re-aligned`,
        details: `Assigned rider to updated landmark location for ${orderId}.`
      });

      return {
        text: `Thank you for sharing that! I have saved your location details ("${landmarkNote}") onto the delivery map for order ${orderId}. Would tomorrow morning (10 AM–1 PM) or evening (5 PM–8 PM) work best for the drop?`,
        actions
      };
    }

    // 8. MULTI-TURN CONTEXTUAL FALLBACK (Never repeats the greeting!)
    if (userTurnCount > 1) {
      return {
        text: `Understood. Would you prefer we schedule this for tomorrow morning (10 AM–1 PM), tomorrow evening (5 PM–8 PM), or should we leave it with your building security?`,
        actions: []
      };
    }

    // 9. Natural first-turn opener
    return {
      text: `Hello! I'm coordinating delivery for order ${orderId} in ${locality}. Our rider wasn't able to complete the drop earlier today. Could you let me know if tomorrow morning (10 AM–1 PM) or evening (5 PM–8 PM) works better for you?`,
      actions: []
    };
  }
}
