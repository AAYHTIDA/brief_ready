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

  // Actions
  analyzeRequest: (originalText: string) => void;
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

  // Analyze request action - integrates all three modules
  analyzeRequest: (originalText: string) => {
    try {
      set({ isAnalyzing: true, error: null });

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
    });
  },
}));
