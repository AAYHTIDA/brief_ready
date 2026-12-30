import React from 'react';
import { TrendingUp, AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react';
import { ReadinessScore } from '../../features/gap-analysis/gapTypes';

interface ReadinessIndicatorProps {
  readinessScore: ReadinessScore;
  confirmedCount: number;
  unclearCount: number;
  missingCount: number;
  invalidCount: number;
}

export function ReadinessIndicator({
  readinessScore,
  confirmedCount,
  unclearCount,
  missingCount,
  invalidCount,
}: ReadinessIndicatorProps) {
  const { percentage, level, hasCriticalBlockers, criticalBlockerCount } = readinessScore;

  // Determine color based on readiness level
  const getColorClasses = () => {
    if (percentage >= 90) return 'text-green-600 bg-green-100';
    if (percentage >= 70) return 'text-blue-600 bg-blue-100';
    if (percentage >= 40) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getProgressBarColor = () => {
    if (percentage >= 90) return 'bg-green-600';
    if (percentage >= 70) return 'bg-blue-600';
    if (percentage >= 40) return 'bg-yellow-600';
    return 'bg-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Readiness Score Circle */}
      <div className="flex items-center justify-center">
        <div className={`relative w-32 h-32 rounded-full ${getColorClasses()} flex items-center justify-center`}>
          <div className="text-center">
            <div className="text-3xl font-bold">{percentage}%</div>
            <div className="text-xs font-medium">Ready</div>
          </div>
        </div>
      </div>

      {/* Readiness Level */}
      <div className="text-center">
        <p className="text-lg font-semibold text-gray-900 mb-1">{level}</p>
        {hasCriticalBlockers && (
          <div className="flex items-center justify-center gap-2 text-red-600 text-sm">
            <AlertTriangle className="w-4 h-4" />
            <span>{criticalBlockerCount} Critical {criticalBlockerCount === 1 ? 'Blocker' : 'Blockers'}</span>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="w-full">
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div
            className={`h-full ${getProgressBarColor()} transition-all duration-500`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      {/* Requirement Breakdown */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-xs font-medium text-green-900">Confirmed</span>
          </div>
          <div className="text-2xl font-bold text-green-700">{confirmedCount}</div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <AlertCircle className="w-4 h-4 text-yellow-600" />
            <span className="text-xs font-medium text-yellow-900">Unclear</span>
          </div>
          <div className="text-2xl font-bold text-yellow-700">{unclearCount}</div>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            <span className="text-xs font-medium text-red-900">Missing</span>
          </div>
          <div className="text-2xl font-bold text-red-700">{missingCount}</div>
        </div>

        {invalidCount > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <span className="text-xs font-medium text-red-900">Invalid Evidence</span>
            </div>
            <div className="text-2xl font-bold text-red-700">{invalidCount}</div>
          </div>
        )}
      </div>

      {/* Explanation */}
      <div className="text-xs text-gray-600 bg-gray-50 rounded-lg p-3 space-y-1">
        <p><span className="font-semibold">Scoring:</span> Confirmed with verified evidence = 1 point, Unclear = 0.5 points, Missing = 0 points</p>
        <p><span className="font-semibold">Total Requirements:</span> {confirmedCount + unclearCount + missingCount}</p>
        {hasCriticalBlockers && (
          <p className="text-red-600">
            <span className="font-semibold">Note:</span> Critical blockers prevent project from being marked as fully ready
          </p>
        )}
      </div>
    </div>
  );
}
