import React, { useState } from 'react';
import { CheckCircle, HelpCircle, AlertTriangle, Quote } from 'lucide-react';
import { Requirement } from '../../features/requirement-analysis/analysisTypes';
import { Badge } from '../common/Badge';

interface RequirementItemProps {
  requirement: Requirement;
  validationStatus?: 'VERIFIED' | 'INVALID' | 'NOT_REQUIRED';
}

export function RequirementItem({ requirement, validationStatus }: RequirementItemProps) {
  const [showEvidence, setShowEvidence] = useState(false);

  const statusIcons = {
    CONFIRMED: <CheckCircle className="w-4 h-4" />,
    UNCLEAR: <HelpCircle className="w-4 h-4" />,
    MISSING: <AlertTriangle className="w-4 h-4" />,
  };

  const statusColors = {
    CONFIRMED: 'success' as const,
    UNCLEAR: 'warning' as const,
    MISSING: 'error' as const,
  };

  const priorityColors = {
    HIGH: 'error' as const,
    MEDIUM: 'warning' as const,
    LOW: 'info' as const,
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-1">
          {statusIcons[requirement.status]}
        </div>
        
        <div className="flex-1 min-w-0 space-y-2">
          {/* Requirement text */}
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-medium text-gray-900 flex-1">
              {requirement.requirement}
            </p>
            <Badge variant={statusColors[requirement.status]}>
              {requirement.status}
            </Badge>
          </div>

          {/* Category and Priority */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">
              {requirement.category}
            </span>
            {requirement.priority && (
              <Badge variant={priorityColors[requirement.priority]} className="text-xs">
                {requirement.priority}
              </Badge>
            )}
            {validationStatus && validationStatus !== 'NOT_REQUIRED' && (
              <Badge 
                variant={validationStatus === 'VERIFIED' ? 'success' : 'error'} 
                className="text-xs"
              >
                {validationStatus === 'VERIFIED' ? 'Evidence Verified' : 'Evidence Invalid'}
              </Badge>
            )}
          </div>

          {/* Reason */}
          <p className="text-xs text-gray-600 italic">
            {requirement.reason}
          </p>

          {/* Evidence section */}
          {requirement.evidence && (
            <div className="pt-2">
              <button
                onClick={() => setShowEvidence(!showEvidence)}
                className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <Quote className="w-3 h-3" />
                {showEvidence ? 'Hide' : 'Show'} Evidence
              </button>
              
              {showEvidence && (
                <div className="mt-2 bg-blue-50 border border-blue-200 rounded p-3">
                  <p className="text-xs text-gray-700 font-mono">
                    "{requirement.evidence.quote}"
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Position: {requirement.evidence.startIndex} - {requirement.evidence.endIndex}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Clarification question */}
          {requirement.clarificationQuestion && (
            <div className="bg-yellow-50 border border-yellow-200 rounded p-2 mt-2">
              <p className="text-xs text-yellow-900">
                <span className="font-semibold">Clarification needed:</span>{' '}
                {requirement.clarificationQuestion}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
