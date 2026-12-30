/**
 * Module 5: Gap Analysis & Readiness Indicator
 * Type definitions for gap analysis and readiness scoring
 */

import { Requirement, RequirementCategory } from '../requirement-analysis/analysisTypes';

export interface Gap {
  id: string;
  category: RequirementCategory;
  description: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  isCriticalBlocker: boolean;
  relatedRequirementIds: string[];
}

export interface ReadinessMetrics {
  totalApplicableRequirements: number;
  confirmedCount: number;
  unclearCount: number;
  missingCount: number;
  verifiedEvidenceCount: number;
  invalidEvidenceCount: number;
}

export interface ReadinessScore {
  percentage: number;
  level: 'Not Ready' | 'Needs Clarification' | 'Nearly Ready' | 'Ready for Draft Brief';
  isReady: boolean;
  hasCriticalBlockers: boolean;
  criticalBlockerCount: number;
}

export interface GapAnalysisResult {
  gaps: Gap[];
  criticalBlockers: Gap[];
  confirmedRequirements: Requirement[];
  unclearRequirements: Requirement[];
  missingRequirements: Requirement[];
  readinessMetrics: ReadinessMetrics;
  readinessScore: ReadinessScore;
  analyzedAt: string;
}

export interface GapAnalysisState {
  analysisResult: GapAnalysisResult | null;
  isAnalyzing: boolean;
  error: string | null;
}
