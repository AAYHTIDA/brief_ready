import { useState } from 'react';
import { CheckCircle, HelpCircle, AlertTriangle, ClipboardList, MessageCircle, Search } from 'lucide-react';
import { useAnalysisStore } from '../../features/requirement-analysis/analysisStore';
import { RequirementList } from './RequirementList';
import { DeliverablesChecklist } from '../deliverables/DeliverablesChecklist';
import { ClarificationQuestions } from '../clarification/ClarificationQuestions';

type Tab = 'breakdown' | 'deliverables' | 'questions';

export function AnalysisResultsPanel() {
  const [activeTab, setActiveTab] = useState<Tab>('breakdown');

  const {
    analysisComplete,
    requirements,
    confirmedCount,
    unclearCount,
    missingCount,
    validationResults,
    deliverablesResult,
    clarificationResult,
    setClarificationResult,
  } = useAnalysisStore();

  const confirmed = requirements.filter(r => r.status === 'CONFIRMED');
  const unclear = requirements.filter(r => r.status === 'UNCLEAR');
  const missing = requirements.filter(r => r.status === 'MISSING');

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: 'breakdown', label: `Breakdown (${confirmedCount + unclearCount + missingCount})` },
    { key: 'deliverables', label: 'Deliverables' },
    { key: 'questions', label: 'Clarify' },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-5 pt-4 pb-0 border-b border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-gray-500" />
            <span className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Analysis Results</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1">
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`px-3 py-2 text-xs font-semibold rounded-t-lg border-b-2 transition-colors ${
                activeTab === t.key
                  ? 'border-blue-600 text-blue-600 bg-blue-50/50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4" style={{ maxHeight: 'calc(100vh - 260px)' }}>
        {!analysisComplete ? (
          <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
              <Search className="w-5 h-5 text-gray-400" />
            </div>
            <p className="text-sm font-medium text-gray-500">No analysis yet</p>
            <p className="text-xs text-gray-400 max-w-xs">Paste a client request and click Analyze Request</p>
          </div>
        ) : activeTab === 'breakdown' ? (
          <div className="space-y-5">
            {/* Confirmed */}
            <section>
              <div className="flex items-center gap-2 mb-2.5">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span className="text-xs font-bold text-green-700 uppercase tracking-wider">
                  Confirmed Requirements ({confirmedCount})
                </span>
              </div>
              <div className="space-y-1.5">
                <RequirementList requirements={confirmed} validationResults={validationResults} emptyMessage="None found" compact />
              </div>
            </section>

            {/* Unclear */}
            {unclear.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-2.5">
                  <HelpCircle className="w-4 h-4 text-yellow-500" />
                  <span className="text-xs font-bold text-yellow-700 uppercase tracking-wider">
                    Unclear Requirements ({unclearCount})
                  </span>
                </div>
                <RequirementList requirements={unclear} validationResults={validationResults} emptyMessage="None" compact />
              </section>
            )}

            {/* Missing */}
            {missing.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-2.5">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                  <span className="text-xs font-bold text-red-700 uppercase tracking-wider">
                    Missing Information ({missingCount})
                  </span>
                </div>
                <RequirementList requirements={missing} validationResults={validationResults} emptyMessage="None" compact />
              </section>
            )}
          </div>
        ) : activeTab === 'deliverables' ? (
          deliverablesResult ? (
            <DeliverablesChecklist result={deliverablesResult} />
          ) : (
            <p className="text-sm text-gray-400 text-center py-10">No deliverables yet</p>
          )
        ) : (
          clarificationResult ? (
            <ClarificationQuestions result={clarificationResult} onUpdate={setClarificationResult} />
          ) : (
            <p className="text-sm text-gray-400 text-center py-10">No questions yet</p>
          )
        )}
      </div>
    </div>
  );
}
