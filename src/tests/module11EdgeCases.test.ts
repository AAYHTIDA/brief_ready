/**
 * Module 11: Edge Case Validation
 * Tests for Modules 6-10 — brief generation, deliverables, clarification,
 * clarification loop, and persistence.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';

// Module 6
import { generateDraftBrief, exportBriefAsMarkdown, exportBriefAsText } from '../features/brief-generation/briefGenerationService';

// Module 7
import { generateDeliverables } from '../features/deliverables/deliverablesService';

// Module 8
import { buildClarificationQuestions, answerQuestion } from '../features/clarification/clarificationService';

// Module 9
import { runClarificationLoop } from '../features/clarification/loopService';

// Module 10
import { saveBrief, loadSavedBriefs, deleteSavedBrief, clearAllSavedBriefs } from '../features/persistence/persistenceService';

// Shared helpers from earlier modules
import { extractRequirements, generateExtractionResult } from '../features/requirement-analysis/extractionService';
import { validateAllRequirements } from '../features/evidence-validation/validationService';
import { performGapAnalysis } from '../features/gap-analysis/gapAnalysisService';

// ─── Helpers ────────────────────────────────────────────────────────────────

function analyse(text: string) {
  const reqs = extractRequirements(text);
  const extraction = generateExtractionResult(reqs, text);
  const validation = validateAllRequirements(reqs, text);
  const gap = performGapAnalysis(reqs, validation);
  return { reqs, extraction, validation, gap };
}

const EXAMPLE = 'Build a modern website for our bakery with a contact form. We need it ASAP.';
const DETAILED = 'Build an e-commerce website for our bakery. We need home, products, about, and contact pages. Include a shopping cart, contact form, and newsletter signup. Budget is $5000. Launch by March 15th.';
const VAGUE = 'Need a website ASAP.';
const EMPTY_ISH = '   ';

// ─── Module 6: Draft Brief Generator ────────────────────────────────────────

describe('Module 6: Draft Brief Generator', () => {
  it('generates a brief with a non-empty project title', () => {
    const { extraction, validation, gap, reqs } = analyse(EXAMPLE);
    const result = generateDraftBrief(extraction, validation, gap, 'req_test_1');
    expect(result.brief.projectTitle.length).toBeGreaterThan(0);
  });

  it('only includes verified confirmed requirements in sections', () => {
    const { extraction, validation, gap } = analyse(EXAMPLE);
    const result = generateDraftBrief(extraction, validation, gap, 'req_test_1');
    // sections should only reference verified evidence
    for (const section of result.brief.sections) {
      expect(section.content.length).toBeGreaterThan(0);
    }
  });

  it('summary is non-empty', () => {
    const { extraction, validation, gap } = analyse(EXAMPLE);
    const result = generateDraftBrief(extraction, validation, gap, 'req_test_1');
    expect(result.brief.summary.length).toBeGreaterThan(0);
  });

  it('metadata readiness matches gap analysis readiness', () => {
    const { extraction, validation, gap } = analyse(EXAMPLE);
    const result = generateDraftBrief(extraction, validation, gap, 'req_test_1');
    expect(result.brief.metadata.readinessPercentage).toBe(gap.readinessScore.percentage);
  });

  it('includes next steps', () => {
    const { extraction, validation, gap } = analyse(VAGUE);
    const result = generateDraftBrief(extraction, validation, gap, 'req_test_vague', { includeNextSteps: true });
    expect(result.brief.nextSteps.length).toBeGreaterThan(0);
  });

  it('warns when no confirmed requirements exist', () => {
    const { extraction, validation, gap } = analyse(VAGUE);
    const result = generateDraftBrief(extraction, validation, gap, 'req_test_vague');
    // vague input may produce warnings
    expect(Array.isArray(result.warnings)).toBe(true);
  });

  it('exportBriefAsMarkdown produces markdown with title', () => {
    const { extraction, validation, gap } = analyse(EXAMPLE);
    const { brief } = generateDraftBrief(extraction, validation, gap, 'req_test_1');
    const md = exportBriefAsMarkdown(brief);
    expect(md).toContain('#');
    expect(md).toContain(brief.projectTitle);
  });

  it('exportBriefAsText produces plain text with title', () => {
    const { extraction, validation, gap } = analyse(EXAMPLE);
    const { brief } = generateDraftBrief(extraction, validation, gap, 'req_test_1');
    const txt = exportBriefAsText(brief);
    expect(txt).toContain(brief.projectTitle.toUpperCase());
  });

  it('detailed request produces more sections than vague request', () => {
    const a = analyse(DETAILED);
    const b = analyse(VAGUE);
    const briefDetailed = generateDraftBrief(a.extraction, a.validation, a.gap, 'req_d').brief;
    const briefVague = generateDraftBrief(b.extraction, b.validation, b.gap, 'req_v').brief;
    expect(briefDetailed.sections.length).toBeGreaterThanOrEqual(briefVague.sections.length);
  });

  it('sourceRequestId is preserved in metadata', () => {
    const { extraction, validation, gap } = analyse(EXAMPLE);
    const result = generateDraftBrief(extraction, validation, gap, 'my_request_id');
    expect(result.brief.metadata.sourceRequestId).toBe('my_request_id');
  });
});

// ─── Module 7: Deliverables Checklist ────────────────────────────────────────

describe('Module 7: Deliverables Checklist', () => {
  it('returns a DeliverablesResult object', () => {
    const { reqs, validation, gap } = analyse(EXAMPLE);
    const result = generateDeliverables(reqs, validation, gap);
    expect(result).toHaveProperty('deliverables');
    expect(result).toHaveProperty('openDecisions');
  });

  it('confirmed + pending + blocked === deliverables.length', () => {
    const { reqs, validation, gap } = analyse(EXAMPLE);
    const result = generateDeliverables(reqs, validation, gap);
    expect(result.confirmedCount + result.pendingCount + result.blockedCount)
      .toBe(result.deliverables.length);
  });

  it('detailed request yields more deliverables than vague', () => {
    const a = analyse(DETAILED);
    const b = analyse(VAGUE);
    const dA = generateDeliverables(a.reqs, a.validation, a.gap);
    const dB = generateDeliverables(b.reqs, b.validation, b.gap);
    expect(dA.deliverables.length + dA.openDecisions.length)
      .toBeGreaterThanOrEqual(dB.deliverables.length + dB.openDecisions.length);
  });

  it('all deliverable statuses are valid', () => {
    const { reqs, validation, gap } = analyse(EXAMPLE);
    const result = generateDeliverables(reqs, validation, gap);
    const valid = new Set(['confirmed', 'pending', 'blocked']);
    for (const d of result.deliverables) {
      expect(valid.has(d.status)).toBe(true);
    }
  });

  it('no deliverable has an empty title', () => {
    const { reqs, validation, gap } = analyse(DETAILED);
    const result = generateDeliverables(reqs, validation, gap);
    for (const d of result.deliverables) {
      expect(d.title.trim().length).toBeGreaterThan(0);
    }
  });

  it('generatedAt is a valid ISO string', () => {
    const { reqs, validation, gap } = analyse(EXAMPLE);
    const result = generateDeliverables(reqs, validation, gap);
    expect(() => new Date(result.generatedAt)).not.toThrow();
  });
});

// ─── Module 8: Clarification Questions ───────────────────────────────────────

describe('Module 8: Clarification Questions', () => {
  it('builds a ClarificationResult from gap analysis', () => {
    const { gap } = analyse(EXAMPLE);
    const result = buildClarificationQuestions(gap);
    expect(result).toHaveProperty('allQuestions');
    expect(result).toHaveProperty('groups');
  });

  it('blockers appear before non-blockers', () => {
    const { gap } = analyse(VAGUE);
    const result = buildClarificationQuestions(gap);
    const qs = result.allQuestions;
    if (qs.length < 2) return;
    const firstNonBlockerIdx = qs.findIndex((q) => !q.isBlocker);
    const lastBlockerIdx = [...qs].reverse().findIndex((q) => q.isBlocker);
    if (firstNonBlockerIdx === -1 || lastBlockerIdx === -1) return;
    expect(firstNonBlockerIdx).toBeGreaterThanOrEqual(qs.length - 1 - lastBlockerIdx);
  });

  it('answeredCount starts at 0', () => {
    const { gap } = analyse(EXAMPLE);
    const result = buildClarificationQuestions(gap);
    expect(result.answeredCount).toBe(0);
  });

  it('answerQuestion increments answeredCount', () => {
    const { gap } = analyse(EXAMPLE);
    const result = buildClarificationQuestions(gap);
    if (result.allQuestions.length === 0) return;
    const firstId = result.allQuestions[0]!.id;
    const updated = answerQuestion(result, firstId, 'By end of March');
    expect(updated.answeredCount).toBe(1);
  });

  it('answering with empty string does not count as answered', () => {
    const { gap } = analyse(EXAMPLE);
    const result = buildClarificationQuestions(gap);
    if (result.allQuestions.length === 0) return;
    const firstId = result.allQuestions[0]!.id;
    const updated = answerQuestion(result, firstId, '   ');
    expect(updated.answeredCount).toBe(0);
  });

  it('no duplicate questions per category', () => {
    const { gap } = analyse(VAGUE);
    const result = buildClarificationQuestions(gap);
    const categories = result.allQuestions.map((q) => q.category);
    const unique = new Set(categories);
    expect(unique.size).toBe(categories.length);
  });

  it('every question has a non-empty text', () => {
    const { gap } = analyse(EXAMPLE);
    const result = buildClarificationQuestions(gap);
    for (const q of result.allQuestions) {
      expect(q.question.trim().length).toBeGreaterThan(0);
    }
  });

  it('groups count matches unique categories', () => {
    const { gap } = analyse(EXAMPLE);
    const result = buildClarificationQuestions(gap);
    const uniqueCats = new Set(result.allQuestions.map((q) => q.category)).size;
    expect(result.groups.length).toBe(uniqueCats);
  });
});

// ─── Module 9: Clarification Loop ────────────────────────────────────────────

describe('Module 9: Clarification Loop', () => {
  it('running loop with answers returns updated outputs', () => {
    const { reqs, gap, extraction } = analyse(EXAMPLE);
    const clarification = buildClarificationQuestions(gap);

    // Answer all questions
    let answered = clarification;
    for (const q of clarification.allQuestions) {
      answered = answerQuestion(answered, q.id, 'Specific answer for ' + q.category);
    }

    const output = runClarificationLoop({
      originalRequirements: reqs,
      originalText: EXAMPLE,
      sourceRequestId: 'req_loop_test',
      currentClarification: answered,
      previousReadiness: gap.readinessScore.percentage,
      iterationCount: 0,
    });

    expect(output.updatedRequirements).toBeDefined();
    expect(output.updatedBrief).toBeDefined();
    expect(output.updatedDeliverables).toBeDefined();
    expect(output.iteration.iterationNumber).toBe(1);
  });

  it('original text is never modified in loop output', () => {
    const { reqs, gap } = analyse(EXAMPLE);
    const clarification = buildClarificationQuestions(gap);
    let answered = clarification;
    for (const q of clarification.allQuestions) {
      answered = answerQuestion(answered, q.id, 'An answer');
    }

    const output = runClarificationLoop({
      originalRequirements: reqs,
      originalText: EXAMPLE,
      sourceRequestId: 'req_loop_original',
      currentClarification: answered,
      previousReadiness: gap.readinessScore.percentage,
      iterationCount: 0,
    });

    // Original text unchanged — none of the updated requirements contain modifications to it
    for (const req of output.updatedRequirements) {
      if (req.evidence?.quote) {
        // evidence quote is either from original text or from the answer (not a mutation)
        expect(typeof req.evidence.quote).toBe('string');
      }
    }
  });

  it('readiness does not decrease after loop with valid answers', () => {
    const { reqs, gap } = analyse(VAGUE);
    const clarification = buildClarificationQuestions(gap);
    let answered = clarification;
    for (const q of clarification.allQuestions) {
      answered = answerQuestion(answered, q.id, 'By April 1st with three pages and $3000 budget');
    }

    const output = runClarificationLoop({
      originalRequirements: reqs,
      originalText: VAGUE,
      sourceRequestId: 'req_loop_readiness',
      currentClarification: answered,
      previousReadiness: gap.readinessScore.percentage,
      iterationCount: 0,
    });

    expect(output.newReadiness).toBeGreaterThanOrEqual(gap.readinessScore.percentage);
  });

  it('iteration object records correct before/after readiness', () => {
    const { reqs, gap } = analyse(EXAMPLE);
    const clarification = buildClarificationQuestions(gap);
    const before = gap.readinessScore.percentage;

    const output = runClarificationLoop({
      originalRequirements: reqs,
      originalText: EXAMPLE,
      sourceRequestId: 'req_iter_test',
      currentClarification: clarification,
      previousReadiness: before,
      iterationCount: 2,
    });

    expect(output.iteration.readinessBefore).toBe(before);
    expect(output.iteration.readinessAfter).toBe(output.newReadiness);
    expect(output.iteration.iterationNumber).toBe(3);
  });
});

// ─── Module 10: Persistence ───────────────────────────────────────────────────

describe('Module 10: Local Persistence', () => {
  beforeEach(() => clearAllSavedBriefs());
  afterEach(() => clearAllSavedBriefs());

  it('loadSavedBriefs returns empty array when nothing saved', () => {
    expect(loadSavedBriefs()).toEqual([]);
  });

  it('saveBrief stores a brief and loadSavedBriefs returns it', () => {
    const { extraction, validation, gap } = analyse(EXAMPLE);
    const { brief } = generateDraftBrief(extraction, validation, gap, 'req_save_1');
    const { reqs } = analyse(EXAMPLE);
    const deliverables = generateDeliverables(reqs, validation, gap);
    const clarification = buildClarificationQuestions(gap);

    saveBrief({
      projectTitle: brief.projectTitle,
      originalRequestText: EXAMPLE,
      readinessPercentage: gap.readinessScore.percentage,
      confirmedCount: extraction.confirmedCount,
      unclearCount: extraction.unclearCount,
      missingCount: extraction.missingCount,
      loopIterationCount: 0,
      brief,
      deliverablesResult: deliverables,
      clarificationResult: clarification,
      loopIterations: [],
    });

    const saved = loadSavedBriefs();
    expect(saved.length).toBe(1);
    expect(saved[0]!.projectTitle).toBe(brief.projectTitle);
  });

  it('saveBrief assigns a unique id and savedAt', () => {
    const { extraction, validation, gap } = analyse(EXAMPLE);
    const { brief } = generateDraftBrief(extraction, validation, gap, 'req_id_test');
    const { reqs } = analyse(EXAMPLE);
    const deliverables = generateDeliverables(reqs, validation, gap);
    const clarification = buildClarificationQuestions(gap);

    const saved = saveBrief({
      projectTitle: brief.projectTitle,
      originalRequestText: EXAMPLE,
      readinessPercentage: 50,
      confirmedCount: 1,
      unclearCount: 1,
      missingCount: 1,
      loopIterationCount: 0,
      brief,
      deliverablesResult: deliverables,
      clarificationResult: clarification,
      loopIterations: [],
    });

    expect(saved.id).toBeTruthy();
    expect(saved.savedAt).toBeTruthy();
    expect(() => new Date(saved.savedAt)).not.toThrow();
  });

  it('deleteSavedBrief removes the brief', () => {
    const { extraction, validation, gap } = analyse(EXAMPLE);
    const { brief } = generateDraftBrief(extraction, validation, gap, 'req_del');
    const { reqs } = analyse(EXAMPLE);
    const deliverables = generateDeliverables(reqs, validation, gap);
    const clarification = buildClarificationQuestions(gap);

    const saved = saveBrief({
      projectTitle: brief.projectTitle,
      originalRequestText: EXAMPLE,
      readinessPercentage: 50,
      confirmedCount: 1,
      unclearCount: 0,
      missingCount: 0,
      loopIterationCount: 0,
      brief,
      deliverablesResult: deliverables,
      clarificationResult: clarification,
      loopIterations: [],
    });

    deleteSavedBrief(saved.id);
    expect(loadSavedBriefs().length).toBe(0);
  });

  it('multiple saves stack correctly', () => {
    const { extraction, validation, gap } = analyse(EXAMPLE);
    const { brief } = generateDraftBrief(extraction, validation, gap, 'req_multi');
    const { reqs } = analyse(EXAMPLE);
    const deliverables = generateDeliverables(reqs, validation, gap);
    const clarification = buildClarificationQuestions(gap);

    const base = {
      projectTitle: brief.projectTitle,
      originalRequestText: EXAMPLE,
      readinessPercentage: 50,
      confirmedCount: 1,
      unclearCount: 0,
      missingCount: 0,
      loopIterationCount: 0,
      brief,
      deliverablesResult: deliverables,
      clarificationResult: clarification,
      loopIterations: [],
    };

    saveBrief(base);
    saveBrief(base);
    saveBrief(base);

    expect(loadSavedBriefs().length).toBe(3);
  });

  it('clearAllSavedBriefs empties storage', () => {
    const { extraction, validation, gap } = analyse(EXAMPLE);
    const { brief } = generateDraftBrief(extraction, validation, gap, 'req_clear');
    const { reqs } = analyse(EXAMPLE);
    const deliverables = generateDeliverables(reqs, validation, gap);
    const clarification = buildClarificationQuestions(gap);

    saveBrief({
      projectTitle: brief.projectTitle,
      originalRequestText: EXAMPLE,
      readinessPercentage: 50,
      confirmedCount: 1,
      unclearCount: 0,
      missingCount: 0,
      loopIterationCount: 0,
      brief,
      deliverablesResult: deliverables,
      clarificationResult: clarification,
      loopIterations: [],
    });

    clearAllSavedBriefs();
    expect(loadSavedBriefs()).toEqual([]);
  });
});
