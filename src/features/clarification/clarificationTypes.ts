/**
 * Module 8: Priority Clarification Questions
 * Type definitions
 */

import { RequirementCategory } from '../requirement-analysis/analysisTypes';

export type QuestionPriority = 'HIGH' | 'MEDIUM' | 'LOW';
export type QuestionStatus = 'unanswered' | 'answered' | 'skipped';

export interface ClarificationQuestion {
  id: string;
  question: string;
  category: RequirementCategory;
  priority: QuestionPriority;
  status: QuestionStatus;
  answer: string;
  hint: string;
  isBlocker: boolean;
}

export interface ClarificationGroup {
  category: RequirementCategory;
  questions: ClarificationQuestion[];
  answeredCount: number;
  totalCount: number;
}

export interface ClarificationResult {
  groups: ClarificationGroup[];
  allQuestions: ClarificationQuestion[];
  totalCount: number;
  answeredCount: number;
  blockerCount: number;
  answeredBlockerCount: number;
}
