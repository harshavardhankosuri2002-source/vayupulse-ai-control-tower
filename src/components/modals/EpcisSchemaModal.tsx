import React, { useState } from 'react';
import { X, Code2, Copy, Check, Download, BookOpen } from 'lucide-react';
import { KpiDictionaryItem } from '../../types/dispatch';

interface EpcisSchemaModalProps {
  kpiDictionary: KpiDictionaryItem[];
  isOpen: boolean;
  onClose: () => void;
}

export const EpcisSchemaModal: React.FC<EpcisSchemaModalProps> = ({ kpiDictionary, isOpen, onClose }) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'kpi' | 'epcis'>('kpi');
  const [copied, setCopied] = useState(false);

  const canonicalDocument = {
    '@context': [
      'https://ref.gs1.org/standards/epcis/2.0.0/epcis-context.jsonld',
      {
        digipin: 'https://schema.indiapost.gov.in/digipin/v1#',
        carrierSla: 'https://schema.vayupulse.ai/sla/v2#'
      }
    ],
    id: 'urn:uuid:india-last-mile-pilot-epcis-2026',
    type: 'EPCISDocument',
    schemaVersion: '2.0',
    creationDate: new Date().toISOString(),
    kpi_definitions_included: kpiDictionary.length,
    kpis: kpiDictionary
  };

  const jsonString = JSON.stringify(canonicalDocument, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([jsonString], { type: 'application/ld+json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kpi_dictionary_canonical_epcis_2.0_${new Date().toISOString().slice(0, 10)}.jsonld`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-modal w-full max-w-3xl overflow-hidden border border-zinc-200 flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="bg-[#0F172A] text-white px-6 py-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
              <Code2 className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base">Pilot KPI Dictionary & Canonical Schema</h3>
                <span className="bg-blue-600 text-white font-bold text-[10px] px-2 py-0.5 rounded-full">
                  GS1 EPCIS 2.0 / JSON-LD
                </span>
              </div>
              <p className="text-xs text-slate-300">
                18 Standardized Last-Mile Metrics & Core Business Vocabulary (CBV) definitions
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toolbar & Tab Switcher */}
        <div className="px-6 py-3 bg-zinc-50 border-b border-zinc-200 flex items-center justify-between shrink-0 text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('kpi')}
              className={`px-3 py-1.5 rounded-full font-bold transition-all cursor-pointer ${
                activeTab === 'kpi'
                  ? 'bg-plum text-white shadow-xs'
                  : 'bg-white border border-zinc-300 text-zinc-700 hover:bg-zinc-100'
              }`}
            >
              KPI Dictionary View ({kpiDictionary.length})
            </button>
            <button
              onClick={() => setActiveTab('epcis')}
              className={`px-3 py-1.5 rounded-full font-bold transition-all cursor-pointer ${
                activeTab === 'epcis'
                  ? 'bg-plum text-white shadow-xs'
                  : 'bg-white border border-zinc-300 text-zinc-700 hover:bg-zinc-100'
              }`}
            >
              Raw JSON-LD Schema
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-zinc-300 text-zinc-700 hover:bg-zinc-100 font-medium transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy JSON'}
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#18181B] text-white hover:bg-zinc-800 font-medium transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download .jsonld
            </button>
          </div>
        </div>

        {/* Body View */}
        {activeTab === 'kpi' ? (
          <div className="p-6 overflow-y-auto flex-1 space-y-3 divide-y divide-zinc-100">
            {kpiDictionary.map((kpi, idx) => (
              <div key={kpi.kpi} className="pt-3 first:pt-0 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm text-zinc-900">{idx + 1}. {kpi.kpi}</span>
                  <span className="text-[10px] font-mono font-bold bg-purple-50 text-plum px-2.5 py-0.5 rounded-full border border-purple-200">
                    {kpi.domain}
                  </span>
                </div>
                <p className="text-xs text-zinc-700 font-medium">{kpi.definition}</p>
                <div className="text-[11px] text-zinc-400 bg-zinc-50 p-2 rounded-lg border border-zinc-200/60 font-sans">
                  <strong>Measurement Note:</strong> {kpi.measurement_notes}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 bg-[#18181B] overflow-y-auto flex-1 font-mono text-xs text-zinc-200 leading-relaxed">
            <pre className="text-emerald-400 selection:bg-purple-900">
              <code>{jsonString}</code>
            </pre>
          </div>
        )}

        {/* Footer */}
        <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-200 flex items-center justify-between text-xs text-zinc-500 shrink-0">
          <span>Standards: GS1 EPCIS Release 2.0 & India Last-Mile Synthetic Benchmark v2</span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-white border border-zinc-300 hover:bg-zinc-100 rounded-full font-semibold text-zinc-800 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
