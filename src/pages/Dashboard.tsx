import React, { useState, useEffect } from 'react';
import { DashboardHeader } from '../components/layout/DashboardHeader';
import { RequestInput } from '../components/request/RequestInput';
import { OriginalRequestPanel } from '../components/request/OriginalRequestPanel';
import { AnalysisWorkspace } from '../components/analysis/AnalysisWorkspace';
import { ToastNotification, ToastType } from '../components/common/Toast';
import { useRequestStore } from '../features/request-intake/requestStore';
import { useAnalysisStore } from '../features/requirement-analysis/analysisStore';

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
  } = useAnalysisStore();

  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (message: string, type: ToastType) => {
    const id = `toast_${Date.now()}_${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const handleSubmit = () => {
    submitRequest();
    
    // Check if submission was successful (no validation errors)
    const errors = useRequestStore.getState().validationErrors;
    if (errors.length === 0) {
      addToast('Request submitted successfully!', 'success');
      
      // Trigger analysis after successful submission
      const request = useRequestStore.getState().currentRequest;
      if (request) {
        analyzeRequest(request.originalText);
      }
    }
  };

  const handleClear = () => {
    clearInput();
    addToast('Input cleared', 'info');
  };

  const handleLoadExample = () => {
    loadExample();
    addToast('Example request loaded', 'info');
  };

  // Show analysis complete toast
  useEffect(() => {
    if (analysisComplete && !isAnalyzing) {
      addToast('Analysis complete! Requirements extracted and validated.', 'success');
    }
  }, [analysisComplete, isAnalyzing]);

  return (
    <>
      <DashboardHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Request Input Section */}
        <RequestInput
          value={inputText}
          onChange={setInputText}
          onSubmit={handleSubmit}
          onClear={handleClear}
          onLoadExample={handleLoadExample}
          validationErrors={validationErrors}
          isExampleLoaded={isExampleLoaded}
          hasSubmittedRequest={currentRequest !== null}
        />

        {/* Original Request Display */}
        {currentRequest && (
          <OriginalRequestPanel request={currentRequest} />
        )}

        {/* Analysis Results */}
        <div className="pt-4">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Analysis Results</h2>
            <p className="text-sm text-gray-600">
              {isAnalyzing 
                ? 'Analyzing your project request...'
                : analysisComplete
                ? 'Your project analysis is complete.'
                : 'Your project analysis will appear here after submitting a request.'
              }
            </p>
          </div>
          
          {isAnalyzing && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                <p className="text-sm text-blue-800">
                  <span className="font-semibold">Analyzing request...</span> Extracting requirements, validating evidence, and calculating project readiness.
                </p>
              </div>
            </div>
          )}
          
          <AnalysisWorkspace hasRequest={currentRequest !== null} />
        </div>
      </div>

      <ToastNotification toasts={toasts} removeToast={removeToast} />
    </>
  );
}
