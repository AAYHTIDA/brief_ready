/**
 * Module 10: Save Brief Button
 * Saves current analysis snapshot to localStorage
 */

import { useState } from 'react';
import { Save, CheckCircle } from 'lucide-react';
import { usePersistenceStore } from '../../features/persistence/persistenceStore';
import { useAnalysisStore } from '../../features/requirement-analysis/analysisStore';
import { useRequestStore } from '../../features/request-intake/requestStore';

export function SaveBriefButton() {
  const [saved, setSaved] = useState(false);

  const { saveCurrentBrief } = usePersistenceStore();
  const {
    draftBrief,
    deliverablesResult,
    clarificationResult,
    loopIterations,
    loopIterationCount,
    readinessPercentage,
    confirmedCount,
    unclearCount,
    missingCount,
    originalRequestText,
  } = useAnalysisStore();
  const { currentRequest } = useRequestStore();

  const canSave = !!draftBrief && !!currentRequest;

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

  if (!canSave) return null;

  return (
    <button
      onClick={handleSave}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border transition-all
        ${saved
          ? 'bg-green-50 border-green-300 text-green-700'
          : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
        }`}
    >
      {saved ? (
        <><CheckCircle className="w-4 h-4" /> Saved!</>
      ) : (
        <><Save className="w-4 h-4" /> Save Brief</>
      )}
    </button>
  );
}
