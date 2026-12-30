/**
 * Module 7: Deliverables Checklist
 * Extracts concrete deliverables from requirements and gaps
 */

import { Requirement } from '../requirement-analysis/analysisTypes';
import { ValidationResult } from '../evidence-validation/evidenceTypes';
import { GapAnalysisResult } from '../gap-analysis/gapTypes';
import {
  DeliverableItem,
  DeliverableDecision,
  DeliverablesResult,
  DeliverableStatus,
} from './deliverablesTypes';

// Categories that map to concrete deliverables
const DELIVERABLE_CATEGORIES = new Set([
  'Features & Functionality',
  'Pages & Screens',
  'Deliverables',
  'Integrations',
  'Technical Requirements',
  'Design Preferences',
  'Content Requirements',
]);

function generateId(): string {
  return `del_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
}

/**
 * Determine deliverable status based on requirement status and evidence validation
 */
function determineStatus(
  req: Requirement,
  validationResults: Map<string, ValidationResult>
): DeliverableStatus {
  if (req.status === 'MISSING') return 'blocked';
  if (req.status === 'UNCLEAR') return 'pending';

  const validation = validationResults.get(req.id);
  if (validation && validation.status === 'VERIFIED') return 'confirmed';
  if (validation && validation.status === 'INVALID') return 'blocked';

  return 'pending';
}

/**
 * Build deliverable items from confirmed/unclear requirements in deliverable categories
 */
function buildDeliverables(
  requirements: Requirement[],
  validationResults: Map<string, ValidationResult>
): DeliverableItem[] {
  const items: DeliverableItem[] = [];

  for (const req of requirements) {
    if (!DELIVERABLE_CATEGORIES.has(req.category)) continue;
    if (req.status === 'MISSING') continue; // missing ones go to open decisions

    const status = determineStatus(req, validationResults);

    items.push({
      id: generateId(),
      title: req.requirement,
      description: req.reason,
      category: req.category,
      status,
      evidenceQuote: req.evidence?.quote ?? null,
      isChecked: false,
      priority: req.priority ?? 'MEDIUM',
    });
  }

  return items;
}

/**
 * Build open decisions from gaps and unclear requirements
 */
function buildOpenDecisions(
  gapAnalysis: GapAnalysisResult
): DeliverableDecision[] {
  const decisions: DeliverableDecision[] = [];

  // High and medium priority gaps become open decisions
  for (const gap of gapAnalysis.gaps) {
    if (gap.priority === 'LOW') continue;

    decisions.push({
      id: generateId(),
      question: `Define ${gap.category.toLowerCase()}: ${gap.description}`,
      category: gap.category,
      impact: gap.isCriticalBlocker
        ? 'Blocks development start'
        : 'Required before final scope is locked',
    });
  }

  // Unclear requirements also become decisions
  for (const req of gapAnalysis.unclearRequirements) {
    if (req.clarificationQuestion) {
      decisions.push({
        id: generateId(),
        question: req.clarificationQuestion,
        category: req.category,
        impact: 'Needs clarification to confirm scope',
      });
    }
  }

  return decisions;
}

/**
 * Main function: generate deliverables checklist
 */
export function generateDeliverables(
  requirements: Requirement[],
  validationResults: Map<string, ValidationResult>,
  gapAnalysis: GapAnalysisResult
): DeliverablesResult {
  const deliverables = buildDeliverables(requirements, validationResults);
  const openDecisions = buildOpenDecisions(gapAnalysis);

  const confirmedCount = deliverables.filter((d) => d.status === 'confirmed').length;
  const pendingCount = deliverables.filter((d) => d.status === 'pending').length;
  const blockedCount = deliverables.filter((d) => d.status === 'blocked').length;

  return {
    deliverables,
    openDecisions,
    confirmedCount,
    pendingCount,
    blockedCount,
    generatedAt: new Date().toISOString(),
  };
}
