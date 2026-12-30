import React from 'react';
import { Requirement } from '../../features/requirement-analysis/analysisTypes';
import { ValidationResult } from '../../features/evidence-validation/evidenceTypes';
import { RequirementItem } from './RequirementItem';

interface RequirementListProps {
  requirements: Requirement[];
  validationResults?: Map<string, ValidationResult>;
  emptyMessage?: string;
}

export function RequirementList({ 
  requirements, 
  validationResults,
  emptyMessage = 'No requirements found' 
}: RequirementListProps) {
  if (requirements.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 text-sm">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {requirements.map((requirement) => {
        const validation = validationResults?.get(requirement.id);
        return (
          <RequirementItem
            key={requirement.id}
            requirement={requirement}
            validationStatus={validation?.status}
          />
        );
      })}
    </div>
  );
}
