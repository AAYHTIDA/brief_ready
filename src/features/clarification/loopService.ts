/**
 * Module 9: Clarification Loop Service
 * Merges answered questions back into the analysis and regenerates outputs.
 * Core rule: original request text is NEVER modified.
 */

import { Requirement } from '../requirement-analysis/analysisTypes';
import { ValidationResult } from '../evidence-validation/evidenceTypes';
import { GapAnalysisResult } from '../gap-analysis/gapTypes';
import { RequirementExtractionResult } from '../requirement-analysis/analysisTypes';
import { generateDraftBrief } from '../brief-generation/briefGenerationService';
import { generateDeliverables } from '../deliverables/deliverablesService';
import { buildClarificationQuestions, answerQuestion } from './clarificationService';
import { ClarificationResult, ClarificationQuestion } from './clarificationTypes';
import { LoopIteration } from './loopTypes';
import { performGapAnalysis } from '../gap-analysis/gapAnalysisService';
import { validateAllRequirements } from '../evidence-validation/validationService';

function generateId(): string {
  return `loop_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
}

/**
 * Promote a MISSING requirement to UNCLEAR when its category has been answered.
 * Promote an UNCLEAR requirement to CONFIRMED when its category answer is specific enough.
 */
function applyAnswersToRequirements(
  requirements: Requirement[],
  clarificationResult: ClarificationResult
): Requirement[] {
  const answeredByCategory = new Map<string, string>();

  for (const q of clarificationResult.allQuestions) {
    if (q.status === 'answered' && q.answer.trim()) {
      answeredByCategory.set(q.category, q.answer.trim());
    }
  }

  return requirements.map((req) => {
    const answer = answeredByCategory.get(req.category);
    if (!answer) return req;

    if (req.status === 'MISSING') {
      // Promote to UNCLEAR — we have an answer but it came from clarification, not the original text
      return {
        ...req,
        status: 'UNCLEAR' as const,
        reason: `Clarified via answer: "${answer}"`,
        clarificationQuestion: undefined,
        evidence: {
          quote: answer.substring(0, 80),
          startIndex: 0,
          endIndex: answer.length,
          confidence: 0.7,
        },
      };
    }

    if (req.status === 'UNCLEAR') {
      // Promote to CONFIRMED if answer is substantive (more than 3 words)
      const wordCount = answer.split(/\s+/).length;
      if (wordCount >= 3) {
        return {
          ...req,
          status: 'CONFIRMED' as const,
          reason: `Confirmed via clarification answer: "${answer}"`,
          clarificationQuestion: undefined,
          evidence: {
            quote: answer.substring(0, 80),
            startIndex: 0,
            endIndex: answer.length,
            confidence: 0.8,
          },
        };
      }
    }

    return req;
  });
}

export interface RegenerationInput {
  originalRequirements: Requirement[];
  originalText: string;
  sourceRequestId: string;
  currentClarification: ClarificationResult;
  previousReadiness: number;
  iterationCount: number;
}

export interface RegenerationOutput {
  updatedRequirements: Requirement[];
  updatedValidationResults: Map<string, ValidationResult>;
  updatedGapAnalysis: GapAnalysisResult;
  updatedExtractionResult: RequirementExtractionResult;
  updatedBrief: ReturnType<typeof generateDraftBrief>['brief'];
  briefWarnings: string[];
  updatedDeliverables: ReturnType<typeof generateDeliverables>;
  updatedClarification: ClarificationResult;
  iteration: LoopIteration;
  newReadiness: number;
}

/**
 * Run one loop iteration:
 * 1. Apply answered questions to requirements (promote status)
 * 2. Re-validate evidence
 * 3. Re-run gap analysis
 * 4. Re-generate brief, deliverables, clarification questions
 * 5. Return updated outputs + iteration metadata
 */
export function runClarificationLoop(input: RegenerationInput): RegenerationOutput {
  const {
    originalRequirements,
    originalText,
    sourceRequestId,
    currentClarification,
    previousReadiness,
    iterationCount,
  } = input;

  // Step 1: Apply answers to promote requirement statuses
  const updatedRequirements = applyAnswersToRequirements(
    originalRequirements,
    currentClarification
  );

  // Step 2: Re-validate evidence (some new evidence comes from answers)
  const updatedValidationResults = validateAllRequirements(updatedRequirements, originalText);

  // Step 3: Re-run gap analysis on updated requirements
  const updatedGapAnalysis = performGapAnalysis(updatedRequirements, updatedValidationResults);

  // Build updated extraction result summary
  const confirmed = updatedRequirements.filter((r) => r.status === 'CONFIRMED');
  const unclear = updatedRequirements.filter((r) => r.status === 'UNCLEAR');
  const missing = updatedRequirements.filter((r) => r.status === 'MISSING');

  const updatedExtractionResult: RequirementExtractionResult = {
    requirements: updatedRequirements,
    extractedAt: new Date().toISOString(),
    sourceTextLength: originalText.length,
    totalRequirements: updatedRequirements.length,
    confirmedCount: confirmed.length,
    unclearCount: unclear.length,
    missingCount: missing.length,
  };

  // Step 4a: Re-generate draft brief
  const briefResult = generateDraftBrief(
    updatedExtractionResult,
    updatedValidationResults,
    updatedGapAnalysis,
    sourceRequestId,
    { includeEvidence: true, formatStyle: 'professional', includeNextSteps: true }
  );

  // Step 4b: Re-generate deliverables
  const updatedDeliverables = generateDeliverables(
    updatedRequirements,
    updatedValidationResults,
    updatedGapAnalysis
  );

  // Step 4c: Re-build clarification questions (remove answered ones)
  const freshClarification = buildClarificationQuestions(updatedGapAnalysis);

  // Carry over existing answers to matching questions by category
  const updatedClarification = freshClarification.allQuestions.reduce(
    (result, q) => {
      const existing = currentClarification.allQuestions.find(
        (old) => old.category === q.category && old.status === 'answered'
      );
      if (existing) {
        return answerQuestion(result, q.id, existing.answer);
      }
      return result;
    },
    freshClarification
  );

  // Track which categories got resolved in this iteration
  const previouslyMissing = new Set(
    originalRequirements
      .filter((r) => r.status === 'MISSING')
      .map((r) => r.category)
  );
  const nowConfirmed = new Set(
    updatedRequirements
      .filter((r) => r.status === 'CONFIRMED')
      .map((r) => r.category)
  );
  const newlyResolvedCategories = [...previouslyMissing].filter((c) => nowConfirmed.has(c));

  const newReadiness = updatedGapAnalysis.readinessScore.percentage;

  const iteration: LoopIteration = {
    iterationNumber: iterationCount + 1,
    triggeredAt: new Date().toISOString(),
    answersApplied: currentClarification.answeredCount,
    readinessBefore: previousReadiness,
    readinessAfter: newReadiness,
    newlyResolvedCategories,
  };

  return {
    updatedRequirements,
    updatedValidationResults,
    updatedGapAnalysis,
    updatedExtractionResult,
    updatedBrief: briefResult.brief,
    briefWarnings: briefResult.warnings,
    updatedDeliverables,
    updatedClarification,
    iteration,
    newReadiness,
  };
}
