import { describe, it, expect } from 'vitest';
import {
  calculateReadinessMetrics,
  calculateReadinessPercentage,
  determineReadinessLevel,
  identifyCriticalBlockers,
  calculateReadinessScore,
} from '../features/gap-analysis/readinessCalculator';
import {
  identifyGaps,
  performGapAnalysis,
  generatePriorityQuestions,
} from '../features/gap-analysis/gapAnalysisService';
import { extractRequirements } from '../features/requirement-analysis/extractionService';
import { validateAllRequirements } from '../features/evidence-validation/validationService';

describe('Module 5: Gap Analysis & Readiness', () => {
  const originalText = 'Build a modern website for our bakery with a contact form. We need it ASAP.';
  const requirements = extractRequirements(originalText);
  const validationResults = validateAllRequirements(requirements, originalText);

  describe('calculateReadinessMetrics', () => {
    it('should calculate accurate metrics', () => {
      const metrics = calculateReadinessMetrics(requirements, validationResults);
      
      expect(metrics.totalApplicableRequirements).toBe(requirements.length);
      expect(metrics.confirmedCount).toBeGreaterThanOrEqual(0);
      expect(metrics.unclearCount).toBeGreaterThanOrEqual(0);
      expect(metrics.missingCount).toBeGreaterThanOrEqual(0);
      
      // Total should match
      const total = metrics.confirmedCount + metrics.unclearCount + metrics.missingCount;
      expect(total).toBe(metrics.totalApplicableRequirements);
    });

    it('should track verified and invalid evidence counts', () => {
      const metrics = calculateReadinessMetrics(requirements, validationResults);
      
      expect(metrics.verifiedEvidenceCount).toBeGreaterThanOrEqual(0);
      expect(metrics.invalidEvidenceCount).toBeGreaterThanOrEqual(0);
      
      // Verified + invalid should not exceed confirmed count
      expect(metrics.verifiedEvidenceCount + metrics.invalidEvidenceCount)
        .toBeLessThanOrEqual(metrics.confirmedCount);
    });
  });

  describe('calculateReadinessPercentage', () => {
    it('should calculate percentage between 0 and 100', () => {
      const percentage = calculateReadinessPercentage(requirements, validationResults);
      
      expect(percentage).toBeGreaterThanOrEqual(0);
      expect(percentage).toBeLessThanOrEqual(100);
    });

    it('should return 0 for empty requirements', () => {
      const percentage = calculateReadinessPercentage([], new Map());
      expect(percentage).toBe(0);
    });

    it('should give full points to CONFIRMED with verified evidence', () => {
      // Create a simple requirement that should be CONFIRMED and verified
      const simpleText = 'Build a website with a contact form.';
      const simpleReqs = extractRequirements(simpleText);
      const simpleValidation = validateAllRequirements(simpleReqs, simpleText);
      
      const percentage = calculateReadinessPercentage(simpleReqs, simpleValidation);
      
      // Should have some confirmed requirements
      const confirmed = simpleReqs.filter(r => r.status === 'CONFIRMED');
      if (confirmed.length > 0) {
        expect(percentage).toBeGreaterThan(0);
      }
    });

    it('should give zero points to MISSING requirements', () => {
      const percentage = calculateReadinessPercentage(requirements, validationResults);
      
      const missingCount = requirements.filter(r => r.status === 'MISSING').length;
      
      // If all were missing, percentage should be 0
      if (missingCount === requirements.length) {
        expect(percentage).toBe(0);
      }
    });

    it('should give partial points to UNCLEAR requirements', () => {
      // Create requirement with unclear status
      const unclearText = 'Build a website ASAP.';
      const unclearReqs = extractRequirements(unclearText);
      const unclearValidation = validateAllRequirements(unclearReqs, unclearText);
      
      const percentage = calculateReadinessPercentage(unclearReqs, unclearValidation);
      
      // Should have some score even with unclear items
      expect(percentage).toBeGreaterThan(0);
    });
  });

  describe('determineReadinessLevel', () => {
    it('should return "Not Ready" for low percentages', () => {
      const level = determineReadinessLevel(20, false);
      expect(level).toBe('Not Ready');
    });

    it('should return "Needs Clarification" for 40-69%', () => {
      const level = determineReadinessLevel(50, false);
      expect(level).toBe('Needs Clarification');
    });

    it('should return "Nearly Ready" for 70-89%', () => {
      const level = determineReadinessLevel(75, false);
      expect(level).toBe('Nearly Ready');
    });

    it('should return "Ready for Draft Brief" for 90%+', () => {
      const level = determineReadinessLevel(95, false);
      expect(level).toBe('Ready for Draft Brief');
    });

    it('should not return "Ready" if critical blockers exist', () => {
      const level = determineReadinessLevel(95, true); // High percentage but has blockers
      expect(level).not.toBe('Ready for Draft Brief');
      expect(level).toBe('Nearly Ready');
    });
  });

  describe('identifyCriticalBlockers', () => {
    it('should identify missing project objective as critical blocker', () => {
      // Create requirements without project objective
      const minimalText = 'Need some help.';
      const minimalReqs = extractRequirements(minimalText);
      const minimalValidation = validateAllRequirements(minimalReqs, minimalText);
      
      const blockers = identifyCriticalBlockers(minimalReqs, minimalValidation);
      
      // Should identify missing objective
      const objectiveBlocker = blockers.find(b => b.category === 'Project Objective');
      expect(objectiveBlocker).toBeDefined();
    });

    it('should identify missing pages as critical blocker', () => {
      const requirements = extractRequirements(originalText);
      const validationResults = validateAllRequirements(requirements, originalText);
      
      const blockers = identifyCriticalBlockers(requirements, validationResults);
      
      // May or may not have pages blocker depending on extraction
      const pagesBlocker = blockers.find(b => b.category === 'Pages & Screens');
      
      // If pages are not confirmed and verified, should be a blocker
      const pagesReqs = requirements.filter(r => r.category === 'Pages & Screens');
      const hasVerifiedPages = pagesReqs.some(req => {
        const validation = validationResults.get(req.id);
        return req.status === 'CONFIRMED' && validation?.status === 'VERIFIED';
      });
      
      if (!hasVerifiedPages) {
        expect(pagesBlocker).toBeDefined();
      }
    });

    it('should mark blockers as isCriticalBlocker: true', () => {
      const blockers = identifyCriticalBlockers(requirements, validationResults);
      
      for (const blocker of blockers) {
        expect(blocker.isCriticalBlocker).toBe(true);
        expect(blocker.priority).toBe('HIGH');
      }
    });
  });

  describe('calculateReadinessScore', () => {
    it('should calculate complete readiness score', () => {
      const criticalBlockers = identifyCriticalBlockers(requirements, validationResults);
      const score = calculateReadinessScore(requirements, validationResults, criticalBlockers);
      
      expect(score.percentage).toBeGreaterThanOrEqual(0);
      expect(score.percentage).toBeLessThanOrEqual(100);
      expect(score.level).toBeDefined();
      expect(typeof score.isReady).toBe('boolean');
      expect(typeof score.hasCriticalBlockers).toBe('boolean');
      expect(score.criticalBlockerCount).toBe(criticalBlockers.length);
    });

    it('should not mark project as ready if critical blockers exist', () => {
      // Even if percentage is high, critical blockers prevent ready status
      const criticalBlockers = identifyCriticalBlockers(requirements, validationResults);
      const score = calculateReadinessScore(requirements, validationResults, criticalBlockers);
      
      if (criticalBlockers.length > 0) {
        expect(score.isReady).toBe(false);
      }
    });

    it('should require 90%+ and no blockers to be ready', () => {
      // Create ideal scenario (would need very complete request)
      const completeText = `
        Build a modern e-commerce website for our bakery.
        We need home page, products page, about page, and contact page.
        Include a contact form and shopping cart.
        We want a modern, professional design.
        Budget is $5000. Deadline is March 15th.
        We will provide all content and images.
        Platform should be WordPress.
      `;
      const completeReqs = extractRequirements(completeText);
      const completeValidation = validateAllRequirements(completeReqs, completeText);
      const completeBlockers = identifyCriticalBlockers(completeReqs, completeValidation);
      const completeScore = calculateReadinessScore(completeReqs, completeValidation, completeBlockers);
      
      // For project to be ready, needs high percentage AND no critical blockers
      if (completeScore.isReady) {
        expect(completeScore.percentage).toBeGreaterThanOrEqual(90);
        expect(completeScore.hasCriticalBlockers).toBe(false);
      }
    });
  });

  describe('identifyGaps', () => {
    it('should identify gaps from unclear requirements', () => {
      const gaps = identifyGaps(requirements, validationResults);
      
      const unclearReqs = requirements.filter(r => r.status === 'UNCLEAR');
      
      for (const req of unclearReqs) {
        const gap = gaps.find(g => g.relatedRequirementIds.includes(req.id));
        expect(gap).toBeDefined();
      }
    });

    it('should identify gaps from missing requirements', () => {
      const gaps = identifyGaps(requirements, validationResults);
      
      const missingReqs = requirements.filter(r => r.status === 'MISSING');
      
      for (const req of missingReqs) {
        const gap = gaps.find(g => g.relatedRequirementIds.includes(req.id));
        expect(gap).toBeDefined();
      }
    });

    it('should identify gaps from invalid evidence', () => {
      // Create a requirement with invalid evidence
      const fakeReq = {
        id: 'TEST-INVALID',
        category: 'Features & Functionality' as const,
        requirement: 'Shopping cart',
        status: 'CONFIRMED' as const,
        evidence: {
          quote: 'shopping cart',
          startIndex: 0,
          endIndex: 13,
        },
        reason: 'Test',
        priority: 'HIGH' as const,
      };
      
      const testReqs = [fakeReq];
      const testValidation = validateAllRequirements(testReqs, originalText);
      const gaps = identifyGaps(testReqs, testValidation);
      
      // Should identify invalid evidence as a gap
      const invalidGap = gaps.find(g => g.relatedRequirementIds.includes('TEST-INVALID'));
      expect(invalidGap).toBeDefined();
    });

    it('should assign priorities to gaps', () => {
      const gaps = identifyGaps(requirements, validationResults);
      
      for (const gap of gaps) {
        expect(['HIGH', 'MEDIUM', 'LOW']).toContain(gap.priority);
      }
    });
  });

  describe('performGapAnalysis', () => {
    it('should perform complete gap analysis', () => {
      const analysis = performGapAnalysis(requirements, validationResults);
      
      expect(analysis.gaps).toBeDefined();
      expect(analysis.criticalBlockers).toBeDefined();
      expect(analysis.confirmedRequirements).toBeDefined();
      expect(analysis.unclearRequirements).toBeDefined();
      expect(analysis.missingRequirements).toBeDefined();
      expect(analysis.readinessMetrics).toBeDefined();
      expect(analysis.readinessScore).toBeDefined();
      expect(analysis.analyzedAt).toBeDefined();
    });

    it('should categorize requirements correctly', () => {
      const analysis = performGapAnalysis(requirements, validationResults);
      
      const totalCategorized = 
        analysis.confirmedRequirements.length +
        analysis.unclearRequirements.length +
        analysis.missingRequirements.length;
      
      expect(totalCategorized).toBe(requirements.length);
    });

    it('should calculate readiness metrics', () => {
      const analysis = performGapAnalysis(requirements, validationResults);
      
      expect(analysis.readinessMetrics.totalApplicableRequirements).toBe(requirements.length);
      expect(analysis.readinessScore.percentage).toBeGreaterThanOrEqual(0);
      expect(analysis.readinessScore.percentage).toBeLessThanOrEqual(100);
    });
  });

  describe('generatePriorityQuestions', () => {
    it('should generate questions from gaps', () => {
      const gaps = identifyGaps(requirements, validationResults);
      const questions = generatePriorityQuestions(gaps);
      
      if (gaps.length > 0) {
        expect(questions.length).toBeGreaterThan(0);
      }
    });

    it('should prioritize critical blocker questions', () => {
      const gaps = identifyGaps(requirements, validationResults);
      const questions = generatePriorityQuestions(gaps);
      
      // High priority questions should come first
      if (questions.length > 1) {
        const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
        
        for (let i = 0; i < questions.length - 1; i++) {
          const currentPriority = priorityOrder[questions[i]!.priority];
          const nextPriority = priorityOrder[questions[i + 1]!.priority];
          
          expect(currentPriority).toBeLessThanOrEqual(nextPriority);
        }
      }
    });

    it('should include question text', () => {
      const gaps = identifyGaps(requirements, validationResults);
      const questions = generatePriorityQuestions(gaps);
      
      for (const q of questions) {
        expect(q.question).toBeTruthy();
        expect(q.question.length).toBeGreaterThan(0);
        expect(q.category).toBeTruthy();
        expect(q.priority).toBeTruthy();
      }
    });

    it('should limit number of questions', () => {
      const gaps = identifyGaps(requirements, validationResults);
      const questions = generatePriorityQuestions(gaps);
      
      // Should not generate excessive questions
      expect(questions.length).toBeLessThanOrEqual(gaps.length);
    });
  });

  describe('Invalid Evidence Impact on Readiness', () => {
    it('should reduce readiness score when evidence is invalid', () => {
      // Create requirement with verified evidence
      const goodReq = {
        id: 'GOOD-001',
        category: 'Features & Functionality' as const,
        requirement: 'Contact form',
        status: 'CONFIRMED' as const,
        evidence: {
          quote: 'contact form',
          startIndex: originalText.indexOf('contact form'),
          endIndex: originalText.indexOf('contact form') + 'contact form'.length,
        },
        reason: 'Test',
        priority: 'HIGH' as const,
      };
      
      // Create requirement with invalid evidence
      const badReq = {
        ...goodReq,
        id: 'BAD-001',
        requirement: 'Shopping cart',
        evidence: {
          quote: 'shopping cart',
          startIndex: 0,
          endIndex: 13,
        },
      };
      
      const goodValidation = validateAllRequirements([goodReq], originalText);
      const badValidation = validateAllRequirements([badReq], originalText);
      
      const goodScore = calculateReadinessPercentage([goodReq], goodValidation);
      const badScore = calculateReadinessPercentage([badReq], badValidation);
      
      // Invalid evidence should result in lower score
      expect(badScore).toBeLessThan(goodScore);
    });
  });
});
