import React, { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { CharacterCounter } from './CharacterCounter';
import { RequestActions } from './RequestActions';
import { getCharacterCount } from '../../features/request-intake/requestValidation';
import { ValidationError } from '../../features/request-intake/requestTypes';
import { ConfirmationDialog } from '../common/ConfirmationDialog';

interface RequestInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onLoadExample: () => void;
  validationErrors: ValidationError[];
  isExampleLoaded: boolean;
  hasSubmittedRequest: boolean;
}

export function RequestInput({
  value,
  onChange,
  onSubmit,
  onClear,
  onLoadExample,
  validationErrors,
  isExampleLoaded,
  hasSubmittedRequest,
}: RequestInputProps) {
  const [showClearDialog, setShowClearDialog] = useState(false);
  const characterCount = getCharacterCount(value);

  const handleClearClick = () => {
    if (hasSubmittedRequest || value.trim().length > 0) {
      setShowClearDialog(true);
    }
  };

  const handleConfirmClear = () => {
    onClear();
    setShowClearDialog(false);
  };

  const hasErrors = validationErrors.length > 0;

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-gray-900">Client Request</h2>
          <p className="text-sm text-gray-600">
            Paste the original message, email, or project description received from your client.
          </p>
        </div>

        <div className="space-y-3">
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Paste your client's message, email, or project request here…"
            className={`w-full h-64 px-4 py-3 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 transition-smooth custom-scrollbar ${
              hasErrors ? 'border-red-300 bg-red-50' : 'border-gray-300 bg-white'
            }`}
            aria-label="Client request input"
          />

          {hasErrors && (
            <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                {validationErrors.map((error, index) => (
                  <p key={index} className="text-sm text-red-700">
                    {error.message}
                  </p>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <CharacterCounter count={characterCount} />
            <p className="text-xs text-gray-500 italic">
              Your original request will be preserved exactly as entered.
            </p>
          </div>
        </div>

        <RequestActions
          onAnalyze={onSubmit}
          onClear={handleClearClick}
          onLoadExample={onLoadExample}
          isExampleLoaded={isExampleLoaded}
        />
      </div>

      <ConfirmationDialog
        isOpen={showClearDialog}
        title="Clear Request?"
        message="This will clear your current input. This action cannot be undone."
        confirmText="Clear"
        cancelText="Cancel"
        onConfirm={handleConfirmClear}
        onCancel={() => setShowClearDialog(false)}
        variant="warning"
      />
    </>
  );
}
