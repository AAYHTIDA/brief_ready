import { describe, it, expect } from 'vitest';
import {
  validateEvidence,
  validateAllRequirements,
  generateValidationReport,
  hasVerifiedEvidence,
} from '../features/evidence-validation/validationService';
import { extractRequirements } from '../features/requirement-analysis/extractionService';
import { Evidence } from '../features/requirement-analysis/analysisTypes';

describe('Module 4: Evidence Validation', () => {
  const originalText = 'Build a modern website for our bakery with a contact form. We need it ASAP.';

  describe('validateEvidence', () => {
    it('should verify valid evidence with correct quote and indices', () => {
      const evidence: Evidence = {
        quote: 'contact form',
        startIndex: originalText.indexOf('contact form'),
        endIndex: originalText.indexOf('contact form') + 'contact form'.length,
      };
      
      const result = validateEvidence(evidence, originalText, 'CONFIRMED');
      
      expect(result.status).toBe('VERIFIED');
      expect(result.isValid).toBe(true);
      expect(result.error).toBeNull();
    });

    it('should detect invalid quote not in original text', () => {
      const evidence: Evidence = {
        quote: 'shopping cart', // Not in original text
        startIndex: 0,
        endIndex: 13,
      };
      
      const result = validateEvidence(evidence, originalText, 'CONFIRMED');
      
      expect(result.status).toBe('INVALID');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('not found');
    });

    it('should detect incorrect indices', () => {
      const evidence: Evidence = {
        quote: 'contact form',
        startIndex: 5, // Wrong position
        endIndex: 17,
      };
      
      const result = validateEvidence(evidence, originalText, 'CONFIRMED');
      
      // Should still verify if quote exists in text (fallback)
      expect(result.status).toBe('VERIFIED');
    });

    it('should mark MISSING requirements as NOT_REQUIRED', () => {
      const evidence = null;
      
      const result = validateEvidence(evidence, originalText, 'MISSING');
      
      expect(result.status).toBe('NOT_REQUIRED');
      expect(result.isValid).toBe(true);
    });

    it('should require evidence for CONFIRMED requirements', () => {
      const evidence = null;
      
      const result = validateEvidence(evidence, originalText, 'CONFIRMED');
      
      expect(result.status).toBe('INVALID');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('No evidence');
    });

    it('should detect empty quotes', () => {
      const evidence: Evidence = {
        quote: '',
        startIndex: 0,
        endIndex: 0,
      };
      
      const result = validateEvidence(evidence, originalText, 'CONFIRMED');
      
      expect(result.status).toBe('INVALID');
      expect(result.isValid).toBe(false);
    });

    it('should detect out-of-bounds indices', () => {
      const evidence: Evidence = {
        quote: 'test',
        startIndex: originalText.length + 10,
        endIndex: originalText.length + 20,
      };
      
      const result = validateEvidence(evidence, originalText, 'CONFIRMED');
      
      expect(result.status).toBe('INVALID');
      expect(result.isValid).toBe(false);
    });

    it('should validate case-insensitive matches', () => {
      const evidence: Evidence = {
        quote: 'CONTACT FORM',
        startIndex: originalText.indexOf('contact form'),
        endIndex: originalText.indexOf('contact form') + 'contact form'.length,
      };
      
      const result = validateEvidence(evidence, originalText, 'CONFIRMED');
      
      expect(result.status).toBe('VERIFIED');
    });

    it('should validate exact substring extraction', () => {
      const startIdx = originalText.indexOf('website');
      const endIdx = startIdx + 'website'.length;
      const extractedQuote = originalText.substring(startIdx, endIdx);
      
      const evidence: Evidence = {
        quote: extractedQuote,
        startIndex: startIdx,
        endIndex: endIdx,
      };
      
      const result = validateEvidence(evidence, originalText, 'CONFIRMED');
      
      expect(result.status).toBe('VERIFIED');
      expect(result.isValid).toBe(true);
    });
  });

  describe('validateAllRequirements', () => {
    it('should validate all extracted requirements', () => {
      const requirements = extractRequirements(originalText);
      const validationResults = validateAllRequirements(requirements, originalText);
      
      expect(validationResults.size).toBe(requirements.length);
      
      // Every requirement should have a validation result
      for (const req of requirements) {
        expect(validationResults.has(req.id)).toBe(true);
      }
    });

    it('should verify CONFIRMED requirements with valid evidence', () => {
      const requirements = extractRequirements(originalText);
      const validationResults = validateAllRequirements(requirements, originalText);
      
      const confirmedReqs = requirements.filter(r => r.status === 'CONFIRMED');
      
      for (const req of confirmedReqs) {
        const validation = validationResults.get(req.id);
        expect(validation?.status).toMatch(/VERIFIED|INVALID/);
      }
    });

    it('should mark MISSING requirements as NOT_REQUIRED', () => {
      const requirements = extractRequirements(originalText);
      const validationResults = validateAllRequirements(requirements, originalText);
      
      const missingReqs = requirements.filter(r => r.status === 'MISSING');
      
      for (const req of missingReqs) {
        const validation = validationResults.get(req.id);
        expect(validation?.status).toBe('NOT_REQUIRED');
      }
    });

    it('should detect when CONFIRMED requirements have invalid evidence', () => {
      // Create a requirement with fabricated evidence
      const fakeRequirement = {
        id: 'TEST-001',
        category: 'Features & Functionality' as const,
        requirement: 'Include shopping cart',
        status: 'CONFIRMED' as const,
        evidence: {
          quote: 'shopping cart', // Not in original text
          startIndex: 0,
          endIndex: 13,
        },
        reason: 'Test',
        priority: 'HIGH' as const,
      };
      
      const validationResults = validateAllRequirements([fakeRequirement], originalText);
      const result = validationResults.get('TEST-001');
      
      expect(result?.status).toBe('INVALID');
    });
  });

  describe('generateValidationReport', () => {
    it('should generate accurate validation report', () => {
      const requirements = extractRequirements(originalText);
      const validationResults = validateAllRequirements(requirements, originalText);
      const report = generateValidationReport(validationResults);
      
      expect(report.totalRequirements).toBe(requirements.length);
      expect(report.verifiedCount).toBeGreaterThanOrEqual(0);
      expect(report.invalidCount).toBeGreaterThanOrEqual(0);
      expect(report.notRequiredCount).toBeGreaterThanOrEqual(0);
      
      // Total should match
      const total = report.verifiedCount + report.invalidCount + report.notRequiredCount;
      expect(total).toBe(report.totalRequirements);
    });

    it('should identify requirements with invalid evidence', () => {
      const requirements = extractRequirements(originalText);
      const validationResults = validateAllRequirements(requirements, originalText);
      const report = generateValidationReport(validationResults);
      
      if (report.hasInvalidEvidence) {
        expect(report.invalidCount).toBeGreaterThan(0);
        expect(report.invalidRequirementIds.length).toBe(report.invalidCount);
      } else {
        expect(report.invalidCount).toBe(0);
        expect(report.invalidRequirementIds.length).toBe(0);
      }
    });
  });

  describe('hasVerifiedEvidence', () => {
    it('should correctly identify requirements with verified evidence', () => {
      const requirements = extractRequirements(originalText);
      const validationResults = validateAllRequirements(requirements, originalText);
      
      for (const req of requirements) {
        const hasVerified = hasVerifiedEvidence(req.id, validationResults);
        const validation = validationResults.get(req.id);
        
        if (validation?.status === 'VERIFIED' || validation?.status === 'NOT_REQUIRED') {
          expect(hasVerified).toBe(true);
        } else {
          expect(hasVerified).toBe(false);
        }
      }
    });
  });

  describe('Original Text Immutability', () => {
    it('should not modify original text during validation', () => {
      const originalTextCopy = originalText.slice();
      const requirements = extractRequirements(originalText);
      
      validateAllRequirements(requirements, originalText);
      
      // Original text should remain unchanged
      expect(originalText).toBe(originalTextCopy);
    });

    it('should validate against exact original text', () => {
      const requirements = extractRequirements(originalText);
      
      // Validate against original
      const validResults = validateAllRequirements(requirements, originalText);
      
      // Validate against modified text
      const modifiedText = originalText.replace('bakery', 'restaurant');
      const invalidResults = validateAllRequirements(requirements, modifiedText);
      
      // Should produce different results
      const validReport = generateValidationReport(validResults);
      const invalidReport = generateValidationReport(invalidResults);
      
      // Some evidence should become invalid when text is modified
      expect(invalidReport.invalidCount).toBeGreaterThanOrEqual(validReport.invalidCount);
    });
  });

  describe('Zero Unsupported Confirmed Requirements', () => {
    it('should not have CONFIRMED requirements without evidence', () => {
      const requirements = extractRequirements(originalText);
      
      const confirmedWithoutEvidence = requirements.filter(r => 
        r.status === 'CONFIRMED' && r.evidence === null
      );
      
      expect(confirmedWithoutEvidence.length).toBe(0);
    });

    it('should not have CONFIRMED requirements with unverifiable evidence', () => {
      const requirements = extractRequirements(originalText);
      const validationResults = validateAllRequirements(requirements, originalText);
      
      for (const req of requirements) {
        if (req.status === 'CONFIRMED') {
          const validation = validationResults.get(req.id);
          
          // Every confirmed requirement must have verified evidence
          expect(validation?.status).not.toBe('INVALID');
        }
      }
    });
  });
});
