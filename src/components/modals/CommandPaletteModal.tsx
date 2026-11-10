import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  X,
  Sparkles,
  Send,
  Radio,
  Layers,
  Settings,
  ShieldCheck,
  ShieldAlert,
  Play,
  FileSpreadsheet,
  Truck,
  MapPin,
  ArrowRight,
  Command
} from 'lucide-react';
import {
  NdrQueueItem,
  AddressWorkbenchItem,
  FleetReadinessItem
} from '../../types/dispatch';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  ndrQueue: NdrQueueItem[];
  addressWorkbench: AddressWorkbenchItem[];
  fleet: FleetReadinessItem[];
  piiMasked: boolean;
  onTogglePiiMask: () => void;
  onOpenAiAgent: () => void;
  onOpenRealtimeAlert: (order?: NdrQueueItem) => void;
  onOpenBatchAlert: () => void;
  onOpenLiveTelemetry: () => void;
  onOpenSettings: () => void;
  onRunSimulation: () => void;
  onExportCsv: () => void;
  onSelectOrder: (order: NdrQueueItem) => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  ndrQueue,
  addressWorkbench,
  fleet,
  piiMasked,
  onTogglePiiMask,
  onOpenAiAgent,
  onOpenRealtimeAlert,
  onOpenBatchAlert,
  onOpenLiveTelemetry,
  onOpenSettings,
  onRunSimulation,
  onExportCsv,
  onSelectOrder
}) => {
  if (!isOpen) return null;

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    setQuery('');
    setSelectedIndex(0);
  }, [isOpen]);

  // Quick Action items
  const quickActions = [
    {
      id: 'ai-copilot',
      title: 'Ask VayuPulse AI Co-Pilot',
      category: 'AI Agent',
      icon: Sparkles,
      iconColor: 'text-amber-500',
      action: () => {
        onClose();
        onOpenAiAgent();
      }
    },
    {
      id: 'quick-alert',
      title: 'Send Real-Time Dispatch Alert (WhatsApp / Email)',
      category: 'Dispatch Action',
      icon: Send,
      iconColor: 'text-emerald-500',
      action: () => {
        onClose();
        onOpenRealtimeAlert();
      }
    },
    {
      id: 'batch-alert',
      title: 'Open Multi-Order Batch Dispatch Matrix',
      category: 'Batch Operations',
      icon: Layers,
      iconColor: 'text-blue-500',
      action: () => {
        onClose();
        onOpenBatchAlert();
      }
    },
    {
      id: 'telemetry',
      title: 'View Live Telemetry Feed & GS1 EPCIS Stream',
      category: 'Telemetry',
      icon: Radio,
      iconColor: 'text-emerald-400',
      action: () => {
        onClose();
        onOpenLiveTelemetry();
      }
    },
    {
      id: 'toggle-dpdp',
      title: piiMasked ? 'Unmask Customer PII (Audited under DPDP Act)' : 'Enforce DPDP PII Masking',
      category: 'Compliance',
      icon: piiMasked ? ShieldAlert : ShieldCheck,
      iconColor: piiMasked ? 'text-rose-500' : 'text-emerald-600',
      action: () => {
        onTogglePiiMask();
        onClose();
      }
    },
    {
      id: 'run-sim',
      title: 'Run Real-Time Autonomous Wave Simulation',
      category: 'Engine',
      icon: Play,
      iconColor: 'text-amber-500',
      action: () => {
        onClose();
        onRunSimulation();
      }
    },
    {
      id: 'settings',
      title: 'Open Control Tower & SLA Threshold Settings',
      category: 'System',
      icon: Settings,
      iconColor: 'text-slate-500',
      action: () => {
        onClose();
        onOpenSettings();
      }
    },
    {
      id: 'export-csv',
      title: 'Export NDR Queue Data to CSV',
      category: 'Reporting',
      icon: FileSpreadsheet,
      iconColor: 'text-emerald-600',
      action: () => {
        onClose();
        onExportCsv();
      }
    }
  ];

  // Matching records based on query
  const trimmed = query.trim().toLowerCase();

  const filteredActions = quickActions.filter((a) =>
    a.title.toLowerCase().includes(trimmed) || a.category.toLowerCase().includes(trimmed)
  );

  const matchedOrders = trimmed
    ? ndrQueue.filter(
        (o) =>
          o.order_id.toLowerCase().includes(trimmed) ||
          o.ndr_case_id.toLowerCase().includes(trimmed) ||
          o.digipin.toLowerCase().includes(trimmed) ||
          o.locality.toLowerCase().includes(trimmed) ||
          o.pin_code.includes(trimmed) ||
          o.carrier_code.toLowerCase().includes(trimmed)
      ).slice(0, 5)
    : [];

  const matchedVehicles = trimmed
    ? fleet.filter(
        (v) =>
          v.vehicle_id.toLowerCase().includes(trimmed) ||
          v.vehicle_type.toLowerCase().includes(trimmed) ||
          v.city.toLowerCase().includes(trimmed)
      ).slice(0, 3)
    : [];

  // Combine items for keyboard navigation
  const totalItemsCount = filteredActions.length + matchedOrders.length + matchedVehicles.length;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (totalItemsCount || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + totalItemsCount) % (totalItemsCount || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      // Execute selected item
      if (selectedIndex < filteredActions.length) {
        filteredActions[selectedIndex].action();
      } else if (selectedIndex < filteredActions.length + matchedOrders.length) {
        const orderIndex = selectedIndex - filteredActions.length;
        onSelectOrder(matchedOrders[orderIndex]);
        onClose();
      } else {
        onOpenLiveTelemetry();
        onClose();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-150"
        onKeyDown={handleKeyDown}
      >
        {/* Search Header */}
        <div className="p-4 px-5 border-b border-slate-200 flex items-center gap-3 bg-slate-50/50">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Type a command, Order ID, DIGIPIN, or Vehicle..."
            className="w-full bg-transparent text-sm font-medium text-slate-900 outline-none placeholder-slate-400"
          />
          <kbd className="text-[10px] font-mono bg-white border border-slate-200 text-slate-500 px-2 py-0.5 rounded shadow-2xs font-bold shrink-0">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="overflow-y-auto p-3 space-y-4 flex-1">
          {/* 1. Quick Actions */}
          {filteredActions.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Quick Actions
              </div>
              <div className="space-y-1 mt-1">
                {filteredActions.map((item, idx) => {
                  const Icon = item.icon;
                  const isSelected = selectedIndex === idx;

                  return (
                    <button
                      key={item.id}
                      onClick={item.action}
                      className={`w-full text-left px-3.5 py-2.5 rounded-2xl flex items-center justify-between text-xs transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'hover:bg-slate-100 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 ${isSelected ? 'text-white' : item.iconColor}`} />
                        <span className="font-semibold">{item.title}</span>
                      </div>
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                          isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {item.category}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. Matched Orders */}
          {matchedOrders.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Matching Shipments & Exceptions ({matchedOrders.length})
              </div>
              <div className="space-y-1 mt-1">
                {matchedOrders.map((order, oIdx) => {
                  const itemIndex = filteredActions.length + oIdx;
                  const isSelected = selectedIndex === itemIndex;

                  return (
                    <button
                      key={order.order_id}
                      onClick={() => {
                        onSelectOrder(order);
                        onClose();
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-2xl flex items-center justify-between text-xs transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'hover:bg-slate-100 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-3 font-mono">
                        <span className="font-bold">{order.order_id}</span>
                        <span className={`text-[11px] font-sans ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                          {order.locality} ({order.pin_code})
                        </span>
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                            isSelected ? 'bg-white/20 text-white' : 'bg-blue-50 text-blue-700'
                          }`}
                        >
                          {order.digipin}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isSelected ? 'bg-white/20 text-white' : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {order.ndr_reason_code}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Matched Vehicles */}
          {matchedVehicles.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Matching Fleet Vehicles ({matchedVehicles.length})
              </div>
              <div className="space-y-1 mt-1">
                {matchedVehicles.map((veh, vIdx) => {
                  const itemIndex = filteredActions.length + matchedOrders.length + vIdx;
                  const isSelected = selectedIndex === itemIndex;

                  return (
                    <button
                      key={veh.vehicle_id}
                      onClick={() => {
                        onOpenLiveTelemetry();
                        onClose();
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-2xl flex items-center justify-between text-xs transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'hover:bg-slate-100 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Truck className="w-4 h-4" />
                        <span className="font-mono font-bold">{veh.vehicle_id}</span>
                        <span className={isSelected ? 'text-blue-100' : 'text-slate-500'}>
                          {veh.vehicle_type} • {veh.city} ({veh.fuel_type})
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          veh.safety_hold
                            ? 'bg-rose-100 text-rose-800'
                            : isSelected
                            ? 'bg-white/20 text-white'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {veh.safety_hold ? 'Safety Hold' : 'Active'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {totalItemsCount === 0 && (
            <div className="p-8 text-center text-xs text-slate-400">
              No actions or records match <span className="font-bold text-slate-600">"{query}"</span>
            </div>
          )}
        </div>

        {/* Footer shortcuts helper */}
        <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span><kbd className="font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-slate-200">↑↓</kbd> Navigate</span>
            <span><kbd className="font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-slate-200">↵</kbd> Select</span>
            <span><kbd className="font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-slate-200">ESC</kbd> Close</span>
          </div>
          <span className="font-mono text-[10px] text-slate-400">VayuPulse AI Control Tower</span>
        </div>
      </div>
    </div>
  );
};
