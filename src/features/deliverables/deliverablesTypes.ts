/**
 * Module 7: Deliverables Checklist
 * Type definitions
 */

import { RequirementCategory } from '../requirement-analysis/analysisTypes';

export type DeliverableStatus = 'confirmed' | 'pending' | 'blocked';

export interface DeliverableItem {
  id: string;
  title: string;
  description: string;
  category: RequirementCategory;
  status: DeliverableStatus;
  evidenceQuote: string | null;
  isChecked: boolean;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface DeliverableDecision {
  id: string;
  question: string;
  category: RequirementCategory;
  impact: string;
}

export interface DeliverablesResult {
  deliverables: DeliverableItem[];
  openDecisions: DeliverableDecision[];
  confirmedCount: number;
  pendingCount: number;
  blockedCount: number;
  generatedAt: string;
}
