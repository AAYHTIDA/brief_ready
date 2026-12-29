import React, { useState } from 'react';
import { DashboardHeader } from '../components/layout/DashboardHeader';
import { RequestInput } from '../components/request/RequestInput';
import { OriginalRequestPanel } from '../components/request/OriginalRequestPanel';
import { AnalysisWorkspace } from '../components/analysis/AnalysisWorkspace';
import { ToastNotification, ToastType } from '../components/common/Toast';
import { useRequestStore } from '../features/request-intake/requestStore';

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
              Your project analysis will appear here after submitting a request.
            </p>
          </div>
          
          <AnalysisWorkspace hasRequest={currentRequest !== null} />
        </div>
      </div>

      <ToastNotification toasts={toasts} removeToast={removeToast} />
    </>
  );
}
