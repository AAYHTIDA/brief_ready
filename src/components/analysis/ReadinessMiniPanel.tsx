import { TrendingUp } from 'lucide-react';
import { GapAnalysisResult } from '../../features/gap-analysis/gapTypes';

interface ReadinessMiniPanelProps {
  analysisComplete: boolean;
  gapAnalysisResult: GapAnalysisResult | null;
  confirmedCount: number;
  unclearCount: number;
  missingCount: number;
  invalidCount: number;
}

export function ReadinessMiniPanel({
  analysisComplete,
  gapAnalysisResult,
  confirmedCount,
  unclearCount,
  missingCount,
}: ReadinessMiniPanelProps) {
  const pct = gapAnalysisResult?.readinessScore.percentage ?? 0;
  const level = gapAnalysisResult?.readinessScore.level ?? 'Not Ready';
  const blockers = gapAnalysisResult?.criticalBlockers.length ?? 0;

  const arcColor =
    pct >= 70 ? '#22c55e' : pct >= 40 ? '#3b82f6' : '#f59e0b';

  // SVG donut — 100 circumference circle
  const radius = 36;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (pct / 100) * circ;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="flex items-center gap-2.5 px-4 py-3 border-b border-gray-100 bg-gray-50/60">
        <TrendingUp className="w-3.5 h-3.5 text-gray-500" />
        <span className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Project Readiness Metric</span>
      </div>

      <div className="p-4">
        {!analysisComplete ? (
          <div className="text-center py-6 text-gray-400 text-sm">
            Submit a request to see readiness score
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            {/* Donut */}
            <div className="relative">
              <svg width="100" height="100" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="10" />
                <circle
                  cx="50" cy="50" r={radius}
                  fill="none"
                  stroke={arcColor}
                  strokeWidth="10"
                  strokeDasharray={circ}
                  strokeDashoffset={offset}
                  strokeLinecap="round"
                  transform="rotate(-90 50 50)"
                  style={{ transition: 'stroke-dashoffset 0.6s ease' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-bold text-gray-900">{pct}%</span>
                <span className="text-[10px] text-gray-400 font-medium">Readiness</span>
              </div>
            </div>

            {/* Level + blocker */}
            <div className="text-center">
              <p className="text-sm font-semibold text-gray-800">{level}</p>
              {blockers > 0 && (
                <p className="text-xs text-red-500 mt-0.5 font-medium">
                  {blockers} Critical Blocker{blockers > 1 ? 's' : ''}
                </p>
              )}
            </div>

            {/* Tri-colour progress bar */}
            <div className="w-full space-y-1.5">
              <div className="flex h-2 rounded-full overflow-hidden gap-0.5">
                <div className="bg-green-500 rounded-full" style={{ width: `${(confirmedCount / Math.max(confirmedCount + unclearCount + missingCount, 1)) * 100}%` }} />
                <div className="bg-yellow-400 rounded-full" style={{ width: `${(unclearCount / Math.max(confirmedCount + unclearCount + missingCount, 1)) * 100}%` }} />
                <div className="bg-red-400 rounded-full" style={{ width: `${(missingCount / Math.max(confirmedCount + unclearCount + missingCount, 1)) * 100}%` }} />
              </div>
              <div className="flex justify-between text-[10px] text-gray-500 font-medium">
                <span className="text-green-600">{confirmedCount} Confirmed</span>
                <span className="text-yellow-600">{unclearCount} Unclear</span>
                <span className="text-red-500">{missingCount} Missing</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
