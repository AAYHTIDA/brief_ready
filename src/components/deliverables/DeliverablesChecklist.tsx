/**
 * Module 7: Deliverables Checklist UI Component
 */

import { useState } from 'react';
import { CheckCircle, Clock, XCircle, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import { DeliverablesResult, DeliverableItem } from '../../features/deliverables/deliverablesTypes';

interface DeliverablesChecklistProps {
  result: DeliverablesResult;
}

function StatusIcon({ status }: { status: DeliverableItem['status'] }) {
  if (status === 'confirmed') return <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />;
  if (status === 'pending') return <Clock className="w-4 h-4 text-yellow-500 shrink-0" />;
  return <XCircle className="w-4 h-4 text-red-500 shrink-0" />;
}

function statusLabel(status: DeliverableItem['status']) {
  if (status === 'confirmed') return 'Confirmed';
  if (status === 'pending') return 'Pending';
  return 'Blocked';
}

function statusClass(status: DeliverableItem['status']) {
  if (status === 'confirmed') return 'bg-green-50 text-green-700 border-green-200';
  if (status === 'pending') return 'bg-yellow-50 text-yellow-700 border-yellow-200';
  return 'bg-red-50 text-red-700 border-red-200';
}

export function DeliverablesChecklist({ result }: DeliverablesChecklistProps) {
  const [showDecisions, setShowDecisions] = useState(true);

  const { deliverables, openDecisions, confirmedCount, pendingCount, blockedCount } = result;

  if (deliverables.length === 0 && openDecisions.length === 0) {
    return (
      <p className="text-sm text-gray-500 text-center py-6">
        No deliverables identified yet.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      <div className="flex items-center gap-4 text-xs font-medium">
        <span className="flex items-center gap-1 text-green-700">
          <CheckCircle className="w-3.5 h-3.5" /> {confirmedCount} Confirmed
        </span>
        <span className="flex items-center gap-1 text-yellow-700">
          <Clock className="w-3.5 h-3.5" /> {pendingCount} Pending
        </span>
        <span className="flex items-center gap-1 text-red-700">
          <XCircle className="w-3.5 h-3.5" /> {blockedCount} Blocked
        </span>
      </div>

      {/* Deliverable items */}
      {deliverables.length > 0 && (
        <ul className="space-y-2">
          {deliverables.map((item) => (
            <li
              key={item.id}
              className={`flex items-start gap-3 p-3 rounded-lg border text-sm ${statusClass(item.status)}`}
            >
              <StatusIcon status={item.status} />
              <div className="flex-1 min-w-0">
                <p className="font-medium leading-snug">{item.title}</p>
                {item.evidenceQuote && (
                  <p className="mt-0.5 text-xs opacity-70 italic">"{item.evidenceQuote}"</p>
                )}
                <p className="mt-0.5 text-xs opacity-60">{item.category}</p>
              </div>
              <span className="text-xs font-semibold opacity-70 shrink-0">{statusLabel(item.status)}</span>
            </li>
          ))}
        </ul>
      )}

      {/* Open decisions */}
      {openDecisions.length > 0 && (
        <div>
          <button
            className="flex items-center gap-2 text-sm font-semibold text-gray-700 w-full text-left py-1"
            onClick={() => setShowDecisions((v) => !v)}
          >
            <AlertCircle className="w-4 h-4 text-orange-500" />
            Open Decisions ({openDecisions.length})
            {showDecisions ? (
              <ChevronUp className="w-4 h-4 ml-auto" />
            ) : (
              <ChevronDown className="w-4 h-4 ml-auto" />
            )}
          </button>

          {showDecisions && (
            <ul className="mt-2 space-y-2">
              {openDecisions.map((decision, i) => (
                <li
                  key={decision.id}
                  className="flex items-start gap-3 p-3 rounded-lg border border-orange-200 bg-orange-50 text-sm"
                >
                  <span className="font-bold text-orange-600 shrink-0">{i + 1}.</span>
                  <div className="flex-1">
                    <p className="text-orange-900 font-medium">{decision.question}</p>
                    <p className="text-xs text-orange-700 mt-0.5">{decision.impact}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
