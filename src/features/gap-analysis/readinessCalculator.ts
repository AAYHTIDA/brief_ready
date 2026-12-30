/**
 * Module 5: Readiness Calculator
 * Calculates project readiness score based on requirements and validation
 */

import { Requirement } from '../requirement-analysis/analysisTypes';
import { ValidationResult } from '../evidence-validation/evidenceTypes';
import { ReadinessMetrics, ReadinessScore, Gap } from './gapTypes';

// Requirement status weights
const STATUS_WEIGHTS = {
  CONFIRMED_VERIFIED: 1.0,
  CONFIRMED_INVALID: 0.0,
  UNCLEAR: 0.5,
  MISSING: 0.0,
};

// Readiness level thresholds
const READINESS_THRESHOLDS = {
  NOT_READY: 0,
  NEEDS_CLARIFICATION: 40,
  NEARLY_READY: 70,
  READY: 90,
};

/**
 * Calculate readiness metrics from requirements and validation results
 */
export function calculateReadinessMetrics(
  requirements: Requirement[],
  validationResults: Map<string, ValidationResult>
): ReadinessMetrics {
  let confirmedCount = 0;
  let unclearCount = 0;
  let missingCount = 0;
  let verifiedEvidenceCount = 0;
  let invalidEvidenceCount = 0;

  for (const req of requirements) {
    if (req.status === 'CONFIRMED') {
      confirmedCount++;
      
      const validation = validationResults.get(req.id);
      if (validation?.status === 'VERIFIED') {
        verifiedEvidenceCount++;
      } else if (validation?.status === 'INVALID') {
        invalidEvidenceCount++;
      }
    } else if (req.status === 'UNCLEAR') {
      unclearCount++;
    } else if (req.status === 'MISSING') {
      missingCount++;
    }
  }

  return {
    totalApplicableRequirements: requirements.length,
    confirmedCount,
    unclearCount,
    missingCount,
    verifiedEvidenceCount,
    invalidEvidenceCount,
  };
}

/**
 * Calculate readiness score percentage
 */
export function calculateReadinessPercentage(
  requirements: Requirement[],
  validationResults: Map<string, ValidationResult>
): number {
  if (requirements.length === 0) {
    return 0;
  }

  let totalPoints = 0;
  let earnedPoints = 0;

  for (const req of requirements) {
    totalPoints += 1; // Each requirement is worth 1 point max

    if (req.status === 'CONFIRMED') {
      const validation = validationResults.get(req.id);
      if (validation?.status === 'VERIFIED' || validation?.status === 'NOT_REQUIRED') {
        earnedPoints += STATUS_WEIGHTS.CONFIRMED_VERIFIED;
      } else {
        earnedPoints += STATUS_WEIGHTS.CONFIRMED_INVALID;
      }
    } else if (req.status === 'UNCLEAR') {
      earnedPoints += STATUS_WEIGHTS.UNCLEAR;
    } else if (req.status === 'MISSING') {
      earnedPoints += STATUS_WEIGHTS.MISSING;
    }
  }

  if (totalPoints === 0) {
    return 0;
  }

  const percentage = (earnedPoints / totalPoints) * 100;
  return Math.round(percentage);
}

/**
 * Determine readiness level from percentage
 */
export function determineReadinessLevel(
  percentage: number,
  hasCriticalBlockers: boolean
): ReadinessScore['level'] {
  // Critical blockers prevent "Ready" status
  if (hasCriticalBlockers && percentage >= READINESS_THRESHOLDS.READY) {
    return 'Nearly Ready';
  }

  if (percentage >= READINESS_THRESHOLDS.READY) {
    return 'Ready for Draft Brief';
  } else if (percentage >= READINESS_THRESHOLDS.NEARLY_READY) {
    return 'Nearly Ready';
  } else if (percentage >= READINESS_THRESHOLDS.NEEDS_CLARIFICATION) {
    return 'Needs Clarification';
  } else {
    return 'Not Ready';
  }
}

/**
 * Identify critical blockers
 */
export function identifyCriticalBlockers(
  requirements: Requirement[],
  validationResults: Map<string, ValidationResult>
): Gap[] {
  const criticalBlockers: Gap[] = [];

  // Check for missing or unclear project objective
  const objectiveReqs = requirements.filter(r => r.category === 'Project Objective');
  const hasVerifiedObjective = objectiveReqs.some(req => {
    const validation = validationResults.get(req.id);
    return req.status === 'CONFIRMED' && validation?.status === 'VERIFIED';
  });

  if (!hasVerifiedObjective) {
    criticalBlockers.push({
      id: `GAP-OBJECTIVE-${Date.now()}`,
      category: 'Project Objective',
      description: 'Project objective is not clearly defined or verified',
      priority: 'HIGH',
      isCriticalBlocker: true,
      relatedRequirementIds: objectiveReqs.map(r => r.id),
    });
  }

  // Check for missing pages/screens
  const pageReqs = requirements.filter(r => r.category === 'Pages & Screens');
  const hasVerifiedPages = pageReqs.some(req => {
    const validation = validationResults.get(req.id);
    return req.status === 'CONFIRMED' && validation?.status === 'VERIFIED';
  });

  if (!hasVerifiedPages) {
    criticalBlockers.push({
      id: `GAP-PAGES-${Date.now()}`,
      category: 'Pages & Screens',
      description: 'Required pages and screens are not specified',
      priority: 'HIGH',
      isCriticalBlocker: true,
      relatedRequirementIds: pageReqs.map(r => r.id),
    });
  }

  // Check for missing deliverables
  const deliverableReqs = requirements.filter(r => r.category === 'Deliverables');
  const hasVerifiedDeliverables = deliverableReqs.some(req => {
    const validation = validationResults.get(req.id);
    return req.status === 'CONFIRMED' && validation?.status === 'VERIFIED';
  });

  if (deliverableReqs.length > 0 && !hasVerifiedDeliverables) {
    criticalBlockers.push({
      id: `GAP-DELIVERABLES-${Date.now()}`,
      category: 'Deliverables',
      description: 'Project deliverables are not clearly defined',
      priority: 'HIGH',
      isCriticalBlocker: true,
      relatedRequirementIds: deliverableReqs.map(r => r.id),
    });
  }

  return criticalBlockers;
}

/**
 * Calculate complete readiness score
 */
export function calculateReadinessScore(
  requirements: Requirement[],
  validationResults: Map<string, ValidationResult>,
  criticalBlockers: Gap[]
): ReadinessScore {
  const percentage = calculateReadinessPercentage(requirements, validationResults);
  const hasCriticalBlockers = criticalBlockers.length > 0;
  const level = determineReadinessLevel(percentage, hasCriticalBlockers);
  
  // Project is only ready if percentage >= 90 AND no critical blockers
  const isReady = percentage >= READINESS_THRESHOLDS.READY && !hasCriticalBlockers;

  return {
    percentage,
    level,
    isReady,
    hasCriticalBlockers,
    criticalBlockerCount: criticalBlockers.length,
  };
}
