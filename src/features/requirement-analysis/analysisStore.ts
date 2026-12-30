/**
 * Unified Analysis Store
 * Integrates Modules 3, 4, and 5 with existing request store
 */

import { create } from 'zustand';
import { Requirement, PriorityQuestion } from './analysisTypes';
import { ValidationResult } from '../evidence-validation/evidenceTypes';
import { GapAnalysisResult } from '../gap-analysis/gapTypes';
import { extractRequirements, generateExtractionResult } from './extractionService';
import { validateAllRequirements, generateValidationReport } from '../evidence-validation/validationService';
import { performGapAnalysis, generatePriorityQuestions } from '../gap-analysis/gapAnalysisService';
import { generateDraftBrief } from '../brief-generation/briefGenerationService';
import { DraftBrief } from '../brief-generation/briefTypes';
import { generateDeliverables } from '../deliverables/deliverablesService';
import { DeliverablesResult } from '../deliverables/deliverablesTypes';
import { buildClarificationQuestions } from '../clarification/clarificationService';
import { ClarificationResult } from '../clarification/clarificationTypes';
import { runClarificationLoop } from '../clarification/loopService';
import { LoopIteration } from '../clarification/loopTypes';

interface AnalysisStoreState {
  // Analysis state
  isAnalyzing: boolean;
  analysisComplete: boolean;
  error: string | null;

  // Module 3: Requirements
  requirements: Requirement[];
  confirmedCount: number;
  unclearCount: number;
  missingCount: number;

  // Module 4: Evidence Validation
  validationResults: Map<string, ValidationResult>;
  validatedCount: number;
  invalidCount: number;

  // Module 5: Gap Analysis & Readiness
  gapAnalysisResult: GapAnalysisResult | null;
  readinessPercentage: number;
  readinessLevel: string;
  isProjectReady: boolean;
  hasCriticalBlockers: boolean;

  // Priority Questions
  priorityQuestions: PriorityQuestion[];

  // Module 6: Draft Brief
  draftBrief: DraftBrief | null;
  briefWarnings: string[];

  // Module 7: Deliverables Checklist
  deliverablesResult: DeliverablesResult | null;

  // Module 8: Clarification Questions
  clarificationResult: ClarificationResult | null;
  setClarificationResult: (result: ClarificationResult) => void;

  // Module 9: Clarification Loop
  loopIterations: LoopIteration[];
  loopIterationCount: number;
  isRegenerating: boolean;
  originalRequestText: string;
  regenerateBrief: () => void;

  // Actions
  analyzeRequest: (originalText: string, sourceRequestId: string) => void;
  resetAnalysis: () => void;
}

