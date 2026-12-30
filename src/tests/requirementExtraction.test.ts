import { describe, it, expect } from 'vitest';
import { extractRequirements, generateExtractionResult } from '../features/requirement-analysis/extractionService';

describe('Module 3: Requirement Extraction', () => {
  describe('extractRequirements', () => {
    it('should extract project objective from bakery example', () => {
      const text = 'Build a modern website for our bakery with a contact form. We need it ASAP.';
      const requirements = extractRequirements(text);
      
      const projectObjective = requirements.find(r => r.category === 'Project Objective');
      expect(projectObjective).toBeDefined();
      expect(projectObjective?.status).toBe('CONFIRMED');
      expect(projectObjective?.evidence).toBeDefined();
    });

    it('should extract confirmed features from text', () => {
      const text = 'Build a website with a contact form and login functionality.';
      const requirements = extractRequirements(text);
      
      const features = requirements.filter(r => r.category === 'Features & Functionality');
      expect(features.length).toBeGreaterThan(0);
      
      const contactForm = features.find(r => r.requirement.toLowerCase().includes('contact form'));
      expect(contactForm).toBeDefined();
      expect(contactForm?.status).toBe('CONFIRMED');
    });

    it('should mark ASAP timeline as UNCLEAR', () => {
      const text = 'Build a website for our bakery. We need it ASAP.';
      const requirements = extractRequirements(text);
      
      const timeline = requirements.find(r => 
        r.category === 'Timeline' && r.status === 'UNCLEAR'
      );
      expect(timeline).toBeDefined();
      expect(timeline?.clarificationQuestion).toBeDefined();
    });

    it('should identify MISSING requirements', () => {
      const text = 'Build a modern website for our bakery.';
      const requirements = extractRequirements(text);
      
      const missingReqs = requirements.filter(r => r.status === 'MISSING');
      expect(missingReqs.length).toBeGreaterThan(0);
      
      // Should identify missing pages/screens
      const missingPages = missingReqs.find(r => r.category === 'Pages & Screens');
      expect(missingPages).toBeDefined();
    });

    it('should not fabricate evidence for MISSING requirements', () => {
      const text = 'Build a website.';
      const requirements = extractRequirements(text);
      
      const missingReqs = requirements.filter(r => r.status === 'MISSING');
      
      for (const req of missingReqs) {
        expect(req.evidence).toBeNull();
      }
    });

    it('should handle empty input', () => {
      const requirements = extractRequirements('');
      expect(requirements).toEqual([]);
    });

    it('should handle whitespace-only input', () => {
      const requirements = extractRequirements('   \n\t  ');
      expect(requirements).toEqual([]);
    });

    it('should extract design preferences', () => {
      const text = 'Create a modern website with professional design.';
      const requirements = extractRequirements(text);
      
      const design = requirements.find(r => r.category === 'Design Preferences');
      expect(design).toBeDefined();
      expect(design?.status).toBe('CONFIRMED');
    });

    it('should include clarification questions for UNCLEAR and MISSING', () => {
      const text = 'Build a website ASAP.';
      const requirements = extractRequirements(text);
      
      const needsClarification = requirements.filter(r => 
        r.status === 'UNCLEAR' || r.status === 'MISSING'
      );
      
      for (const req of needsClarification) {
        if (req.status !== 'CONFIRMED') {
          expect(req.clarificationQuestion).toBeDefined();
        }
      }
    });

    it('should not mark inferred information as CONFIRMED', () => {
      const text = 'Build a website.'; // Very minimal request
      const requirements = extractRequirements(text);
      
      // Pages, tech stack, content, etc. should be MISSING, not CONFIRMED
      const confirmed = requirements.filter(r => r.status === 'CONFIRMED');
      
      for (const req of confirmed) {
        expect(req.evidence).not.toBeNull();
        expect(req.evidence?.quote).toBeTruthy();
      }
    });
  });

  describe('generateExtractionResult', () => {
    it('should count requirements correctly', () => {
      const text = 'Build a modern website with a contact form. We need it ASAP.';
      const requirements = extractRequirements(text);
      const result = generateExtractionResult(requirements, text);
      
      expect(result.totalRequirements).toBe(requirements.length);
      expect(result.confirmedCount).toBeGreaterThan(0);
      expect(result.sourceTextLength).toBe(text.length);
      expect(result.extractedAt).toBeDefined();
    });

    it('should categorize requirements correctly', () => {
      const text = 'Build a modern website with a contact form. We need it ASAP.';
      const requirements = extractRequirements(text);
      const result = generateExtractionResult(requirements, text);
      
      const totalCounted = result.confirmedCount + result.unclearCount + result.missingCount;
      expect(totalCounted).toBe(result.totalRequirements);
    });
  });

  describe('Evidence Linking', () => {
    it('should link evidence to source text for CONFIRMED requirements', () => {
      const text = 'Build a website with a contact form.';
      const requirements = extractRequirements(text);
      
      const confirmed = requirements.filter(r => r.status === 'CONFIRMED');
      
      for (const req of confirmed) {
        expect(req.evidence).not.toBeNull();
        expect(req.evidence?.quote).toBeTruthy();
        expect(req.evidence?.startIndex).toBeGreaterThanOrEqual(0);
        expect(req.evidence?.endIndex).toBeGreaterThan(req.evidence?.startIndex || 0);
        
        // Verify evidence exists in source text
        const quote = req.evidence?.quote || '';
        expect(text.toLowerCase()).toContain(quote.toLowerCase());
      }
    });

    it('should include position indices in evidence', () => {
      const text = 'Build a website with contact form.';
      const requirements = extractRequirements(text);
      
      const withEvidence = requirements.filter(r => r.evidence !== null);
      
      for (const req of withEvidence) {
        expect(typeof req.evidence?.startIndex).toBe('number');
        expect(typeof req.evidence?.endIndex).toBe('number');
        expect(req.evidence?.startIndex).toBeLessThan(text.length);
        expect(req.evidence?.endIndex).toBeLessThanOrEqual(text.length);
      }
    });
  });

  describe('Priority Assignment', () => {
    it('should assign HIGH priority to critical requirements', () => {
      const text = 'Build a modern website for our bakery with a contact form.';
      const requirements = extractRequirements(text);
      
      const projectObjective = requirements.find(r => r.category === 'Project Objective');
      expect(projectObjective?.priority).toBe('HIGH');
    });

    it('should assign priorities to requirements', () => {
      const text = 'Build a modern website with contact form. We need it ASAP.';
      const requirements = extractRequirements(text);
      
      // All requirements should have a priority
      for (const req of requirements) {
        expect(['HIGH', 'MEDIUM', 'LOW']).toContain(req.priority);
      }
    });
  });
});
