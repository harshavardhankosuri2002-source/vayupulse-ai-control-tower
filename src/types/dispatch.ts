export interface PilotMetadata {
  dataset_name: string;
  total_orders_in_sample: number;
  overall_fadr_pct: number;
  overall_otd_pct: number;
  total_ndr_cases: number;
  all_synthetic: boolean;
}

export interface KpiDictionaryItem {
  kpi: string;
  definition: string;
  domain: string;
  measurement_notes: string;
}

export interface HubKpi {
  hub_id: string; // 'HUB-BEN' | 'HUB-CHE' | 'HUB-DEL' | 'HUB-HYD' | 'HUB-MUM' | 'HUB-PUN'
  city: string;
  hub_name: string;
  active_shipments: number;
  fadr_pct: number;
  otd_pct: number;
  ndr_count: number;
  rto_count: number;
  cost_per_delivery_inr: number;
  eta_mae_min: number;
  eta_coverage_pct: number;
}

export interface CarrierScorecardItem {
  carrier_id: string;
  code: string; // 'DELH' | 'BLUD' | 'XPRS' | 'SFX'
  name: string;
  shipments: number;
  raw_fadr_pct: number;
  normalized_fadr_pct: number;
  otd_pct: number;
  mean_acs: number;
  mean_cap: number;
  cost_per_delivery_inr: number;
  status: 'Optimal' | 'Address Risk' | 'Watchlist' | string;
}

export interface PinCohort {
  hub_id: string;
  city: string;
  pin_code: string;
  locality: string;
  shipments: number;
  fadr_pct: number;
  otd_pct: number;
  mean_acs: number;
  delta_vs_baseline_pct: number;
  cost_per_delivery_inr: number;
}

export interface DispatchWave {
  wave_id: string;
  time_slot: string; // '07:00' | '08:00' | '09:00' | '10:00'
  active_routes: number;
  vehicle_count: number;
  planned_packages: number;
  otd_pct: number;
  eta_coverage_pct: number;
  carriers: string[];
}

export interface NdrQueueItem {
  ndr_case_id: string;
  exception_id: string;
  order_id: string;
  hub_id: string;
  city: string;
  locality: string;
  pin_code: string;
  carrier_code: string;
  ndr_reason_code: string;
  ndr_reason_category: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW' | string;
  case_status: 'OPEN' | 'PENDING_CUSTOMER' | 'ESCALATED' | 'RTO_REVIEW' | 'RESOLVED_WHATSAPP' | 'RESOLVED_DIGIPIN' | 'REATTEMPT_APPROVED' | 'RTO_ESCALATED' | string;
  case_owner: string;
  recommended_resolution: string;
  customer_masked_phone: string;
  payment_mode: string;
  order_value_inr: number;
  address_line: string;
  landmark: string;
  digipin: string;
  acs_score: number;
  cap_score: number;
  entrance_verified: boolean;
  customer_reached: boolean;
  customer_response: string;
  reattempt_window: string;
  detected_at: string;
  feedback_rating?: number;
  feedback_notes?: string;
  receiver_phone?: string;
}

export interface AddressWorkbenchItem {
  address_id: string;
  customer_id: string;
  city: string;
  state: string;
  locality: string;
  pin_code: string;
  original_address: string;
  landmark: string;
  digipin: string;
  latitude: number;
  longitude: number;
  geocode_accuracy_m: number;
  pin_locality_match: boolean;
  entrance_verified: boolean;
  acs_score: number;
  acs_band: 'HIGH' | 'MEDIUM' | 'LOW' | string;
  cap_score: number;
  historical_deliveries: number;
  historical_corrections: number;
  // Operator patch layer
  patched_address?: string;
  patched_landmark?: string;
}

export interface FleetReadinessItem {
  vehicle_id: string;
  city: string;
  vehicle_type: string;
  fuel_type: string;
  payload_capacity_kg: number;
  volume_capacity_l: number;
  weight_utilisation_pct: number;
  volume_utilisation_pct: number;
  odometer_km: number;
  maintenance_due_in_km: number;
  safety_hold: boolean;
  hold_reason: string;
  status?: string;
  assigned_wave?: string;
  assigned_packages?: number;
}

export interface GovernanceLogItem {
  interaction_id: string;
  order_id: string;
  customer_id: string;
  timestamp: string;
  channel: string;
  template_type: string;
  delivery_status: string;
  customer_response: string;
  consent_status: 'OPT_IN' | 'OPT_OUT' | string;
  dpdp_compliance_flag: 'COMPLIANT' | 'CONSENT_OVERRIDE_ALERT' | string;
}

export interface ControlTowerSettings {
  targetFadrSlaPct: number;
  maxEtaWindowWidthMin: number;
  gpsStalenessThresholdSec: number;
  strictDpdpConsentOnly: boolean;
  geminiApiKey: string;
  defaultSenderEmail: string;
  defaultSenderPhone: string;
  webhookUrl: string;
}

export interface AuditTrailEntry {
  id: string;
  timestamp: string;
  operatorId: string;
  shipmentId: string;
  action:
    | 'WHATSAPP_SENT'
    | 'DIGIPIN_VERIFIED'
    | 'ATTEMPT_APPROVED'
    | 'RTO_ESCALATED'
    | 'ADDRESS_PATCHED'
    | 'SAFETY_HOLD_TOGGLED'
    | 'PII_UNMASK_VIEW'
    | 'PII_UNMASK_AUDIT'
    | 'WAVE_ASSIGNED'
    | 'SENT_REALTIME_ALERT'
    | 'BATCH_ALERTS_DISPATCHED'
    | 'CUSTOMER_CONFIRMED'
    | 'THRESHOLD_UPDATED'
    | 'TELEMETRICS_ALERT'
    | 'FEEDBACK_COLLECTED';
  details: string;
  hash: string;
}
