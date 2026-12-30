/**
 * Module 4: Evidence Validation Service
 * Verifies that requirement evidence exists in the original text
 */

import { Requirement, Evidence } from '../requirement-analysis/analysisTypes';
import { ValidationResult, ValidationStatus, ValidationReport } from './evidenceTypes';

/**
 * Validates a single piece of evidence against the original text
 */
export function validateEvidence(
  evidence: Evidence | null,
  originalText: string,
  requirementStatus: string
): ValidationResult {
  const now = new Date().toISOString();
  const requirementId = `validation-${Date.now()}`;

  // MISSING requirements don't need evidence
  if (requirementStatus === 'MISSING') {
    return {
      requirementId,
      status: 'NOT_REQUIRED',
      isValid: true,
      error: null,
      validatedAt: now,
    };
  }

  // CONFIRMED and UNCLEAR requirements must have evidence
  if (!evidence) {
    return {
      requirementId,
      status: 'INVALID',
      isValid: false,
      error: 'No evidence provided for confirmed/unclear requirement',
      validatedAt: now,
    };
  }

  // Validate the quote exists in original text
  const { quote, startIndex, endIndex } = evidence;

  // Check if quote is empty
  if (!quote || quote.trim().length === 0) {
    return {
      requirementId,
      status: 'INVALID',
      isValid: false,
      error: 'Evidence quote is empty',
      validatedAt: now,
    };
  }

  // Check if indices are valid
  if (startIndex < 0 || endIndex < 0 || startIndex >= endIndex) {
    return {
      requirementId,
      status: 'INVALID',
      isValid: false,
      error: 'Invalid evidence indices',
      validatedAt: now,
    };
  }

  // Check if indices are within text bounds
  if (startIndex >= originalText.length || endIndex > originalText.length) {
    return {
      requirementId,
      status: 'INVALID',
      isValid: false,
      error: 'Evidence indices out of bounds',
      validatedAt: now,
    };
  }

  // Extract the actual text at the specified position
  const extractedText = originalText.substring(startIndex, endIndex);

  // Exact match validation
  if (extractedText === quote) {
    return {
      requirementId,
      status: 'VERIFIED',
      isValid: true,
      error: null,
      validatedAt: now,
    };
  }

  // Case-insensitive match validation
  if (extractedText.toLowerCase() === quote.toLowerCase()) {
    return {
      requirementId,
      status: 'VERIFIED',
      isValid: true,
      error: null,
      validatedAt: now,
    };
  }

  // Check if quote exists anywhere in the original text (fallback)
  if (originalText.includes(quote)) {
    return {
      requirementId,
      status: 'VERIFIED',
      isValid: true,
      error: 'Quote found but indices may be incorrect',
      validatedAt: now,
    };
  }

  // Case-insensitive search fallback
  if (originalText.toLowerCase().includes(quote.toLowerCase())) {
    return {
      requirementId,
      status: 'VERIFIED',
      isValid: true,
      error: 'Quote found (case-insensitive) but indices may be incorrect',
      validatedAt: now,
    };
  }

  // Evidence is invalid
  return {
    requirementId,
    status: 'INVALID',
    isValid: false,
    error: 'Evidence quote not found in original text',
    validatedAt: now,
  };
}

/**
 * Validates all requirements against the original text
 */
export function validateAllRequirements(
  requirements: Requirement[],
  originalText: string
): Map<string, ValidationResult> {
  const results = new Map<string, ValidationResult>();

  for (const requirement of requirements) {
    const result = validateEvidence(
      requirement.evidence,
      originalText,
      requirement.status
    );
    
    // Update result with correct requirement ID
    result.requirementId = requirement.id;
    results.set(requirement.id, result);
  }

  return results;
}

/**
 * Generates a validation report
 */
export function generateValidationReport(
  validationResults: Map<string, ValidationResult>
): ValidationReport {
  let verifiedCount = 0;
  let invalidCount = 0;
  let notRequiredCount = 0;
  const invalidRequirementIds: string[] = [];

  for (const [reqId, result] of validationResults.entries()) {
    if (result.status === 'VERIFIED') {
      verifiedCount++;
    } else if (result.status === 'INVALID') {
      invalidCount++;
      invalidRequirementIds.push(reqId);
    } else if (result.status === 'NOT_REQUIRED') {
      notRequiredCount++;
    }
  }

  return {
    totalRequirements: validationResults.size,
    verifiedCount,
    invalidCount,
    notRequiredCount,
    hasInvalidEvidence: invalidCount > 0,
    invalidRequirementIds,
  };
}

/**
 * Checks if a requirement has verified evidence
 */
export function hasVerifiedEvidence(
  requirementId: string,
  validationResults: Map<string, ValidationResult>
): boolean {
  const result = validationResults.get(requirementId);
  return result?.status === 'VERIFIED' || result?.status === 'NOT_REQUIRED';
}

/**
 * Filters requirements to only include those with verified evidence
 */
export function filterVerifiedRequirements(
  requirements: Requirement[],
  validationResults: Map<string, ValidationResult>
): Requirement[] {
  return requirements.filter(req => {
    const result = validationResults.get(req.id);
    return result?.status === 'VERIFIED' || result?.status === 'NOT_REQUIRED';
  });
}
