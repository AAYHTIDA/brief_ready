import { useAnalysisStore } from '../../features/requirement-analysis/analysisStore';
import { useRequestStore } from '../../features/request-intake/requestStore';
import { Zap } from 'lucide-react';

export function DashboardHeader() {
  const { analysisComplete, isAnalyzing, readinessPercentage, draftBrief } = useAnalysisStore();
  const { currentRequest } = useRequestStore();

  const statusLabel = isAnalyzing
    ? 'Analyzing…'
    : analysisComplete
    ? 'Draft v1.0'
    : 'Awaiting Input';

  const statusColor = isAnalyzing
    ? 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30'
    : analysisComplete
    ? 'text-green-400 bg-green-400/10 border-green-400/30'
    : 'text-gray-400 bg-gray-400/10 border-gray-400/20';

  const statusDot = isAnalyzing
    ? 'bg-yellow-400 animate-pulse'
    : analysisComplete
    ? 'bg-green-400'
    : 'bg-gray-400';

  const updatedAt = currentRequest
    ? new Date(currentRequest.updatedAt).toLocaleString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })
    : null;

  return (
    <div className="bg-gradient-to-b from-[#0d1b2e] to-[#112240] border-b border-white/10 px-6 py-7">
      <div className="max-w-[1400px] mx-auto flex items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight leading-tight">
            Turn vague requests into clear project briefs
          </h1>
          <p className="text-gray-400 text-sm mt-1.5">
            Identify confirmed requirements, uncover missing details, and prepare your project before development begins.
          </p>
        </div>

        {/* Status pill */}
        <div className={`flex items-center gap-2.5 border rounded-lg px-4 py-2 shrink-0 text-sm font-medium ${statusColor}`}>
          <span className={`w-2 h-2 rounded-full ${statusDot}`} />
          <span>Brief Status:</span>
          <span className="font-bold">{statusLabel}</span>
          {analysisComplete && (
            <>
              <span className="opacity-40">·</span>
              <span className="font-normal text-gray-400">{readinessPercentage}% Readiness</span>
            </>
          )}
          {updatedAt && (
            <>
              <span className="opacity-40">·</span>
              <span className="font-normal text-gray-400 text-xs">Updated {updatedAt}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
