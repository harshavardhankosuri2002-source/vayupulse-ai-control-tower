import React, { useState, useEffect, useRef } from 'react';
import {
  MapPin,
  Truck,
  Layers,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Navigation,
  Compass,
  AlertTriangle,
  CheckCircle2,
  PhoneCall,
  Send,
  Sparkles,
  ShieldAlert,
  Battery,
  Info,
  RotateCcw
} from 'lucide-react';
import { NdrQueueItem, FleetReadinessItem, AddressWorkbenchItem } from '../types/dispatch';

interface GeospatialMapViewProps {
  selectedHubId: string;
  ndrQueue: NdrQueueItem[];
  fleet: FleetReadinessItem[];
  addressWorkbench: AddressWorkbenchItem[];
  onOpenVoiceCall: (order: NdrQueueItem) => void;
  onOpenDigipin: (order: NdrQueueItem) => void;
  onOpenRealtimeAlert: (order: NdrQueueItem) => void;
}

// Hub geo-center definitions & landmark clusters
const HUB_COORDINATES: Record<string, { name: string; city: string; lat: number; lng: number; scale: number }> = {
  'HUB-HYD': { name: 'Hyderabad Core Hub (HYD-04)', city: 'Hyderabad', lat: 17.4435, lng: 78.3772, scale: 1 },
  'HUB-BEN': { name: 'Bengaluru East Hub (BLR-02)', city: 'Bengaluru', lat: 12.9352, lng: 77.6245, scale: 1 },
  'HUB-MUM': { name: 'Mumbai West Hub (MUM-01)', city: 'Mumbai', lat: 19.1136, lng: 72.8697, scale: 1 },
  'HUB-CHE': { name: 'Chennai South Hub (CHE-03)', city: 'Chennai', lat: 12.9754, lng: 80.2206, scale: 1 },
  'HUB-DEL': { name: 'Delhi NCR Hub (DEL-01)', city: 'Delhi', lat: 28.5355, lng: 77.2090, scale: 1 },
  'HUB-PUN': { name: 'Pune Central Hub (PUN-02)', city: 'Pune', lat: 18.5590, lng: 73.7868, scale: 1 },
  ALL: { name: 'National Pilot Network (All 6 Hubs)', city: 'Hyderabad', lat: 17.4435, lng: 78.3772, scale: 0.85 }
};

// Realistic landmark corridors for rendering street geometry
const HUB_CORRIDORS: Record<string, Array<{ name: string; x1: number; y1: number; x2: number; y2: number }>> = {
  'HUB-HYD': [
    { name: 'Hitec City Main Corridor', x1: 80, y1: 180, x2: 720, y2: 190 },
    { name: 'Madhapur - Jubilee Hills Express', x1: 220, y1: 60, x2: 240, y2: 440 },
    { name: 'Gachibowli Financial Arterial', x1: 120, y1: 340, x2: 680, y2: 360 },
    { name: 'Begumpet Airport Link', x1: 480, y1: 80, x2: 500, y2: 460 },
    { name: 'Kondapur Ring Road', x1: 140, y1: 100, x2: 650, y2: 420 }
  ],
  'HUB-BEN': [
    { name: 'Outer Ring Road (ORR)', x1: 90, y1: 160, x2: 710, y2: 170 },
    { name: 'Bellandur - Sarjapur Connector', x1: 260, y1: 70, x2: 280, y2: 430 },
    { name: 'Indiranagar 100ft Road', x1: 140, y1: 320, x2: 660, y2: 340 },
    { name: 'Whitefield ITPL Corridor', x1: 520, y1: 90, x2: 540, y2: 450 }
  ]
};

