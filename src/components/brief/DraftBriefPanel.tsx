import { useState } from 'react';
import { FileText, Download, Copy, CheckCircle, Save } from 'lucide-react';
import { useAnalysisStore } from '../../features/requirement-analysis/analysisStore';
import { useRequestStore } from '../../features/request-intake/requestStore';
import { usePersistenceStore } from '../../features/persistence/persistenceStore';
import { exportBriefAsMarkdown, exportBriefAsText } from '../../features/brief-generation/briefGenerationService';
import { exportSnapshot } from '../../features/persistence/exportService';

export function DraftBriefPanel() {
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const {
    draftBrief, briefWarnings, analysisComplete,
    deliverablesResult, clarificationResult, loopIterations,
    loopIterationCount, readinessPercentage, confirmedCount,
    unclearCount, missingCount, originalRequestText,
  } = useAnalysisStore();
  const { currentRequest } = useRequestStore();
  const { saveCurrentBrief } = usePersistenceStore();

  const handleCopyMarkdown = async () => {
    if (!draftBrief) return;
    await navigator.clipboard.writeText(exportBriefAsMarkdown(draftBrief));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!draftBrief || !deliverablesResult || !clarificationResult || !currentRequest) return;
    exportSnapshot({
      id: 'tmp',
      savedAt: new Date().toISOString(),
      projectTitle: draftBrief.projectTitle,
      originalRequestText: originalRequestText || currentRequest.originalText,
      readinessPercentage,
      confirmedCount,
      unclearCount,
      missingCount,
      loopIterationCount,
      brief: draftBrief,
      deliverablesResult,
      clarificationResult,
      loopIterations,
    }, 'markdown');
  };

  const handleSave = () => {
    if (!draftBrief || !currentRequest || !deliverablesResult || !clarificationResult) return;
    saveCurrentBrief({
      projectTitle: draftBrief.projectTitle,
      originalRequestText: originalRequestText || currentRequest.originalText,
      readinessPercentage,
      confirmedCount,
      unclearCount,
      missingCount,
      loopIterationCount,
      brief: draftBrief,
      deliverablesResult,
      clarificationResult,
      loopIterations,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-5 py-3 border-b border-gray-100 bg-gray-50/60">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-3.5 h-3.5 text-gray-500" />
            <span className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Draft Brief Preview</span>
          </div>

          {/* Action buttons */}
          {draftBrief && (
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleDownload}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600 transition-colors"
              >
                <Download className="w-3 h-3" /> Export PDF
              </button>
              <button
                onClick={handleCopyMarkdown}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600 transition-colors"
              >
                {copied ? <CheckCircle className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                {copied ? 'Copied!' : 'Copy Markdown'}
              </button>
              <button
                onClick={handleSave}
                className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  saved ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {saved ? <><CheckCircle className="w-3 h-3" /> Saved</> : <><Save className="w-3 h-3" /> Save Brief</>}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-5" style={{ maxHeight: 'calc(100vh - 220px)' }}>
        {!analysisComplete || !draftBrief ? (
          <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
              <FileText className="w-5 h-5 text-gray-400" />
            </div>
            <p className="text-sm font-medium text-gray-500">No brief generated yet</p>
            <p className="text-xs text-gray-400 max-w-xs">Analyze a request to generate a structured draft brief</p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Title + meta */}
            <div>
              <h2 className="text-lg font-bold text-gray-900 leading-tight">{draftBrief.projectTitle}</h2>
              <p className="text-xs text-gray-400 mt-1">
                Draft generated {new Date(draftBrief.generatedAt).toLocaleDateString()} ·{' '}
                {readinessPercentage}% Readiness · {draftBrief.sections.length} Section{draftBrief.sections.length !== 1 ? 's' : ''}
              </p>
            </div>

            {/* Warnings */}
            {briefWarnings.length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                {briefWarnings.map((w, i) => (
                  <p key={i} className="text-xs text-yellow-800">⚠ {w}</p>
                ))}
              </div>
            )}

            {/* Executive Summary */}
            <div>
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Executive Summary</h3>
              <p className="text-sm text-gray-700 leading-relaxed">{draftBrief.summary}</p>
            </div>

            {/* Sections */}
            {draftBrief.sections.map((section) => (
              <div key={section.id}>
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">{section.title}</h3>
                <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                  {section.content}
                </div>
              </div>
            ))}

            {/* Deliverables quick-list */}
            {deliverablesResult && deliverablesResult.deliverables.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Deliverables & Actions Checklist</h3>
                <div className="space-y-1.5">
                  {deliverablesResult.deliverables.map((d) => (
                    <div key={d.id} className="flex items-center gap-2 text-sm">
                      {d.status === 'confirmed'
                        ? <CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" />
                        : <span className="w-3.5 h-3.5 shrink-0 flex items-center justify-center">
                            <span className="w-2 h-2 rounded-full bg-orange-400" />
                          </span>
                      }
                      <span className={`flex-1 ${d.status === 'confirmed' ? 'text-gray-700' : 'text-gray-500'}`}>
                        {d.title}
                      </span>
                      {d.status === 'confirmed' ? (
                        <span className="text-[10px] font-semibold text-green-700 bg-green-50 border border-green-200 px-1.5 py-0.5 rounded">Confirmed</span>
                      ) : d.status === 'blocked' ? (
                        <span className="text-[10px] font-semibold text-red-600 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded">
                          {deliverablesResult.openDecisions.length > 0 ? '1 critical blocker' : 'Blocked'}
                        </span>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Next Steps */}
            {draftBrief.nextSteps.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Next Steps</h3>
                <ol className="space-y-1">
                  {draftBrief.nextSteps.map((step, i) => (
                    <li key={i} className="flex gap-2 text-sm text-gray-700">
                      <span className="text-blue-500 font-semibold shrink-0">{i + 1}.</span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
