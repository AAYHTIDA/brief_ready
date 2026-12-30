/**
 * Module 3: Requirement Extraction & Classification
 * Type definitions for requirement analysis
 */

export type RequirementStatus = 'CONFIRMED' | 'UNCLEAR' | 'MISSING';

export type RequirementCategory =
  | 'Project Objective'
  | 'Target Audience'
  | 'Project Scope'
  | 'Pages & Screens'
  | 'Features & Functionality'
  | 'Technical Requirements'
  | 'Technology Stack'
  | 'Design Preferences'
  | 'Content Requirements'
  | 'Integrations'
  | 'Deliverables'
  | 'Timeline'
  | 'Budget'
  | 'Stakeholders'
  | 'Acceptance Criteria'
  | 'Constraints'
  | 'Other';

export interface Evidence {
  quote: string;
  startIndex: number;
  endIndex: number;
  confidence?: number;
}

export interface Requirement {
  id: string;
  category: RequirementCategory;
  requirement: string;
  status: RequirementStatus;
  evidence: Evidence | null;
  reason: string;
  priority?: 'HIGH' | 'MEDIUM' | 'LOW';
  clarificationQuestion?: string;
}

export interface RequirementExtractionResult {
  requirements: Requirement[];
  extractedAt: string;
  sourceTextLength: number;
  totalRequirements: number;
  confirmedCount: number;
  unclearCount: number;
  missingCount: number;
}

export interface PriorityQuestion {
  id: string;
  question: string;
  category: RequirementCategory;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  relatedRequirementIds: string[];
}

export interface AnalysisState {
  isAnalyzing: boolean;
  analysisComplete: boolean;
  extractionResult: RequirementExtractionResult | null;
  priorityQuestions: PriorityQuestion[];
  error: string | null;
}