export const GeospatialMapView: React.FC<GeospatialMapViewProps> = ({
  selectedHubId,
  ndrQueue,
  fleet,
  addressWorkbench,
  onOpenVoiceCall,
  onOpenDigipin,
  onOpenRealtimeAlert
}) => {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [showDigipinGrid, setShowDigipinGrid] = useState(true);
  const [showVehicles, setShowVehicles] = useState(true);
  const [showExceptions, setShowExceptions] = useState(true);
  const [showGeofences, setShowGeofences] = useState(true);

  // Selected item popover state
  const [selectedPin, setSelectedPin] = useState<NdrQueueItem | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<FleetReadinessItem | null>(null);

  // Animated vehicle breadcrumb simulation state
  const [vehicleOffsets, setVehicleOffsets] = useState<Record<string, { x: number; y: number; speed: number }>>({
    VEH0001: { x: 0, y: 0, speed: 34 },
    VEH0002: { x: 0, y: 0, speed: 28 },
    VEH0003: { x: 0, y: 0, speed: 0 }, // Held
    VEH0004: { x: 0, y: 0, speed: 0 }, // Held
    VEH0005: { x: 0, y: 0, speed: 31 },
    VEH0006: { x: 0, y: 0, speed: 26 }
  });

  // Animate vehicle positions across corridor
  useEffect(() => {
    const interval = setInterval(() => {
      setVehicleOffsets((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((id) => {
          if (id === 'VEH0003' || id === 'VEH0004') return; // Safety holds don't move
          next[id] = {
            ...next[id],
            x: (next[id].x + (Math.random() * 4 - 2)) % 40,
            y: (next[id].y + (Math.random() * 4 - 2)) % 40,
            speed: Math.floor(Math.random() * 12) + 24
          };
        });
        return next;
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const activeHubMeta = HUB_COORDINATES[selectedHubId] || HUB_COORDINATES['HUB-HYD'];
  const corridors = HUB_CORRIDORS[selectedHubId] || HUB_CORRIDORS['HUB-HYD'];

  // Filter exceptions for this hub
  const displayedExceptions =
    selectedHubId === 'ALL'
      ? ndrQueue.slice(0, 14)
      : ndrQueue.filter((n) => n.hub_id === selectedHubId).slice(0, 14);

  // Generate deterministic coordinates for exception pins
  const getExceptionCoords = (orderId: string, idx: number) => {
    // Spread pins along realistic corridor nodes
    const basePositions = [
      { x: 230, y: 175 },
      { x: 380, y: 190 },
      { x: 490, y: 220 },
      { x: 250, y: 310 },
      { x: 320, y: 270 },
      { x: 440, y: 340 },
      { x: 580, y: 180 },
      { x: 620, y: 290 },
      { x: 190, y: 220 },
      { x: 510, y: 380 },
      { x: 360, y: 110 },
      { x: 410, y: 410 }
    ];
    const pos = basePositions[idx % basePositions.length];
    const hash = (orderId.charCodeAt(orderId.length - 1) % 15) - 7;
    return {
      x: pos.x + hash * 2,
      y: pos.y + hash * 2
    };
  };

  // Fleet vehicle coordinates
  const vehicleBasePositions: Record<string, { x: number; y: number; corridor: string }> = {
    VEH0001: { x: 310, y: 185, corridor: 'Hitec City Corridor' },
    VEH0002: { x: 245, y: 240, corridor: 'Madhapur Express' },
    VEH0003: { x: 485, y: 140, corridor: 'Depot (Safety Hold)' },
    VEH0004: { x: 495, y: 155, corridor: 'Depot (Maintenance Hold)' },
    VEH0005: { x: 420, y: 350, corridor: 'Gachibowli Arterial' },
    VEH0006: { x: 610, y: 260, corridor: 'Kondapur Ring' }
  };

  const handleZoomIn = () => setZoomLevel((z) => Math.min(z + 0.25, 2.0));
  const handleZoomOut = () => setZoomLevel((z) => Math.max(z - 0.25, 0.75));
  const handleResetZoom = () => setZoomLevel(1);

  return (
    <div className="bg-white rounded-[28px] border border-[#E2E8F0] shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-hidden flex flex-col h-[700px] relative">
      {/* Top Map Control Bar */}
      <div className="p-4 px-5 bg-[#0F172A] text-white flex flex-wrap items-center justify-between gap-3 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400">
            <Compass className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-extrabold tracking-tight">
                Geospatial DIGIPIN Grid &amp; Fleet Telematics Map
              </h3>
              <span className="bg-blue-500/20 text-blue-300 border border-blue-400/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                {activeHubMeta.city} Hub
              </span>
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                Live GPS
              </span>
            </div>
            <p className="text-xs text-slate-400">
              4m x 4m postal grid cells, delivery entrance geofences, and live vehicle breadcrumbs
            </p>
          </div>
        </div>

        {/* Map Layers Toggles */}
        <div className="flex items-center gap-2 bg-slate-800/80 p-1.5 rounded-full border border-slate-700 text-xs">
          <button
            onClick={() => setShowDigipinGrid(!showDigipinGrid)}
            className={`px-3 py-1 rounded-full font-bold transition-all cursor-pointer ${
              showDigipinGrid
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            4m DIGIPIN Cells
          </button>
          <button
            onClick={() => setShowVehicles(!showVehicles)}
            className={`px-3 py-1 rounded-full font-bold transition-all cursor-pointer ${
              showVehicles
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Fleet Telematics ({fleet.length})
          </button>
          <button
            onClick={() => setShowExceptions(!showExceptions)}
            className={`px-3 py-1 rounded-full font-bold transition-all cursor-pointer ${
              showExceptions
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            NDRs ({displayedExceptions.length})
          </button>
        </div>
      </div>

      {/* Main Interactive Map Canvas */}
      <div className="flex-1 bg-[#090D16] relative overflow-hidden flex items-center justify-center select-none">
        {/* Floating Zoom & Pan Controls */}
        <div className="absolute top-4 right-4 z-20 flex flex-col gap-1.5 bg-[#0F172A]/90 backdrop-blur-md p-1.5 rounded-2xl border border-slate-700 shadow-xl">
          <button
            onClick={handleZoomIn}
            title="Zoom In"
            className="w-8 h-8 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            title="Zoom Out"
            className="w-8 h-8 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetZoom}
            title="Reset View"
            className="w-8 h-8 rounded-xl hover:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Floating Map Legend */}
        <div className="absolute bottom-4 left-4 z-20 bg-[#0F172A]/90 backdrop-blur-md p-3 rounded-2xl border border-slate-700 shadow-xl text-xs text-white max-w-xs space-y-2">
          <div className="font-extrabold text-[11px] uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-blue-400" />
            <span>Map Legend &amp; Geofences</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-xs" />
              <span>Unreachable / Absent</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-xs" />
              <span>Incomplete Address</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-400 shadow-xs" />
              <span>Gated Restricted</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-xs" />
              <span>Active Van / EV</span>
            </span>
          </div>
        </div>

        {/* SVG Geospatial Engine */}
        <div
          className="w-full h-full flex items-center justify-center transition-transform duration-300"
          style={{ transform: `scale(${zoomLevel})` }}
        >
          <svg
            viewBox="0 0 800 500"
            className="w-full h-full max-w-[900px] max-h-[550px] overflow-visible"
          >
            <defs>
              {/* Subtle Grid pattern for 4m x 4m DIGIPIN cells */}
              <pattern id="digipinGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(37, 99, 235, 0.12)" strokeWidth="0.8" />
              </pattern>
              <radialGradient id="hubGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#2563EB" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Base Background Rect */}
            <rect width="800" height="500" fill="#090D16" />

            {/* Hub Central Glow */}
            <circle cx="400" cy="250" r="320" fill="url(#hubGlow)" pointerEvents="none" />

            {/* 4m x 4m DIGIPIN Micro-Grid Layer */}
            {showDigipinGrid && (
              <rect width="800" height="500" fill="url(#digipinGrid)" pointerEvents="none" />
            )}

            {/* Street / Delivery Corridors Vector Lines */}
            {corridors.map((cor, i) => (
              <g key={i}>
                {/* Glow under road */}
                <line
                  x1={cor.x1}
                  y1={cor.y1}
                  x2={cor.x2}
                  y2={cor.y2}
                  stroke="#1E293B"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                {/* Main Arterial Road */}
                <line
                  x1={cor.x1}
                  y1={cor.y1}
                  x2={cor.x2}
                  y2={cor.y2}
                  stroke="#334155"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                {/* Center lane dashes */}
                <line
                  x1={cor.x1}
                  y1={cor.y1}
                  x2={cor.x2}
                  y2={cor.y2}
                  stroke="#64748B"
                  strokeWidth="1"
                  strokeDasharray="6,8"
                />
              </g>
            ))}

            {/* Delivery Geofences (25m Radius Circles) */}
            {showGeofences &&
              displayedExceptions.map((ex, idx) => {
                const c = getExceptionCoords(ex.order_id, idx);
                return (
                  <circle
                    key={`geo-${ex.order_id}`}
                    cx={c.x}
                    cy={c.y}
                    r="28"
                    fill="rgba(37, 99, 235, 0.06)"
                    stroke="rgba(37, 99, 235, 0.3)"
                    strokeWidth="1"
                    strokeDasharray="3,3"
                    className="animate-pulse"
                  />
                );
              })}

            {/* Central Hub Mother Facility Landmark */}
            <g transform="translate(390, 240)">
              <circle cx="10" cy="10" r="22" fill="#0F172A" stroke="#3B82F6" strokeWidth="2.5" />
              <rect x="2" y="2" width="16" height="16" rx="4" fill="#2563EB" />
              <text x="10" y="38" textAnchor="middle" fill="#94A3B8" fontSize="10" fontWeight="bold">
                {activeHubMeta.city} Core Hub
              </text>
            </g>

            {/* Fleet Vehicle Markers & Animated Breadcrumbs */}
            {showVehicles &&
              fleet.map((veh) => {
                const base = vehicleBasePositions[veh.vehicle_id] || { x: 350, y: 250, corridor: 'Local' };
                const offset = vehicleOffsets[veh.vehicle_id] || { x: 0, y: 0, speed: 28 };
                const cx = base.x + offset.x;
                const cy = base.y + offset.y;
                const isHold = veh.safety_hold;

                return (
                  <g
                    key={veh.vehicle_id}
                    transform={`translate(${cx}, ${cy})`}
                    onClick={() => {
                      setSelectedVehicle(veh);
                      setSelectedPin(null);
                    }}
                    className="cursor-pointer group"
                  >
                    {/* Ripple animation for active vehicle */}
                    {!isHold && (
                      <circle cx="0" cy="0" r="14" fill="none" stroke="#10B981" strokeWidth="1.5" className="animate-ping opacity-60" />
                    )}
                    <circle
                      cx="0"
                      cy="0"
                      r="10"
                      fill={isHold ? '#E11D48' : '#10B981'}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      className="shadow-lg"
                    />
                    <text
                      x="0"
                      y="-14"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="9"
                      fontWeight="bold"
                      className="font-mono bg-black/60"
                    >
                      {veh.vehicle_id} ({offset.speed}km/h)
                    </text>
                  </g>
                );
              })}

            {/* Exception Pins (Categorized by Reason Code) */}
            {showExceptions &&
              displayedExceptions.map((item, idx) => {
                const c = getExceptionCoords(item.order_id, idx);
                let pinColor = '#F59E0B'; // Amber default for address
                if (item.ndr_reason_code.startsWith('CUST')) pinColor = '#E11D48'; // Rose for unreachable/absent
                if (item.ndr_reason_code.startsWith('ACCESS')) pinColor = '#A855F7'; // Purple for gated entry
                if (item.ndr_reason_code.startsWith('ROUTE')) pinColor = '#3B82F6'; // Blue

                return (
                  <g
                    key={item.ndr_case_id}
                    transform={`translate(${c.x}, ${c.y})`}
                    onClick={() => {
                      setSelectedPin(item);
                      setSelectedVehicle(null);
                    }}
                    className="cursor-pointer group"
                  >
                    {/* DIGIPIN Cell Bounds Tooltip on hover */}
                    <rect
                      x="-12"
                      y="-12"
                      width="24"
                      height="24"
                      fill="none"
                      stroke={pinColor}
                      strokeWidth="1"
                      strokeDasharray="2,2"
                      opacity="0.6"
                      className="group-hover:opacity-100 group-hover:scale-125 transition-all"
                    />
                    {/* Pin Circle */}
                    <circle
                      cx="0"
                      cy="0"
                      r="7"
                      fill={pinColor}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      className="group-hover:scale-125 transition-transform"
                    />
                    <text
                      x="0"
                      y="16"
                      textAnchor="middle"
                      fill="#CBD5E1"
                      fontSize="8"
                      fontWeight="bold"
                      className="font-mono"
                    >
                      {item.order_id}
                    </text>
                  </g>
                );
              })}
          </svg>
        </div>

        {/* Selected Exception Popover Card */}
        {selectedPin && (
          <div className="absolute top-4 left-4 z-30 w-80 bg-white rounded-2xl border border-slate-200 shadow-2xl p-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-xs text-slate-900 font-mono">
                    {selectedPin.order_id}
                  </span>
                  <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-1.5 py-0.2 rounded font-mono">
                    {selectedPin.carrier_code}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {selectedPin.locality} ({selectedPin.pin_code})
                </div>
              </div>
              <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                {selectedPin.ndr_reason_code}
              </span>
            </div>

            <div className="mt-2.5 p-2 bg-slate-50 rounded-xl space-y-1 text-xs">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">DIGIPIN Cell:</span>
                <span className="font-mono font-bold text-blue-700">{selectedPin.digipin}</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Geofence Accuracy:</span>
                <span className="font-semibold text-emerald-700">4m x 4m Validated</span>
              </div>
              <div className="text-[10px] text-slate-600 truncate mt-1">
                <strong>Landmark:</strong> {selectedPin.landmark}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-1.5">
              <button
                type="button"
                onClick={() => onOpenVoiceCall(selectedPin)}
                className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                title="Call receiver's mobile number and take feedback"
              >
                <PhoneCall className="w-3 h-3" />
                <span>Call & Feedback</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenRealtimeAlert(selectedPin)}
                className="py-1.5 px-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
              >
                <Send className="w-3 h-3" />
                <span>Alert</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenDigipin(selectedPin)}
                className="py-1.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
              >
                <Navigation className="w-3 h-3 text-amber-500" />
                <span>Vector</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedPin(null)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Selected Vehicle Popover Card */}
        {selectedVehicle && (
          <div className="absolute top-4 left-4 z-30 w-80 bg-white rounded-2xl border border-slate-200 shadow-2xl p-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm text-slate-900 font-mono">
                    {selectedVehicle.vehicle_id}
                  </span>
                  <span className="text-xs text-slate-500">{selectedVehicle.vehicle_type}</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {selectedVehicle.city} Hub • Odo: {selectedVehicle.odometer_km.toLocaleString()} km
                </div>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  selectedVehicle.safety_hold
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {selectedVehicle.safety_hold ? 'Safety Hold' : 'In Transit'}
              </span>
            </div>

            {selectedVehicle.safety_hold ? (
              <div className="mt-2.5 p-2 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900">
                <strong>Hold Reason:</strong> {selectedVehicle.hold_reason}
              </div>
            ) : (
              <div className="mt-2.5 p-2 bg-slate-50 rounded-xl space-y-1 text-xs">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">Weight Utilisation:</span>
                  <span className="font-mono font-bold text-slate-800">{selectedVehicle.weight_utilisation_pct}%</span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">Volume Utilisation:</span>
                  <span className="font-mono font-bold text-slate-800">{selectedVehicle.volume_utilisation_pct}%</span>
                </div>
              </div>
            )}

            <div className="mt-3 pt-2 text-right">
              <button
                type="button"
                onClick={() => setSelectedVehicle(null)}
                className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer font-bold px-2 py-1"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

