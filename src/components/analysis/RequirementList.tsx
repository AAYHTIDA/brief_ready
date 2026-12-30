import React from 'react';
import { Requirement } from '../../features/requirement-analysis/analysisTypes';
import { ValidationResult } from '../../features/evidence-validation/evidenceTypes';
import { RequirementItem } from './RequirementItem';

interface RequirementListProps {
  requirements: Requirement[];
  validationResults?: Map<string, ValidationResult>;
  emptyMessage?: string;
  compact?: boolean;
}

export function RequirementList({ 
  requirements, 
  validationResults,
  emptyMessage = 'No requirements found',
  compact = false,
}: RequirementListProps) {
  if (requirements.length === 0) {
    return (
      <div className="text-center py-4 text-gray-400 text-xs">{emptyMessage}</div>
    );
  }

  return (
    <div className={compact ? 'space-y-1.5' : 'space-y-3'}>
      {requirements.map((requirement) => {
        const validation = validationResults?.get(requirement.id);
        return (
          <RequirementItem
            key={requirement.id}
            requirement={requirement}
            validationStatus={validation?.status}
            compact={compact}
          />
        );
      })}
    </div>
  );
}
