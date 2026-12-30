/**
 * Module 9: Clarification Loop UI
 * Shows regeneration button, iteration history, readiness delta
 */

import { RefreshCw, TrendingUp, CheckCircle, AlertCircle } from 'lucide-react';
import { LoopIteration } from '../../features/clarification/loopTypes';
import { ClarificationResult } from '../../features/clarification/clarificationTypes';

interface ClarificationLoopProps {
  clarificationResult: ClarificationResult;
  iterationCount: number;
  iterations: LoopIteration[];
  isRegenerating: boolean;
  currentReadiness: number;
  onRegenerate: () => void;
}

export function ClarificationLoop({
  clarificationResult,
  iterationCount,
  iterations,
  isRegenerating,
  currentReadiness,
  onRegenerate,
}: ClarificationLoopProps) {
  const hasAnswers = clarificationResult.answeredCount > 0;
  const allBlockersAnswered =
    clarificationResult.blockerCount === 0 ||
    clarificationResult.answeredBlockerCount === clarificationResult.blockerCount;

  const lastIteration = iterations[iterations.length - 1];
  const readinessDelta =
    lastIteration
      ? lastIteration.readinessAfter - lastIteration.readinessBefore
      : 0;

  return (
    <div className="border border-blue-200 bg-blue-50 rounded-xl p-5 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-blue-900">Regenerate Brief</h3>
          <p className="text-sm text-blue-700 mt-0.5">
            Answer questions in Panel 7, then regenerate to update the brief,
            deliverables, and readiness score.
          </p>
        </div>

        <button
          onClick={onRegenerate}
          disabled={!hasAnswers || isRegenerating}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all shrink-0
            ${hasAnswers && !isRegenerating
              ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
        >
          <RefreshCw className={`w-4 h-4 ${isRegenerating ? 'animate-spin' : ''}`} />
          {isRegenerating ? 'Regenerating…' : 'Regenerate'}
        </button>
      </div>

      {/* Status chips */}
      <div className="flex flex-wrap gap-3 text-xs font-medium">
        <span className="flex items-center gap-1 text-blue-800">
          <TrendingUp className="w-3.5 h-3.5" />
          Current readiness: <strong>{currentReadiness}%</strong>
        </span>
        <span className="flex items-center gap-1 text-blue-800">
          Answers provided: <strong>{clarificationResult.answeredCount}/{clarificationResult.totalCount}</strong>
        </span>
        {clarificationResult.blockerCount > 0 && (
          <span className={`flex items-center gap-1 ${allBlockersAnswered ? 'text-green-700' : 'text-red-600'}`}>
            {allBlockersAnswered
              ? <CheckCircle className="w-3.5 h-3.5" />
              : <AlertCircle className="w-3.5 h-3.5" />}
            Blockers: {clarificationResult.answeredBlockerCount}/{clarificationResult.blockerCount} answered
          </span>
        )}
        {iterationCount > 0 && (
          <span className="text-blue-800">
            Loop iterations: <strong>{iterationCount}</strong>
          </span>
        )}
      </div>

      {/* Readiness delta after last regeneration */}
      {lastIteration && readinessDelta !== 0 && (
        <div className={`flex items-center gap-2 text-sm font-medium rounded-lg px-3 py-2 ${readinessDelta > 0 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
          <TrendingUp className="w-4 h-4" />
          Last regeneration: readiness {readinessDelta > 0 ? '+' : ''}{readinessDelta}%
          {lastIteration.newlyResolvedCategories.length > 0 && (
            <span className="ml-1 opacity-80">
              · Resolved: {lastIteration.newlyResolvedCategories.join(', ')}
            </span>
          )}
        </div>
      )}

      {/* Iteration history */}
      {iterations.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-blue-800 mb-2">Loop history</p>
          <div className="space-y-1.5">
            {iterations.map((it) => (
              <div
                key={it.iterationNumber}
                className="flex items-center justify-between text-xs text-blue-700 bg-white border border-blue-100 rounded-lg px-3 py-1.5"
              >
                <span>Iteration {it.iterationNumber}</span>
                <span>{it.answersApplied} answers applied</span>
                <span>
                  {it.readinessBefore}% → {it.readinessAfter}%
                  {it.readinessAfter > it.readinessBefore
                    ? <span className="text-green-600 ml-1">▲ +{it.readinessAfter - it.readinessBefore}%</span>
                    : it.readinessAfter < it.readinessBefore
                    ? <span className="text-red-500 ml-1">▼ {it.readinessAfter - it.readinessBefore}%</span>
                    : <span className="text-gray-400 ml-1">— no change</span>
                  }
                </span>
                <span className="text-blue-500">
                  {new Date(it.triggeredAt).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {!hasAnswers && (
        <p className="text-xs text-blue-600 italic">
          Answer at least one question in Panel 7 to enable regeneration.
        </p>
      )}
    </div>
  );
}
