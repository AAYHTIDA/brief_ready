/**
 * Module 6: Draft Brief Generator
 * Type definitions for brief generation
 */

import { RequirementCategory } from '../requirement-analysis/analysisTypes';

export interface BriefSection {
  id: string;
  title: string;
  content: string;
  category: RequirementCategory | 'Summary' | 'Next Steps';
  evidenceLinks: string[];
  requirementIds: string[];
}

export interface DraftBrief {
  id: string;
  projectTitle: string;
  generatedAt: string;
  sections: BriefSection[];
  metadata: BriefMetadata;
  summary: string;
  nextSteps: string[];
}

export interface BriefMetadata {
  totalSections: number;
  confirmedRequirements: number;
  sourceRequestId: string;
  readinessPercentage: number;
  hasBlockers: boolean;
  estimatedCompleteness: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface BriefGenerationOptions {
  includeUnclear?: boolean;
  includeEvidence?: boolean;
  formatStyle?: 'professional' | 'technical' | 'simple';
  includeNextSteps?: boolean;
}

export interface BriefGenerationResult {
  brief: DraftBrief;
  warnings: string[];
  missingCriticalInfo: string[];
}
