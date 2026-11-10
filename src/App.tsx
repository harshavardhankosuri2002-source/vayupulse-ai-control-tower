import React, { useState, useEffect } from 'react';
import { pilotData } from './data/pilotData';
import {
  NdrQueueItem,
  AddressWorkbenchItem,
  AuditTrailEntry,
  FleetReadinessItem,
  DispatchWave,
  GovernanceLogItem,
  ControlTowerSettings,
  PinCohort,
  CarrierScorecardItem
} from './types/dispatch';
import { Navigation, ActiveTab } from './components/Navigation';
import { LeftRail } from './components/LeftRail';
import { TopBentoCards } from './components/TopBentoCards';
import { DispatchWaveSchedule } from './components/DispatchWaveSchedule';
import { PinCohortChart } from './components/PinCohortChart';
import { DeliveryTargetGauge } from './components/DeliveryTargetGauge';
import { CarrierScorecardTable } from './components/CarrierScorecardTable';
import { NdrActionCalloutCard } from './components/NdrActionCalloutCard';
import { NDRQueueView } from './components/NDRQueueView';
import { AddressIntelligenceView } from './components/AddressIntelligenceView';
import { GovernanceView } from './components/GovernanceView';
import { WhatsAppSlotModal } from './components/modals/WhatsAppSlotModal';
import { DigipinVerifyModal } from './components/modals/DigipinVerifyModal';
import { AuditTrailModal } from './components/modals/AuditTrailModal';
import { EpcisSchemaModal } from './components/modals/EpcisSchemaModal';
import { ExceptionDrawer } from './components/modals/ExceptionDrawer';
import { AiAgentDrawer } from './components/modals/AiAgentDrawer';
import { AssignWaveModal } from './components/modals/AssignWaveModal';
import { RealtimeAlertModal } from './components/modals/RealtimeAlertModal';
import { BatchAlertModal } from './components/modals/BatchAlertModal';
import { SettingsDrawer } from './components/modals/SettingsDrawer';
import { DispatchSimToast } from './components/DispatchSimToast';
import { CustomerRescheduleView } from './components/CustomerRescheduleView';
import { FloatingActionDock } from './components/FloatingActionDock';
import { LiveTelemetryDrawer } from './components/modals/LiveTelemetryDrawer';
import { QuickInspectDrawer, QuickInspectContext } from './components/modals/QuickInspectDrawer';
import { CommandPaletteModal } from './components/modals/CommandPaletteModal';
import { GeospatialMapView } from './components/GeospatialMapView';
import { VoiceCallSimulatorModal } from './components/modals/VoiceCallSimulatorModal';

