/**
 * Module 4: Evidence Validation
 * Type definitions for evidence validation
 */

import { Requirement, Evidence } from '../requirement-analysis/analysisTypes';

export type ValidationStatus = 'VERIFIED' | 'INVALID' | 'NOT_REQUIRED';

export interface ValidationResult {
  requirementId: string;
  status: ValidationStatus;
  isValid: boolean;
  error: string | null;
  validatedAt: string;
}

export interface EvidenceValidationState {
  validationResults: Map<string, ValidationResult>;
  validatedCount: number;
  invalidCount: number;
  notRequiredCount: number;
  lastValidatedAt: string | null;
}

export interface ValidationReport {
  totalRequirements: number;
  verifiedCount: number;
  invalidCount: number;
  notRequiredCount: number;
  hasInvalidEvidence: boolean;
  invalidRequirementIds: string[];
}
