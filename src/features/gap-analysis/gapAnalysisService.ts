/**
 * Module 5: Gap Analysis Service
 * Identifies gaps and generates comprehensive gap analysis
 */

import { Requirement } from '../requirement-analysis/analysisTypes';
import { ValidationResult } from '../evidence-validation/evidenceTypes';
import {
  Gap,
  GapAnalysisResult,
  ReadinessMetrics,
} from './gapTypes';
import {
  calculateReadinessMetrics,
  calculateReadinessScore,
  identifyCriticalBlockers,
} from './readinessCalculator';

/**
 * Identify all gaps in the requirements
 */
export function identifyGaps(
  requirements: Requirement[],
  validationResults: Map<string, ValidationResult>
): Gap[] {
  const gaps: Gap[] = [];

  // Find unclear requirements that need clarification
  const unclearReqs = requirements.filter(r => r.status === 'UNCLEAR');
  for (const req of unclearReqs) {
    gaps.push({
      id: `GAP-UNCLEAR-${req.id}`,
      category: req.category,
      description: `${req.requirement} requires clarification`,
      priority: req.priority || 'MEDIUM',
      isCriticalBlocker: req.priority === 'HIGH',
      relatedRequirementIds: [req.id],
    });
  }

  // Find missing requirements
  const missingReqs = requirements.filter(r => r.status === 'MISSING');
  for (const req of missingReqs) {
    gaps.push({
      id: `GAP-MISSING-${req.id}`,
      category: req.category,
      description: req.requirement,
      priority: req.priority || 'MEDIUM',
      isCriticalBlocker: req.priority === 'HIGH',
      relatedRequirementIds: [req.id],
    });
  }

  // Find confirmed requirements with invalid evidence
  const confirmedWithInvalidEvidence = requirements.filter(req => {
    if (req.status !== 'CONFIRMED') return false;
    const validation = validationResults.get(req.id);
    return validation?.status === 'INVALID';
  });

  for (const req of confirmedWithInvalidEvidence) {
    gaps.push({
      id: `GAP-INVALID-${req.id}`,
      category: req.category,
      description: `Evidence for "${req.requirement}" could not be verified`,
      priority: 'HIGH',
      isCriticalBlocker: true,
      relatedRequirementIds: [req.id],
    });
  }

  return gaps;
}

/**
 * Generate complete gap analysis
 */
export function performGapAnalysis(
  requirements: Requirement[],
  validationResults: Map<string, ValidationResult>
): GapAnalysisResult {
  // Categorize requirements by status
  const confirmedRequirements = requirements.filter(r => r.status === 'CONFIRMED');
  const unclearRequirements = requirements.filter(r => r.status === 'UNCLEAR');
  const missingRequirements = requirements.filter(r => r.status === 'MISSING');

  // Identify gaps
  const gaps = identifyGaps(requirements, validationResults);

  // Identify critical blockers
  const criticalBlockers = identifyCriticalBlockers(requirements, validationResults);

  // Calculate readiness metrics
  const readinessMetrics = calculateReadinessMetrics(requirements, validationResults);

  // Calculate readiness score
  const readinessScore = calculateReadinessScore(
    requirements,
    validationResults,
    criticalBlockers
  );

  return {
    gaps,
    criticalBlockers,
    confirmedRequirements,
    unclearRequirements,
    missingRequirements,
    readinessMetrics,
    readinessScore,
    analyzedAt: new Date().toISOString(),
  };
}

/**
 * Generate priority questions from gaps
 */
export function generatePriorityQuestions(gaps: Gap[]): Array<{
  question: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  category: string;
}> {
  const questions: Array<{
    question: string;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    category: string;
  }> = [];

  // Sort gaps by priority
  const sortedGaps = [...gaps].sort((a, b) => {
    const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  // Generate questions from high-priority gaps first
  for (const gap of sortedGaps) {
    if (gap.isCriticalBlocker) {
      questions.push({
        question: gap.description.endsWith('?') 
          ? gap.description 
          : `What are the details regarding: ${gap.description}?`,
        priority: gap.priority,
        category: gap.category,
      });
    }
  }

  // Add questions from unclear and missing requirements
  for (const gap of sortedGaps) {
    if (!gap.isCriticalBlocker && questions.length < 10) {
      questions.push({
        question: gap.description.endsWith('?') 
          ? gap.description 
          : `Could you clarify: ${gap.description}?`,
        priority: gap.priority,
        category: gap.category,
      });
    }
  }

  return questions;
}