export const App: React.FC = () => {
  // Navigation State
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedHubId, setSelectedHubId] = useState<string>('HUB-HYD');
  const [selectedWaveId, setSelectedWaveId] = useState<string>('W1');

  // Core Data State directly bound to pilotData
  const [ndrQueue, setNdrQueue] = useState<NdrQueueItem[]>(pilotData.ndr_queue);
  const [addressWorkbench, setAddressWorkbench] = useState<AddressWorkbenchItem[]>(
    pilotData.address_workbench
  );
  const [fleet, setFleet] = useState<FleetReadinessItem[]>(pilotData.fleet_readiness);
  const [governanceLogs, setGovernanceLogs] = useState<GovernanceLogItem[]>(
    pilotData.governance_logs
  );
  const [pinCohorts] = useState(pilotData.pin_cohorts);
  const [carrierScorecard] = useState(pilotData.carrier_scorecard);
  const [hubKpis] = useState(pilotData.hub_kpis);
  const [dispatchWaves, setDispatchWaves] = useState<DispatchWave[]>(pilotData.dispatch_waves);
  const [kpiDictionary] = useState(pilotData.kpi_dictionary);

  // Recovery counter and DPDP PII Masking
  const [recoveredCount, setRecoveredCount] = useState<number>(0);
  const [piiMasked, setPiiMasked] = useState<boolean>(true);

  // Global Settings State
  const [settings, setSettings] = useState<ControlTowerSettings>({
    targetFadrSlaPct: 90.0,
    maxEtaWindowWidthMin: 45,
    gpsStalenessThresholdSec: 180,
    strictDpdpConsentOnly: true,
    geminiApiKey: typeof window !== 'undefined' ? localStorage.getItem('VITE_GEMINI_API_KEY') || '' : '',
    defaultSenderEmail: 'dispatcher.ops@vayupulse.ai',
    defaultSenderPhone: '+91 9876540434',
    webhookUrl: 'https://api.vayupulse.ai/v1/dispatch-events'
  });

  // Initial Immutable Audit Trail
  const [auditLogs, setAuditLogs] = useState<AuditTrailEntry[]>([
    {
      id: 'LOG-001',
      timestamp: '2026-11-09 08:30:14 IST',
      operatorId: 'OP-HYD-712 (Mamata)',
      shipmentId: 'ORD000007',
      action: 'WHATSAPP_SENT',
      details: 'Dispatched automated WhatsApp slot picker link to +91 98****0434 for CARR-01 exception.',
      hash: '0x8f2a91e4b3c99018e27c1a5d6f8e4390b1c552093a1029e84d7f5c3a1198e3bb'
    },
    {
      id: 'LOG-002',
      timestamp: '2026-11-09 09:15:22 IST',
      operatorId: 'OP-HYD-409 (Vikram K.)',
      shipmentId: 'ORD000012',
      action: 'DIGIPIN_VERIFIED',
      details: 'Re-aligned geofence drop vector against DP-500081-101. 4m x 4m cell boundary validated.',
      hash: '0x3c99a128e45d198f20b3341908aa22df110298ea77f40192837bc90129a8ec11'
    },
    {
      id: 'LOG-003',
      timestamp: '2026-11-09 10:04:48 IST',
      operatorId: 'SYSTEM-TELEMATICS',
      shipmentId: 'VEH0003',
      action: 'SAFETY_HOLD_TOGGLED',
      details: 'Enforced Non-Overridable Safety Hold on VEH0003 (Maintenance Overdue / Pre-Trip Hold: -12 km).',
      hash: '0xaa1947e2b109348c77192a0198e3b55c91029487ef00192847bb83910c441920'
    }
  ]);

  // Modals & Drawers State
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);
  const [activeWhatsAppItem, setActiveWhatsAppItem] = useState<NdrQueueItem | null>(null);

  const [isDigipinModalOpen, setIsDigipinModalOpen] = useState(false);
  const [activeDigipinItem, setActiveDigipinItem] = useState<NdrQueueItem | null>(null);

  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [isKpiJsonModalOpen, setIsKpiJsonModalOpen] = useState(false);
  const [isExceptionDrawerOpen, setIsExceptionDrawerOpen] = useState(false);
  const [isAiAgentOpen, setIsAiAgentOpen] = useState(false);

  // New Modals for Requirements
  const [isAssignWaveModalOpen, setIsAssignWaveModalOpen] = useState(false);
  const [activeAssignWaveVehicle, setActiveAssignWaveVehicle] = useState<FleetReadinessItem | null>(null);

  const [isRealtimeAlertModalOpen, setIsRealtimeAlertModalOpen] = useState(false);
  const [activeRealtimeAlertOrder, setActiveRealtimeAlertOrder] = useState<NdrQueueItem | null>(null);

  const [isSettingsDrawerOpen, setIsSettingsDrawerOpen] = useState(false);

  // Customer Self-Reschedule In-App Route (?reschedule=ORD...)
  const [rescheduleOrderId, setRescheduleOrderId] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('reschedule');
    }
    return null;
  });
  const [rescheduleSlotParam, setRescheduleSlotParam] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('slot');
    }
    return null;
  });

  // Batch Alert Matrix State
  const [isBatchAlertModalOpen, setIsBatchAlertModalOpen] = useState(false);
  const [batchSelectedOrders, setBatchSelectedOrders] = useState<NdrQueueItem[]>([]);

  // Floating Quick-Action Dock, Live Telemetry, Contextual Inspector, and Command Palette
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isTelemetryDrawerOpen, setIsTelemetryDrawerOpen] = useState(false);
  const [quickInspectContext, setQuickInspectContext] = useState<QuickInspectContext | null>(null);

  // Interactive View Mode (Bento vs Geospatial Vector Map)
  const [overviewViewMode, setOverviewViewMode] = useState<'bento' | 'map'>('bento');

  // AI Voice Call Simulator State (with Receiver Phone & Feedback Collection)
  const [isVoiceCallModalOpen, setIsVoiceCallModalOpen] = useState(false);
  const [activeVoiceCallOrder, setActiveVoiceCallOrder] = useState<NdrQueueItem | null>(null);

  // Global Cmd+K / Ctrl+K Command Palette listener
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Listen to browser forward/backward navigation for ?reschedule=
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      setRescheduleOrderId(params.get('reschedule'));
      setRescheduleSlotParam(params.get('slot'));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Simulation Feedback
  const [isSimulating, setIsSimulating] = useState(false);
  const [simToastMessage, setSimToastMessage] = useState<string | null>(null);

  // Helper: Append Audit Log Entry
  const appendAuditLog = (
    action: AuditTrailEntry['action'],
    shipmentId: string,
    details: string
  ) => {
    const newLog: AuditTrailEntry = {
      id: `LOG-00${auditLogs.length + 1}`,
      timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST',
      operatorId: 'VAYUPULSE-AI-AGENT',
      shipmentId,
      action,
      details,
      hash: '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // Active Hub KPIs resolution
  const activeHubData = selectedHubId === 'ALL'
    ? {
        hub_id: 'ALL',
        city: 'National Pilot Network',
        hub_name: 'All 6 National Pilot Hubs',
        active_shipments: pilotData.metadata.total_orders_in_sample, // 1500
        fadr_pct: pilotData.metadata.overall_fadr_pct, // 88.9
        otd_pct: pilotData.metadata.overall_otd_pct, // 84.7
        ndr_count: hubKpis.reduce((acc, h) => acc + h.ndr_count, 0), // 170
        cost_per_delivery_inr: 41.59,
        eta_coverage_pct: 93.2
      }
    : hubKpis.find((h) => h.hub_id === selectedHubId) || hubKpis[0];

  // Pending exceptions count (filtered by active hub)
  const pendingExceptions = selectedHubId === 'ALL'
    ? ndrQueue.filter((n) => !n.case_status.startsWith('RESOLVED') && n.case_status !== 'REATTEMPT_APPROVED' && n.case_status !== 'REATTEMPT_SCHEDULED')
    : ndrQueue.filter(
        (n) => n.hub_id === selectedHubId && !n.case_status.startsWith('RESOLVED') && n.case_status !== 'REATTEMPT_APPROVED' && n.case_status !== 'REATTEMPT_SCHEDULED'
      );

  // Delivered Count derived from active_shipments and fadr_pct
  const deliveredCount = Math.round((activeHubData.active_shipments * activeHubData.fadr_pct) / 100);

  // HITL Action Handlers updating React state
  const handleOpenWhatsApp = (item: NdrQueueItem) => {
    setActiveWhatsAppItem(item);
    setIsWhatsAppModalOpen(true);
  };

  const handleOpenDigipin = (item: NdrQueueItem) => {
    setActiveDigipinItem(item);
    setIsDigipinModalOpen(true);
  };

  const handleOpenVoiceCall = (order: NdrQueueItem) => {
    setActiveVoiceCallOrder(order);
    setIsVoiceCallModalOpen(true);
  };

  const handleConfirmVoiceReschedule = (
    orderId: string,
    slot: string,
    handoverMode: string,
    landmarkNote: string,
    transcript: string,
    feedbackRating?: number,
    feedbackNotes?: string,
    receiverPhone?: string
  ) => {
    const rating = feedbackRating || 5;
    const notes = feedbackNotes || 'Resolved via voice call';

    setNdrQueue((prev) =>
      prev.map((item) =>
        item.order_id === orderId || item.ndr_case_id === orderId
          ? {
              ...item,
              case_status: 'CUSTOMER_CONFIRMED',
              reattempt_window: slot,
              landmark: landmarkNote || item.landmark,
              acs_score: Math.min(item.acs_score + 22, 99),
              customer_response: `Feedback: ${rating}★ ("${notes.slice(0, 35)}...") • ${handoverMode}`,
              feedback_rating: rating,
              feedback_notes: notes,
              receiver_phone: receiverPhone || item.customer_masked_phone
            }
          : item
      )
    );
    setRecoveredCount((c) => c + 1);

    appendAuditLog(
      'FEEDBACK_COLLECTED',
      orderId,
      `AI Voice Feedback Call to receiver ${receiverPhone || 'consignee'}. Consignee gave ${rating}/5★. Feedback: "${notes}". Slot: ${slot} (${handoverMode}). Transcript logged.`
    );

    const newGovLog: GovernanceLogItem = {
      interaction_id: `INT${Date.now().toString().slice(-7)}`,
      order_id: orderId,
      customer_id: `CUST${orderId.replace('ORD', '')}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      channel: 'AI_VOICE_CALL',
      template_type: 'VOICE_FEEDBACK_AND_RESCHEDULE',
      delivery_status: 'CONFIRMED_BY_CONSIGNEE',
      customer_response: `FEEDBACK_RATING_${rating}_STARS: ${notes}`,
      consent_status: 'OPT_IN',
      dpdp_compliance_flag: 'COMPLIANT'
    };
    setGovernanceLogs((prev) => [newGovLog, ...prev]);

    setSimToastMessage(
      `Receiver ${receiverPhone || orderId} feedback recorded: ${rating}★ ("${notes.slice(0, 28)}...")`
    );
  };

  const handleConfirmWhatsAppReschedule = (caseId: string, slot: string) => {
    setNdrQueue((prev) =>
      prev.map((item) =>
        item.ndr_case_id === caseId
          ? {
              ...item,
              case_status: 'RESOLVED_WHATSAPP',
              customer_response: 'RESCHEDULED',
              reattempt_window: slot
            }
          : item
      )
    );
    setRecoveredCount((c) => c + 1);
    appendAuditLog(
      'WHATSAPP_SENT',
      caseId,
      `Customer confirmed rescheduled slot: ${slot}. Feasibility verified against Wave 3 window.`
    );
    setSimToastMessage(`Rescheduled slot for exception ${caseId}: ${slot}`);
  };

  const handleVerifyAndPatchDigipin = (caseId: string, newDigipin: string) => {
    setNdrQueue((prev) =>
      prev.map((item) =>
        item.ndr_case_id === caseId
          ? {
              ...item,
              digipin: newDigipin,
              acs_score: Math.min(item.acs_score + 18, 98),
              entrance_verified: true,
              case_status: 'RESOLVED_DIGIPIN'
            }
          : item
      )
    );
    setRecoveredCount((c) => c + 1);
    appendAuditLog(
      'DIGIPIN_VERIFIED',
      caseId,
      `Operator verified DIGIPIN ${newDigipin}. Entrance and 4m grid bounds confirmed.`
    );
    setSimToastMessage(`Updated and resolved DIGIPIN for exception ${caseId}!`);
  };

  const handleApprove2ndAttempt = (caseId: string) => {
    setNdrQueue((prev) =>
      prev.map((item) =>
        item.ndr_case_id === caseId
          ? {
              ...item,
              case_status: 'REATTEMPT_APPROVED'
            }
          : item
      )
    );
    setRecoveredCount((c) => c + 1);
    appendAuditLog(
      'ATTEMPT_APPROVED',
      caseId,
      'Operator approved 2nd delivery attempt for upcoming dispatch wave with route re-sequence.'
    );
    setSimToastMessage(`Approved 2nd delivery attempt for exception ${caseId}!`);
  };

  const handleEscalateRTO = (caseId: string) => {
    setNdrQueue((prev) =>
      prev.map((item) =>
        item.ndr_case_id === caseId
          ? {
              ...item,
              case_status: 'RTO_ESCALATED'
            }
          : item
      )
    );
    appendAuditLog(
      'RTO_ESCALATED',
      caseId,
      'RTO Escalation confirmed under 3-attempt exhaustion rule. Reverse logistics return package registered.'
    );
    setSimToastMessage(`Exception ${caseId} escalated to Return to Origin (RTO).`);
  };

  const handleCommitAddressPatch = (addressId: string, patchedAddress: string, patchedLandmark: string) => {
    setAddressWorkbench((prev) =>
      prev.map((item) =>
        item.address_id === addressId
          ? {
              ...item,
              patched_address: patchedAddress,
              patched_landmark: patchedLandmark,
              acs_score: 95,
              acs_band: 'HIGH',
              entrance_verified: true
            }
          : item
      )
    );
    appendAuditLog(
      'ADDRESS_PATCHED',
      addressId,
      `Non-destructive address patch committed: "${patchedAddress.slice(0, 45)}...". Landmark: "${patchedLandmark}".`
    );
    setSimToastMessage(`Address patch committed and saved for ${addressId}!`);
  };

  // AI Agent Specific Tool Handlers
  const handleAiApplyAddressPatch = (orderId: string, landmarkNote: string) => {
    setAddressWorkbench((prev) =>
      prev.map((item) =>
        item.customer_id === orderId || item.address_id === orderId
          ? {
              ...item,
              patched_landmark: landmarkNote,
              acs_score: Math.min(item.acs_score + 23, 98),
              entrance_verified: true
            }
          : item
      )
    );
    setNdrQueue((prev) =>
      prev.map((n) =>
        n.order_id === orderId
          ? {
              ...n,
              landmark: landmarkNote,
              acs_score: Math.min(n.acs_score + 23, 98),
              entrance_verified: true,
              case_status: 'RESOLVED_DIGIPIN'
            }
          : n
      )
    );
    setRecoveredCount((c) => c + 1);
    setSimToastMessage(`AI Agent extracted and saved address patch for ${orderId}: "${landmarkNote.slice(0, 35)}..."`);
  };

  const handleAiApplyReattemptSchedule = (orderId: string, windowSlot: string) => {
    setNdrQueue((prev) =>
      prev.map((n) =>
        n.order_id === orderId
          ? {
              ...n,
              case_status: 'REATTEMPT_SCHEDULED',
              reattempt_window: windowSlot
            }
          : n
      )
    );
    setRecoveredCount((c) => c + 1);
    setSimToastMessage(`AI Agent confirmed reattempt for ${orderId} (Slot: ${windowSlot})`);
  };

  const handleAiApplyCancelOrder = (orderId: string, reason: string) => {
    setNdrQueue((prev) =>
      prev.map((n) =>
        n.order_id === orderId
          ? {
              ...n,
              case_status: 'RTO_REQUESTED'
            }
          : n
      )
    );
    appendAuditLog(
      'RTO_ESCALATED',
      orderId,
      `Customer requested order cancellation: ${reason}. Marked for Return to Origin (RTO_REQUESTED).`
    );
    setSimToastMessage(`Order ${orderId} marked for Return to Origin (RTO_REQUESTED)`);
  };

  // Assign Wave Modal Handler (Requirement 3)
  const handleConfirmAssignWave = (
    vehicleId: string,
    waveId: string,
    targetCluster: string,
    packagesCount: number,
    newWeightPct: number,
    newVolumePct: number
  ) => {
    const waveObj = dispatchWaves.find((w) => w.wave_id === waveId);
    const slot = waveObj ? waveObj.time_slot : '07:00';

    setFleet((prev) =>
      prev.map((v) =>
        v.vehicle_id === vehicleId
          ? {
              ...v,
              status: `Assigned • Wave ${waveId} (${slot})`,
              weight_utilisation_pct: newWeightPct,
              volume_utilisation_pct: newVolumePct
            }
          : v
      )
    );

    setDispatchWaves((prev) =>
      prev.map((w) =>
        w.wave_id === waveId
          ? {
              ...w,
              vehicle_count: w.vehicle_count + 1,
              planned_packages: w.planned_packages + packagesCount
            }
          : w
      )
    );

    appendAuditLog(
      'WAVE_ASSIGNED',
      vehicleId,
      `Dispatcher assigned vehicle ${vehicleId} to Wave ${waveId} (${slot}) for corridor "${targetCluster}" with ${packagesCount} pkgs. Weight Util: ${newWeightPct}%, Vol Util: ${newVolumePct}%.`
    );

    setSimToastMessage(
      `Vehicle ${vehicleId} assigned to Wave ${waveId} (${slot}) with ${packagesCount} pkgs!`
    );
  };

  // Real-Time Alert Dispatch Handler (Requirement 6)
  const handleSendRealtimeAlert = (
    channel: 'WHATSAPP' | 'EMAIL',
    recipient: string,
    message: string,
    orderId: string,
    senderPhone?: string,
    senderEmail?: string,
    selectedSlot?: string
  ) => {
    setNdrQueue((prev) =>
      prev.map((item) =>
        item.order_id === orderId
          ? {
              ...item,
              case_status: 'ALERT_DISPATCHED',
              reattempt_window: selectedSlot || item.reattempt_window
            }
          : item
      )
    );

    appendAuditLog(
      'SENT_REALTIME_ALERT',
      orderId,
      `Dispatched real-time ${channel} notification to ${recipient} (Sender Desk: ${senderPhone || '+91 80000 11223'} / ${senderEmail || 'dispatch@vayupulse.local'}). Slot: ${selectedSlot || 'Assigned'}. Msg: "${message.slice(0, 60)}..."`
    );

    const newGovLog: GovernanceLogItem = {
      interaction_id: `INT${Date.now().toString().slice(-7)}`,
      order_id: orderId,
      customer_id: `CUST${orderId.replace('ORD', '')}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      channel,
      template_type: 'REALTIME_EXCEPTION_ALERT',
      delivery_status: 'DISPATCHED_TO_CONSIGNEE',
      customer_response: 'ALERT_DELIVERED',
      consent_status: 'OPT_IN',
      dpdp_compliance_flag: 'COMPLIANT'
    };
    setGovernanceLogs((prev) => [newGovLog, ...prev]);

    setSimToastMessage(
      `Real-time alert dispatched to ${recipient} via ${channel} for ${orderId}!`
    );
  };

  // Customer Self-Reschedule Confirmation Handler
  const handleCustomerConfirmReschedule = (
    orderId: string,
    slot: string,
    handoverMode: string,
    landmarkNote: string
  ) => {
    setNdrQueue((prev) =>
      prev.map((item) =>
        item.order_id === orderId
          ? {
              ...item,
              case_status: 'CUSTOMER_CONFIRMED',
              reattempt_window: slot,
              landmark: landmarkNote || item.landmark,
              acs_score: Math.min(item.acs_score + 20, 98),
              customer_response: `Confirmed: ${slot} (${handoverMode})`
            }
          : item
      )
    );
    setRecoveredCount((c) => c + 1);

    appendAuditLog(
      'CUSTOMER_CONFIRMED',
      orderId,
      `Customer confirmed self-reschedule slot via portal: ${slot}. Handover mode: ${handoverMode}. Landmark note: "${landmarkNote || 'None'}".`
    );

    const newGovLog: GovernanceLogItem = {
      interaction_id: `INT${Date.now().toString().slice(-7)}`,
      order_id: orderId,
      customer_id: `CUST${orderId.replace('ORD', '')}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      channel: 'SELF_RESCHEDULE_PORTAL',
      template_type: 'CUSTOMER_PORTAL_CONFIRMATION',
      delivery_status: 'CONFIRMED_BY_CONSIGNEE',
      customer_response: `SLOT_LOCKED: ${slot}`,
      consent_status: 'OPT_IN',
      dpdp_compliance_flag: 'COMPLIANT'
    };
    setGovernanceLogs((prev) => [newGovLog, ...prev]);

    setSimToastMessage(`Customer confirmed reattempt for ${orderId}: ${slot}!`);
  };

  const handleBackFromCustomerPortal = () => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('reschedule');
      url.searchParams.delete('slot');
      window.history.pushState({}, '', url.pathname + (url.search ? url.search : ''));
    }
    setRescheduleOrderId(null);
    setRescheduleSlotParam(null);
  };

  const handlePreviewReschedule = (orderId: string, slot?: string) => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('reschedule', orderId);
      if (slot) url.searchParams.set('slot', slot);
      window.history.pushState({}, '', url.pathname + '?' + url.searchParams.toString());
    }
    setRescheduleOrderId(orderId);
    setRescheduleSlotParam(slot || null);
  };

  const handleOpenBatchAlert = (items: NdrQueueItem[]) => {
    setBatchSelectedOrders(items);
    setIsBatchAlertModalOpen(true);
  };

  const handleDispatchBatchAlerts = (
    items: Array<{
      orderId: string;
      receiverPhone: string;
      receiverEmail: string;
      slot: string;
    }>
  ) => {
    const orderIds = items.map((i) => i.orderId);
    setNdrQueue((prev) =>
      prev.map((order) => {
        const match = items.find((i) => i.orderId === order.order_id);
        if (match) {
          return {
            ...order,
            case_status: 'ALERT_DISPATCHED',
            reattempt_window: match.slot
          };
        }
        return order;
      })
    );

    appendAuditLog(
      'BATCH_ALERTS_DISPATCHED',
      orderIds.join(', '),
      `Multi-order batch matrix dispatch executed for ${items.length} shipments. Status set to ALERT_DISPATCHED with individual slots.`
    );

    items.forEach((item) => {
      const newGovLog: GovernanceLogItem = {
        interaction_id: `INT${Date.now().toString().slice(-7)}`,
        order_id: item.orderId,
        customer_id: `CUST${item.orderId.replace('ORD', '')}`,
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
        channel: 'WHATSAPP',
        template_type: 'BATCH_MATRIX_ALERT',
        delivery_status: 'DISPATCHED_TO_CONSIGNEE',
        customer_response: `PENDING_CUSTOMER_LINK (${item.slot})`,
        consent_status: 'OPT_IN',
        dpdp_compliance_flag: 'COMPLIANT'
      };
      setGovernanceLogs((prev) => [newGovLog, ...prev]);
    });

    setSimToastMessage(`Dispatched batch alerts to ${items.length} customer contacts!`);
  };

  // DPDP PII Masking Global Toggle (Requirement 4)
  const handleTogglePiiMask = () => {
    const nextState = !piiMasked;
    setPiiMasked(nextState);
    if (!nextState) {
      appendAuditLog(
        'PII_UNMASK_AUDIT',
        'SYSTEM-PRIVACY',
        'Audited operator requested full PII unmask under DPDP Act 2023 clearance. Session audit logged.'
      );
      const unmaskLog: GovernanceLogItem = {
        interaction_id: `AUDIT-${Date.now().toString().slice(-6)}`,
        order_id: 'ALL_ACTIVE',
        customer_id: 'SYSTEM_AUDITOR',
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
        channel: 'CONTROL_TOWER_UI',
        template_type: 'DPDP_PII_UNMASK_AUDIT',
        delivery_status: 'AUDITED_ACCESS_GRANTED',
        customer_response: 'OPERATOR_OVERRIDE',
        consent_status: 'OPT_IN',
        dpdp_compliance_flag: 'COMPLIANT'
      };
      setGovernanceLogs((prev) => [unmaskLog, ...prev]);
      setSimToastMessage('PII Unmasked: Audited access logged under statutory DPDP rules.');
    } else {
      setSimToastMessage('PII Masked: DPDP Protection Enforced.');
    }
  };

  // Settings Save Handler (Requirement 5)
  const handleSaveSettings = (newSettings: ControlTowerSettings) => {
    setSettings(newSettings);
    appendAuditLog(
      'THRESHOLD_UPDATED',
      'SETTINGS',
      `Operator updated SLA target to ${newSettings.targetFadrSlaPct}%, Max ETA: ${newSettings.maxEtaWindowWidthMin}m, Staleness: ${newSettings.gpsStalenessThresholdSec}s.`
    );
    setSimToastMessage(`Updated settings: Target FADR SLA set to ${newSettings.targetFadrSlaPct.toFixed(1)}%!`);
  };

  // Real CSV download of pilotData.ndr_queue with Rebranded Header
  const handleExportNdrQueueCSV = () => {
    const headers = [
      'ndr_case_id',
      'exception_id',
      'order_id',
      'hub_id',
      'city',
      'locality',
      'pin_code',
      'carrier_code',
      'ndr_reason_code',
      'severity',
      'case_status',
      'customer_masked_phone',
      'payment_mode',
      'order_value_inr',
      'digipin',
      'acs_score',
      'cap_score',
      'detected_at'
    ];
    const rows = ndrQueue.map((item) => [
      item.ndr_case_id,
      item.exception_id,
      item.order_id,
      item.hub_id,
      `"${item.city}"`,
      `"${item.locality}"`,
      item.pin_code,
      item.carrier_code,
      item.ndr_reason_code,
      item.severity,
      item.case_status,
      item.customer_masked_phone,
      item.payment_mode,
      item.order_value_inr,
      item.digipin,
      item.acs_score,
      item.cap_score,
      `"${item.detected_at}"`
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `VayuPulse_AI_NDR_Queue_Data_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Run Dispatch Simulation Handler
  const handleRunDispatchSimulation = () => {
    setIsSimulating(true);
    setTimeout(() => {
      setIsSimulating(false);
      let count = 0;
      setNdrQueue((prev) =>
        prev.map((item) => {
          if (!item.case_status.startsWith('RESOLVED') && item.case_status !== 'REATTEMPT_APPROVED' && item.case_status !== 'REATTEMPT_SCHEDULED' && count < 2) {
            count++;
            return {
              ...item,
              case_status: 'RESOLVED_WHATSAPP',
              customer_response: 'CONFIRM_REATTEMPT'
            };
          }
          return item;
        })
      );
      setRecoveredCount((c) => c + count);
      appendAuditLog(
        'ATTEMPT_APPROVED',
        'SIM-WAVE-ENGINE',
        `Autonomous Dispatch Agent completed real-time simulation step for Wave ${selectedWaveId}. 2 NDRs auto-recovered.`
      );
      setSimToastMessage(
        `Simulation Completed: Wave ${selectedWaveId} re-optimized! 2 NDRs auto-routed and FADR updated.`
      );
    }, 1200);
  };

  const handleShareDashboard = () => {
    navigator.clipboard.writeText(window.location.href);
    setSimToastMessage('Dashboard state snapshot link copied to clipboard!');
  };

  // Quick Contextual Inspector Handlers
  const handleInspectWave = (wave: DispatchWave) => {
    setQuickInspectContext({
      type: 'wave',
      id: wave.wave_id,
      label: wave.time_slot,
      data: wave
    });
  };

  const handleInspectPin = (cohort: PinCohort) => {
    setQuickInspectContext({
      type: 'pin',
      id: cohort.pin_code,
      label: cohort.locality,
      data: cohort
    });
  };

  const handleInspectCarrier = (carrier: CarrierScorecardItem) => {
    setQuickInspectContext({
      type: 'carrier',
      id: carrier.code,
      label: carrier.name,
      data: carrier
    });
  };

  // If viewing customer self-reschedule link (?reschedule=ORD...), render dedicated mobile-friendly customer portal
  if (rescheduleOrderId) {
    const matchedOrder = ndrQueue.find((n) => n.order_id === rescheduleOrderId) || ndrQueue[0];
    return (
      <>
        <CustomerRescheduleView
          orderId={rescheduleOrderId}
          initialSlot={rescheduleSlotParam || undefined}
          order={matchedOrder}
          onConfirmReschedule={handleCustomerConfirmReschedule}
          onBackToControlTower={handleBackFromCustomerPortal}
        />
        <DispatchSimToast
          message={simToastMessage}
          onClose={() => setSimToastMessage(null)}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6F9] p-3 sm:p-5 lg:p-8 flex items-center justify-center font-sans antialiased text-slate-900">
      {/* Outer Rounded Container with Subtle Border and Elevated Shadow */}
      <div className="w-full max-w-[1540px] bg-white rounded-[32px] p-3 sm:p-5 lg:p-6 border border-slate-200 shadow-[0_8px_30px_rgba(0,0,0,0.04)] flex flex-col gap-5 min-h-[92vh]">
        {/* Top Navigation Bar */}
        <Navigation
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          ndrQueue={ndrQueue}
          onSelectNdrItem={(item) => {
            setActiveWhatsAppItem(item);
            setIsWhatsAppModalOpen(true);
          }}
          onRunSimulation={handleRunDispatchSimulation}
          isSimulating={isSimulating}
          onOpenAiAgent={() => setIsAiAgentOpen(true)}
          piiMasked={piiMasked}
          onTogglePiiMask={handleTogglePiiMask}
          onOpenSettings={() => setIsSettingsDrawerOpen(true)}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          ndrCount={pendingExceptions.length}
        />

        {/* Main Content Area with Left Vertical Rail */}
        <div className="flex items-stretch gap-5 flex-1">
          {/* Left Vertical Icon Rail */}
          <LeftRail
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onOpenAuditLogs={() => setIsAuditModalOpen(true)}
            onOpenEpcisModal={() => setIsKpiJsonModalOpen(true)}
            onOpenAiAgent={() => setIsAiAgentOpen(true)}
            onOpenSettings={() => setIsSettingsDrawerOpen(true)}
          />

          {/* Dynamic Tab Body */}
          <main className="flex-1 overflow-x-hidden space-y-5">
            {activeTab === 'overview' && (
              <div className="space-y-5">
                {/* Row 1 (Top KPI Strip): Operator & Hub (4 cols) | Active Shipments & FADR in Slate (4 cols) | ETA Window in Amber-Gold (4 cols) */}
                <TopBentoCards
                  hubList={hubKpis}
                  selectedHubId={selectedHubId}
                  onSelectHubId={setSelectedHubId}
                  activeHubData={activeHubData}
                  dispatchWaves={dispatchWaves}
                  selectedWaveId={selectedWaveId}
                  onSelectWaveId={setSelectedWaveId}
                  targetFadrSla={settings.targetFadrSlaPct}
                />

                {/* View Mode Toggle Switcher Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl p-2 px-3 border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">
                      Command View:
                    </span>
                    <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                      <button
                        type="button"
                        onClick={() => setOverviewViewMode('bento')}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          overviewViewMode === 'bento'
                            ? 'bg-[#0F172A] text-white shadow-sm'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                        }`}
                      >
                        <span>📊 Bento Operations Grid</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setOverviewViewMode('map')}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          overviewViewMode === 'map'
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                        }`}
                      >
                        <span>🗺️ Live Geospatial Vector Map & 4m×4m Grid</span>
                        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono bg-blue-500/30 text-blue-100">
                          INTERACTIVE
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span className="font-medium text-slate-600">
                        {fleet.filter((f) => f.status === 'IN_TRANSIT').length} active vans transmitting
                      </span>
                    </div>
                    <span className="text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={() => handleOpenVoiceCall(ndrQueue[0])}
                      className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 hover:underline cursor-pointer"
                    >
                      <span>📞 Call Receiver & Take Feedback</span>
                    </button>
                  </div>
                </div>

                {/* Conditional View: Geospatial Vector Map vs Bento Grid */}
                {overviewViewMode === 'map' ? (
                  <GeospatialMapView
                    selectedHubId={selectedHubId}
                    ndrQueue={ndrQueue}
                    fleet={fleet}
                    addressWorkbench={addressWorkbench}
                    onOpenVoiceCall={handleOpenVoiceCall}
                    onOpenDigipin={handleOpenDigipin}
                    onOpenRealtimeAlert={(item) => {
                      setActiveRealtimeAlertOrder(item);
                      setIsRealtimeAlertModalOpen(true);
                    }}
                  />
                ) : (
                  <>
                    {/* Row 2 (Operational Core): Dispatch Waves & Route Sequence (7 cols) | PIN-Code Cohort Chart (5 cols) */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                      <div className="lg:col-span-7">
                        <DispatchWaveSchedule
                          dispatchWaves={dispatchWaves}
                          selectedWaveId={selectedWaveId}
                          onSelectWaveId={setSelectedWaveId}
                          selectedHubCity={activeHubData.city}
                          onShareDashboard={handleShareDashboard}
                          onInspectWave={handleInspectWave}
                        />
                      </div>

                      <div className="lg:col-span-5">
                        <PinCohortChart
                          cohorts={pinCohorts}
                          selectedHubId={selectedHubId}
                          onSelectHubId={setSelectedHubId}
                          onOpenSettings={() => setIsSettingsDrawerOpen(true)}
                          onInspectPinCohort={handleInspectPin}
                          targetFadrSla={settings.targetFadrSlaPct}
                        />
                      </div>
                    </div>

                    {/* Row 3 (Bottom Action Strip): FADR Arc Gauge + Dock (4 cols) | Carrier Scorecard (5 cols) | Live NDR Triage & Real-Time Alert Card (3 cols) */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                      <div className="lg:col-span-4">
                        <DeliveryTargetGauge
                          fadrRate={activeHubData.fadr_pct}
                          deliveredCount={deliveredCount}
                          totalShipments={activeHubData.active_shipments}
                          onOpenKpiJsonModal={() => setIsKpiJsonModalOpen(true)}
                          onOpenAuditLogs={() => setIsAuditModalOpen(true)}
                          onExportNdrQueueCSV={handleExportNdrQueueCSV}
                          targetPct={settings.targetFadrSlaPct}
                        />
                      </div>

                      <div className="lg:col-span-5">
                        <CarrierScorecardTable
                          carriers={carrierScorecard}
                          onInspectCarrier={handleInspectCarrier}
                        />
                      </div>

                      <div className="lg:col-span-3">
                        <NdrActionCalloutCard
                          pendingExceptionsCount={pendingExceptions.length}
                          onOpenExceptionDrawer={() => setIsExceptionDrawerOpen(true)}
                          onOpenAiAgent={() => setIsAiAgentOpen(true)}
                          onOpenRealtimeAlert={() => {
                            setActiveRealtimeAlertOrder(ndrQueue[0]);
                            setIsRealtimeAlertModalOpen(true);
                          }}
                          onOpenBatchAlert={() => {
                            setBatchSelectedOrders(ndrQueue.slice(0, 4));
                            setIsBatchAlertModalOpen(true);
                          }}
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === 'ndr-queue' && (
              <NDRQueueView
                ndrQueue={ndrQueue}
                onOpenWhatsApp={handleOpenWhatsApp}
                onOpenDigipin={handleOpenDigipin}
                onOpenVoiceCall={handleOpenVoiceCall}
                onApprove2ndAttempt={handleApprove2ndAttempt}
                onEscalateRTO={handleEscalateRTO}
                onOpenRealtimeAlert={(item) => {
                  setActiveRealtimeAlertOrder(item);
                  setIsRealtimeAlertModalOpen(true);
                }}
                onOpenBatchAlert={handleOpenBatchAlert}
                piiMasked={piiMasked}
                selectedHubId={selectedHubId}
                onSelectHubId={setSelectedHubId}
                recoveredCount={recoveredCount}
              />
            )}

            {activeTab === 'address-digipin' && (
              <AddressIntelligenceView
                addressWorkbench={addressWorkbench}
                onCommitPatch={handleCommitAddressPatch}
                piiMasked={piiMasked}
              />
            )}

            {activeTab === 'governance' && (
              <GovernanceView
                fleet={fleet}
                governanceLogs={governanceLogs}
                piiMasked={piiMasked}
                onTogglePiiMask={handleTogglePiiMask}
                onOpenKpiJsonModal={() => setIsKpiJsonModalOpen(true)}
                onOpenAuditLogs={() => setIsAuditModalOpen(true)}
                onOpenAssignWave={(v) => {
                  setActiveAssignWaveVehicle(v);
                  setIsAssignWaveModalOpen(true);
                }}
              />
            )}
          </main>
        </div>
      </div>

      {/* AI Conversational Agent Slide-Over Drawer */}
      <AiAgentDrawer
        isOpen={isAiAgentOpen}
        onClose={() => setIsAiAgentOpen(false)}
        context={{
          hubKpis,
          ndrQueue,
          addressWorkbench,
          fleet,
          governanceLogs,
          pinCohorts,
          selectedHubId,
          selectedOrder: ndrQueue[0]
        }}
        onApplyAddressPatch={handleAiApplyAddressPatch}
        onApplyReattemptSchedule={handleAiApplyReattemptSchedule}
        onAppendAuditLog={appendAuditLog}
        onApplyCancelOrder={handleAiApplyCancelOrder}
        onOpenRealtimeAlert={(order) => {
          setActiveRealtimeAlertOrder(order);
          setIsRealtimeAlertModalOpen(true);
        }}
        piiMasked={piiMasked}
      />

      {/* Interactive Modals and Drawers */}
      <WhatsAppSlotModal
        item={activeWhatsAppItem}
        isOpen={isWhatsAppModalOpen}
        onClose={() => setIsWhatsAppModalOpen(false)}
        onSuccess={handleConfirmWhatsAppReschedule}
        piiMasked={piiMasked}
      />

      <DigipinVerifyModal
        item={activeDigipinItem}
        isOpen={isDigipinModalOpen}
        onClose={() => setIsDigipinModalOpen(false)}
        onVerifyAndPatch={handleVerifyAndPatchDigipin}
      />

      <AuditTrailModal
        logs={auditLogs}
        isOpen={isAuditModalOpen}
        onClose={() => setIsAuditModalOpen(false)}
      />

      <EpcisSchemaModal
        kpiDictionary={kpiDictionary}
        isOpen={isKpiJsonModalOpen}
        onClose={() => setIsKpiJsonModalOpen(false)}
      />

      <ExceptionDrawer
        isOpen={isExceptionDrawerOpen}
        onClose={() => setIsExceptionDrawerOpen(false)}
        ndrQueue={ndrQueue}
        onOpenWhatsApp={handleOpenWhatsApp}
        onOpenDigipin={handleOpenDigipin}
        onApprove2ndAttempt={handleApprove2ndAttempt}
        onEscalateRTO={handleEscalateRTO}
        onOpenVoiceCall={handleOpenVoiceCall}
        piiMasked={piiMasked}
      />

      {/* Voice Coordination & Audio Simulator Modal */}
      <VoiceCallSimulatorModal
        isOpen={isVoiceCallModalOpen}
        onClose={() => {
          setIsVoiceCallModalOpen(false);
          setActiveVoiceCallOrder(null);
        }}
        order={activeVoiceCallOrder}
        onConfirmVoiceReschedule={handleConfirmVoiceReschedule}
      />

      {/* Assign Wave Modal (Requirement 3) */}
      <AssignWaveModal
        isOpen={isAssignWaveModalOpen}
        onClose={() => {
          setIsAssignWaveModalOpen(false);
          setActiveAssignWaveVehicle(null);
        }}
        vehicle={activeAssignWaveVehicle}
        dispatchWaves={dispatchWaves}
        onConfirmAssign={handleConfirmAssignWave}
      />

      {/* Real-Time Multi-Channel Dispatch Alert Modal (Requirement 6) */}
      <RealtimeAlertModal
        isOpen={isRealtimeAlertModalOpen}
        onClose={() => {
          setIsRealtimeAlertModalOpen(false);
          setActiveRealtimeAlertOrder(null);
        }}
        order={activeRealtimeAlertOrder}
        onSendAlert={handleSendRealtimeAlert}
        onPreviewReschedule={handlePreviewReschedule}
      />

      {/* Multi-Order Batch Dispatch Alert Modal */}
      <BatchAlertModal
        isOpen={isBatchAlertModalOpen}
        onClose={() => {
          setIsBatchAlertModalOpen(false);
          setBatchSelectedOrders([]);
        }}
        selectedOrders={batchSelectedOrders}
        webhookUrl={settings.webhookUrl}
        onDispatchBatch={handleDispatchBatchAlerts}
        onPreviewReschedule={handlePreviewReschedule}
      />

      {/* Control Tower Settings Drawer (Requirement 5) */}
      <SettingsDrawer
        isOpen={isSettingsDrawerOpen}
        onClose={() => setIsSettingsDrawerOpen(false)}
        settings={settings}
        onSaveSettings={handleSaveSettings}
      />

      {/* Simulation Feedback Toast */}
      <DispatchSimToast
        message={simToastMessage}
        onClose={() => setSimToastMessage(null)}
      />

      {/* Floating Bottom-Right Quick-Action Dock */}
      <FloatingActionDock
        onOpenAiAgent={() => setIsAiAgentOpen(true)}
        onOpenVoiceCall={() => handleOpenVoiceCall(ndrQueue[0])}
        onOpenQuickAlert={() => {
          setActiveRealtimeAlertOrder(ndrQueue[0]);
          setIsRealtimeAlertModalOpen(true);
        }}
        onOpenLiveTelemetry={() => setIsTelemetryDrawerOpen(true)}
        pendingExceptionsCount={pendingExceptions.length}
      />

      {/* Live GS1 EPCIS Telemetry & GPS Freshness Drawer */}
      <LiveTelemetryDrawer
        isOpen={isTelemetryDrawerOpen}
        onClose={() => setIsTelemetryDrawerOpen(false)}
        fleet={fleet}
        governanceLogs={governanceLogs}
      />

      {/* Contextual Quick-Inspect Drawer (Waves, PINs, Carriers) */}
      <QuickInspectDrawer
        isOpen={quickInspectContext !== null}
        onClose={() => setQuickInspectContext(null)}
        context={quickInspectContext}
        ndrQueue={ndrQueue}
        onOpenWhatsApp={handleOpenWhatsApp}
        onOpenDigipin={handleOpenDigipin}
        onApprove2ndAttempt={handleApprove2ndAttempt}
        onOpenRealtimeAlert={(item) => {
          setActiveRealtimeAlertOrder(item);
          setIsRealtimeAlertModalOpen(true);
        }}
      />

      {/* Centered Cmd+K / Ctrl+K Command Palette Overlay */}
      <CommandPaletteModal
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        ndrQueue={ndrQueue}
        addressWorkbench={addressWorkbench}
        fleet={fleet}
        piiMasked={piiMasked}
        onTogglePiiMask={handleTogglePiiMask}
        onOpenAiAgent={() => setIsAiAgentOpen(true)}
        onOpenRealtimeAlert={(order) => {
          setActiveRealtimeAlertOrder(order || ndrQueue[0]);
          setIsRealtimeAlertModalOpen(true);
        }}
        onOpenBatchAlert={() => {
          setBatchSelectedOrders(ndrQueue.slice(0, 4));
          setIsBatchAlertModalOpen(true);
        }}
        onOpenLiveTelemetry={() => setIsTelemetryDrawerOpen(true)}
        onOpenSettings={() => setIsSettingsDrawerOpen(true)}
        onRunSimulation={handleRunDispatchSimulation}
        onExportCsv={handleExportNdrQueueCSV}
        onSelectOrder={(order) => {
          setActiveRealtimeAlertOrder(order);
          setIsRealtimeAlertModalOpen(true);
        }}
      />
    </div>
  );
};

export default App;