export const useAnalysisStore = create<AnalysisStoreState>((set, get) => ({
  // Initial state
  isAnalyzing: false,
  analysisComplete: false,
  error: null,
  requirements: [],
  confirmedCount: 0,
  unclearCount: 0,
  missingCount: 0,
  validationResults: new Map(),
  validatedCount: 0,
  invalidCount: 0,
  gapAnalysisResult: null,
  readinessPercentage: 0,
  readinessLevel: 'Not Ready',
  isProjectReady: false,
  hasCriticalBlockers: false,
  priorityQuestions: [],
  draftBrief: null,
  briefWarnings: [],
  deliverablesResult: null,
  clarificationResult: null,
  loopIterations: [],
  loopIterationCount: 0,
  isRegenerating: false,
  originalRequestText: '',

  setClarificationResult: (result) => set({ clarificationResult: result }),

  regenerateBrief: () => {
    const state = get();
    if (!state.clarificationResult || !state.gapAnalysisResult) return;
    if (state.clarificationResult.answeredCount === 0) return;

    set({ isRegenerating: true });

    try {
      const output = runClarificationLoop({
        originalRequirements: state.requirements,
        originalText: state.originalRequestText,
        sourceRequestId: state.draftBrief?.metadata.sourceRequestId ?? 'unknown',
        currentClarification: state.clarificationResult,
        previousReadiness: state.readinessPercentage,
        iterationCount: state.loopIterationCount,
      });

      set({
        isRegenerating: false,
        requirements: output.updatedRequirements,
        validationResults: output.updatedValidationResults,
        gapAnalysisResult: output.updatedGapAnalysis,
        confirmedCount: output.updatedExtractionResult.confirmedCount,
        unclearCount: output.updatedExtractionResult.unclearCount,
        missingCount: output.updatedExtractionResult.missingCount,
        readinessPercentage: output.newReadiness,
        readinessLevel: output.updatedGapAnalysis.readinessScore.level,
        isProjectReady: output.updatedGapAnalysis.readinessScore.isReady,
        hasCriticalBlockers: output.updatedGapAnalysis.readinessScore.hasCriticalBlockers,
        draftBrief: output.updatedBrief,
        briefWarnings: output.briefWarnings,
        deliverablesResult: output.updatedDeliverables,
        clarificationResult: output.updatedClarification,
        loopIterations: [...state.loopIterations, output.iteration],
        loopIterationCount: state.loopIterationCount + 1,
      });
    } catch {
      set({ isRegenerating: false });
    }
  },

  // Analyze request action - integrates all modules including brief generation
  analyzeRequest: (originalText: string, sourceRequestId: string) => {
    try {
      set({ isAnalyzing: true, error: null });

      // Store original text for loop regeneration
      set({ originalRequestText: originalText });

      // MODULE 3: Extract and classify requirements
      const extractedRequirements = extractRequirements(originalText);
      const extractionResult = generateExtractionResult(extractedRequirements, originalText);

      // MODULE 4: Validate evidence for all requirements
      const validationResults = validateAllRequirements(extractedRequirements, originalText);
      const validationReport = generateValidationReport(validationResults);

      // MODULE 5: Perform gap analysis and calculate readiness
      const gapAnalysis = performGapAnalysis(extractedRequirements, validationResults);

      // Generate priority questions
      const gaps = gapAnalysis.gaps;
      const questions = generatePriorityQuestions(gaps);
      const priorityQuestions: PriorityQuestion[] = questions.map((q, index) => ({
        id: `Q-${Date.now()}-${index}`,
        question: q.question,
        category: q.category as any,
        priority: q.priority,
        relatedRequirementIds: [],
      }));

      // MODULE 6: Generate draft brief from verified requirements
      const briefResult = generateDraftBrief(
        extractionResult,
        validationResults,
        gapAnalysis,
        sourceRequestId,
        {
          includeUnclear: false,
          includeEvidence: true,
          formatStyle: 'professional',
          includeNextSteps: true,
        }
      );

      // MODULE 7: Generate deliverables checklist
      const deliverablesResult = generateDeliverables(
        extractedRequirements,
        validationResults,
        gapAnalysis
      );

      // MODULE 8: Build enriched clarification questions
      const clarificationResult = buildClarificationQuestions(gapAnalysis);

      // Update store with all results
      set({
        isAnalyzing: false,
        analysisComplete: true,
        requirements: extractedRequirements,
        confirmedCount: extractionResult.confirmedCount,
        unclearCount: extractionResult.unclearCount,
        missingCount: extractionResult.missingCount,
        validationResults,
        validatedCount: validationReport.verifiedCount,
        invalidCount: validationReport.invalidCount,
        gapAnalysisResult: gapAnalysis,
        readinessPercentage: gapAnalysis.readinessScore.percentage,
        readinessLevel: gapAnalysis.readinessScore.level,
        isProjectReady: gapAnalysis.readinessScore.isReady,
        hasCriticalBlockers: gapAnalysis.readinessScore.hasCriticalBlockers,
        priorityQuestions,
        draftBrief: briefResult.brief,
        briefWarnings: briefResult.warnings,
        deliverablesResult,
        clarificationResult,
        error: null,
      });
    } catch (error) {
      set({
        isAnalyzing: false,
        error: error instanceof Error ? error.message : 'Analysis failed',
      });
    }
  },

  // Reset analysis state
  resetAnalysis: () => {
    set({
      isAnalyzing: false,
      analysisComplete: false,
      error: null,
      requirements: [],
      confirmedCount: 0,
      unclearCount: 0,
      missingCount: 0,
      validationResults: new Map(),
      validatedCount: 0,
      invalidCount: 0,
      gapAnalysisResult: null,
      readinessPercentage: 0,
      readinessLevel: 'Not Ready',
      isProjectReady: false,
      hasCriticalBlockers: false,
      priorityQuestions: [],
      draftBrief: null,
      briefWarnings: [],
      deliverablesResult: null,
      clarificationResult: null,
      loopIterations: [],
      loopIterationCount: 0,
      isRegenerating: false,
      originalRequestText: '',
    });
  },
}));
