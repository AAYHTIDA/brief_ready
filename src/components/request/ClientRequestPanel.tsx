import { useState } from 'react';
import { Mail, AlertCircle, Loader2, FileSearch, Trash2, FlaskConical } from 'lucide-react';
import { ValidationError, ClientRequest } from '../../features/request-intake/requestTypes';
import { getCharacterCount } from '../../features/request-intake/requestValidation';
import { ConfirmationDialog } from '../common/ConfirmationDialog';

interface ClientRequestPanelProps {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onLoadExample: () => void;
  validationErrors: ValidationError[];
  isExampleLoaded: boolean;
  hasSubmittedRequest: boolean;
  currentRequest: ClientRequest | null;
  isAnalyzing: boolean;
}

export function ClientRequestPanel({
  value, onChange, onSubmit, onClear, onLoadExample,
  validationErrors, isExampleLoaded, hasSubmittedRequest,
  currentRequest, isAnalyzing,
}: ClientRequestPanelProps) {
  const [showClearDialog, setShowClearDialog] = useState(false);
  const count = getCharacterCount(value);
  const hasErrors = validationErrors.length > 0;

  return (
    <>
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {/* Card header */}
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-gray-100 bg-gray-50/60">
          <Mail className="w-3.5 h-3.5 text-gray-500" />
          <span className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Client Request</span>
          <span className="ml-auto text-xs text-gray-400">Raw input from client email or message</span>
        </div>

        <div className="p-4 space-y-3">
          {/* Textarea */}
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Paste your client's message, email, or project request here…"
            rows={8}
            className={`w-full px-3 py-2.5 text-sm border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors leading-relaxed ${
              hasErrors ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white'
            }`}
          />

          {/* Validation error */}
          {hasErrors && (
            <div className="flex items-start gap-2 p-2.5 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <p className="text-xs text-red-700">{validationErrors[0]?.message}</p>
            </div>
          )}

          {/* Footer row */}
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>{count.toLocaleString()} Characters</span>
            {currentRequest && (
              <span>Source: Email Submission · {new Date(currentRequest.createdAt).toLocaleDateString()}</span>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 pt-1">
            <button
              onClick={onSubmit}
              disabled={isAnalyzing}
              className="flex items-center gap-2 flex-1 justify-center bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors shadow-sm"
            >
              {isAnalyzing ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing…</>
              ) : (
                <><FileSearch className="w-4 h-4" /> Analyze Request</>
              )}
            </button>

            <button
              onClick={() => (hasSubmittedRequest || value.trim()) ? setShowClearDialog(true) : null}
              className="flex items-center gap-1.5 px-3 py-2.5 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </button>

            <button
              onClick={onLoadExample}
              disabled={isExampleLoaded}
              className="flex items-center gap-1.5 px-3 py-2.5 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 transition-colors"
            >
              <FlaskConical className="w-3.5 h-3.5" /> Sample
            </button>
          </div>
        </div>
      </div>

      <ConfirmationDialog
        isOpen={showClearDialog}
        title="Clear Request?"
        message="This will clear your current input."
        confirmText="Clear"
        cancelText="Cancel"
        onConfirm={() => { onClear(); setShowClearDialog(false); }}
        onCancel={() => setShowClearDialog(false)}
        variant="warning"
      />
    </>
  );
}
