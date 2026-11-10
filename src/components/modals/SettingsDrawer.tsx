import React, { useState, useEffect } from 'react';
import {
  X,
  Settings,
  Target,
  Clock,
  Radio,
  Key,
  Shield,
  Save,
  RotateCcw,
  Sliders,
  CheckCircle2,
  ExternalLink,
  Mail,
  Phone
} from 'lucide-react';
import { ControlTowerSettings } from '../../types/dispatch';
import { AiAgentService } from '../../services/aiAgentService';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ControlTowerSettings;
  onSaveSettings: (newSettings: ControlTowerSettings) => void;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings
}) => {
  if (!isOpen) return null;

  const [form, setForm] = useState<ControlTowerSettings>(settings);
  const [apiKeyInput, setApiKeyInput] = useState<string>(
    AiAgentService.getApiKey() || settings.geminiApiKey || ''
  );
  const [isSavedToast, setIsSavedToast] = useState(false);

  useEffect(() => {
    setForm(settings);
    setApiKeyInput(AiAgentService.getApiKey() || settings.geminiApiKey || '');
  }, [settings, isOpen]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    AiAgentService.setApiKey(apiKeyInput);
    const updated: ControlTowerSettings = {
      ...form,
      geminiApiKey: apiKeyInput.trim()
    };
    onSaveSettings(updated);
    setIsSavedToast(true);
    setTimeout(() => {
      setIsSavedToast(false);
      onClose();
    }, 600);
  };

  const handleResetDefaults = () => {
    const defaults: ControlTowerSettings = {
      targetFadrSlaPct: 90.0,
      maxEtaWindowWidthMin: 45,
      gpsStalenessThresholdSec: 180,
      strictDpdpConsentOnly: true,
      geminiApiKey: '',
      defaultSenderEmail: 'dispatcher.ops@vayupulse.ai',
      defaultSenderPhone: '+91 9876540434',
      webhookUrl: 'https://api.vayupulse.ai/v1/dispatch-events'
    };
    setForm(defaults);
    setApiKeyInput('');
    AiAgentService.setApiKey('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-[#F8FAFC] h-full shadow-2xl flex flex-col border-l border-slate-200 transform transition-transform ease-out duration-300">
        {/* Header */}
        <div className="bg-[#0F172A] text-white p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-md">
              <Settings className="w-5 h-5 text-white animate-spin-slow" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold tracking-tight text-white">
                  Control Tower & Thresholds Settings
                </h2>
                <span className="bg-blue-500/20 text-blue-300 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border border-blue-400/30">
                  Global Policy
                </span>
              </div>
              <p className="text-[11px] text-slate-300">
                Configure dispatch SLA targets, automated guardrails & LLM endpoints
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Settings Body */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Section 1: SLA & Dispatch Targets */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Target className="w-4 h-4 text-blue-600" />
              <h3 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider">
                Operational SLA & Route Targets
              </h3>
            </div>

            {/* FADR Target Slider */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-bold text-slate-700">Target FADR SLA Threshold</span>
                <span className="font-mono font-extrabold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                  {form.targetFadrSlaPct.toFixed(1)}%
                </span>
              </div>
              <input
                type="range"
                min="75"
                max="98"
                step="0.5"
                value={form.targetFadrSlaPct}
                onChange={(e) =>
                  setForm({ ...form, targetFadrSlaPct: parseFloat(e.target.value) })
                }
                className="w-full accent-blue-600 cursor-pointer"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Updates target gauge tick lines across all 6 pilot hubs in real time.
              </p>
            </div>

            {/* Max ETA Window Width */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-500" />
                  <span>Max ETA Window</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    type="number"
                    min="15"
                    max="120"
                    step="5"
                    value={form.maxEtaWindowWidthMin}
                    onChange={(e) =>
                      setForm({ ...form, maxEtaWindowWidthMin: parseInt(e.target.value) || 45 })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                  <span className="absolute right-3 text-[11px] font-bold text-slate-400">min</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Radio className="w-3 h-3 text-slate-500" />
                  <span>GPS Staleness Alert</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    type="number"
                    min="30"
                    max="600"
                    step="30"
                    value={form.gpsStalenessThresholdSec}
                    onChange={(e) =>
                      setForm({ ...form, gpsStalenessThresholdSec: parseInt(e.target.value) || 180 })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                  <span className="absolute right-3 text-[11px] font-bold text-slate-400">sec</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Statutory DPDP Act 2023 Policy */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Shield className="w-4 h-4 text-emerald-600" />
              <h3 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider">
                Statutory DPDP Act 2023 Consent Rule
              </h3>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="font-bold text-xs text-slate-900">
                  Strict Consent Verification (Opt-In Only)
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Refuses automated WhatsApp outreach to customers with <code>OPT_OUT</code> status.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setForm({ ...form, strictDpdpConsentOnly: !form.strictDpdpConsentOnly })
                }
                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                  form.strictDpdpConsentOnly ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                    form.strictDpdpConsentOnly ? 'right-1' : 'left-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Section 3: AI & Gemini API Configuration */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-amber-500" />
                <h3 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider">
                  Google Gemini API Configuration
                </h3>
              </div>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1 underline"
              >
                <span>Get API Key</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Gemini API Key (Gemini 2.5 Flash):
              </label>
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="AIzaSy... (Saved to localStorage)"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono font-medium text-slate-900 focus:outline-none focus:border-amber-500"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Overrides environment variable for live session without requiring server restart.
              </p>
            </div>
          </div>

          {/* Section 4: Alert Channels & Sender Configuration */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Mail className="w-4 h-4 text-blue-600" />
              <h3 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider">
                Real-Time Alert Dispatch Settings
              </h3>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Mail className="w-3 h-3 text-slate-400" />
                  <span>Default Sender Email:</span>
                </label>
                <input
                  type="email"
                  value={form.defaultSenderEmail}
                  onChange={(e) => setForm({ ...form, defaultSenderEmail: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Phone className="w-3 h-3 text-slate-400" />
                  <span>Default Dispatch Phone / WhatsApp:</span>
                </label>
                <input
                  type="text"
                  value={form.defaultSenderPhone}
                  onChange={(e) => setForm({ ...form, defaultSenderPhone: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-2 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-full text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSavedToast ? 'Settings Applied!' : 'Save & Apply Policies'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

