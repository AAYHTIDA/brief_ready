import { useState, useEffect } from 'react';
import { DashboardHeader } from '../components/layout/DashboardHeader';
import { ToastNotification, ToastType } from '../components/common/Toast';
import { useRequestStore } from '../features/request-intake/requestStore';
import { useAnalysisStore } from '../features/requirement-analysis/analysisStore';

// Left column
import { ClientRequestPanel } from '../components/request/ClientRequestPanel';
import { ReadinessMiniPanel } from '../components/analysis/ReadinessMiniPanel';

// Middle column
import { AnalysisResultsPanel } from '../components/analysis/AnalysisResultsPanel';

// Right column
import { DraftBriefPanel } from '../components/brief/DraftBriefPanel';

// Bottom
import { ClarificationLoop } from '../components/clarification/ClarificationLoop';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

export function Dashboard() {
  const {
    currentRequest,
    inputText,
    isExampleLoaded,
    validationErrors,
    setInputText,
    loadExample,
    clearInput,
    submitRequest,
  } = useRequestStore();

  const {
    analyzeRequest,
    isAnalyzing,
    analysisComplete,
    clarificationResult,
    loopIterations,
    loopIterationCount,
    isRegenerating,
    readinessPercentage,
    regenerateBrief,
    gapAnalysisResult,
    confirmedCount,
    unclearCount,
    missingCount,
    invalidCount,
  } = useAnalysisStore();

  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (message: string, type: ToastType) => {
    const id = `toast_${Date.now()}_${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleSubmit = () => {
    submitRequest();
    const errors = useRequestStore.getState().validationErrors;
    if (errors.length === 0) {
      const request = useRequestStore.getState().currentRequest;
      if (request) {
        analyzeRequest(request.originalText, request.id);
      }
    }
  };

  const handleClear = () => { clearInput(); addToast('Input cleared', 'info'); };
  const handleLoadExample = () => { loadExample(); addToast('Example loaded', 'info'); };
  const handleRegenerate = () => { regenerateBrief(); addToast('Brief regenerated!', 'success'); };

  useEffect(() => {
    if (analysisComplete && !isAnalyzing) {
      addToast('Analysis complete!', 'success');
    }
  }, [analysisComplete, isAnalyzing]);

  return (
    <>
      <DashboardHeader />

      <div className="bg-[#f0f4f9] min-h-screen">
        <div className="max-w-[1400px] mx-auto px-6 py-6 space-y-5">

          {/* ── Three-column main layout ── */}
          <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr_340px] gap-5 items-start">

            {/* ── LEFT: Client Request + Readiness ── */}
            <div className="flex flex-col gap-5">
              <ClientRequestPanel
                value={inputText}
                onChange={setInputText}
                onSubmit={handleSubmit}
                onClear={handleClear}
                onLoadExample={handleLoadExample}
                validationErrors={validationErrors}
                isExampleLoaded={isExampleLoaded}
                hasSubmittedRequest={currentRequest !== null}
                currentRequest={currentRequest}
                isAnalyzing={isAnalyzing}
              />

              {/* Readiness metric below input */}
              <ReadinessMiniPanel
                analysisComplete={analysisComplete}
                gapAnalysisResult={gapAnalysisResult}
                confirmedCount={confirmedCount}
                unclearCount={unclearCount}
                missingCount={missingCount}
                invalidCount={invalidCount}
              />
            </div>

            {/* ── MIDDLE: Analysis Results ── */}
            <AnalysisResultsPanel />

            {/* ── RIGHT: Draft Brief Preview ── */}
            <DraftBriefPanel />
          </div>

          {/* ── Clarification Loop (full width, below 3 cols) ── */}
          {analysisComplete && clarificationResult && (
            <ClarificationLoop
              clarificationResult={clarificationResult}
              iterationCount={loopIterationCount}
              iterations={loopIterations}
              isRegenerating={isRegenerating}
              currentReadiness={readinessPercentage}
              onRegenerate={handleRegenerate}
            />
          )}
        </div>
      </div>

      <ToastNotification toasts={toasts} removeToast={removeToast} />
    </>
  );
}
