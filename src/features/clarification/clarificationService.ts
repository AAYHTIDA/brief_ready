/**
 * Module 8: Priority Clarification Questions Service
 * Builds grouped, enriched clarification questions from gaps and unclear requirements
 */

import { Requirement } from '../requirement-analysis/analysisTypes';
import { GapAnalysisResult, Gap } from '../gap-analysis/gapTypes';
import {
  ClarificationQuestion,
  ClarificationGroup,
  ClarificationResult,
  QuestionPriority,
} from './clarificationTypes';

// Hint templates per category
const HINTS: Partial<Record<string, string>> = {
  'Timeline': 'e.g. "Launch by March 15th" or "Within 6 weeks"',
  'Budget': 'e.g. "$3,000–$5,000" or "Under $10k"',
  'Pages & Screens': 'e.g. "Home, About, Contact, Services"',
  'Target Audience': 'e.g. "Local customers aged 25–45"',
  'Technology Stack': 'e.g. "React + Node.js" or "WordPress"',
  'Design Preferences': 'e.g. "Modern, minimal — similar to stripe.com"',
  'Content Requirements': 'e.g. "Client provides copy, we source images"',
  'Acceptance Criteria': 'e.g. "Passes on Chrome, Firefox, Safari, mobile"',
  'Integrations': 'e.g. "Mailchimp for newsletter, Stripe for payments"',
  'Stakeholders': 'e.g. "John (CEO) approves designs, Sarah owns content"',
  'Features & Functionality': 'e.g. "Search, filters, user login, dashboard"',
  'Project Scope': 'e.g. "New build only — no migration of existing data"',
};

function generateId(): string {
  return `cq_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
}

/**
 * Build a question from a gap
 */
function questionFromGap(gap: Gap): string {
  const cat = gap.category;

  const templates: Partial<Record<string, string>> = {
    'Timeline': `What is the specific deadline or launch date for this project?`,
    'Budget': `What is the available budget or budget range?`,
    'Pages & Screens': `Which pages or screens need to be included?`,
    'Target Audience': `Who is the primary target audience?`,
    'Technology Stack': `Are there any technology or platform requirements?`,
    'Design Preferences': `Are there design references or style guidelines?`,
    'Content Requirements': `Who will provide and own the content?`,
    'Acceptance Criteria': `What are the success criteria for this project?`,
    'Integrations': `Are there any third-party integrations required?`,
    'Stakeholders': `Who are the key decision-makers and approvers?`,
    'Features & Functionality': `What specific features are required?`,
    'Project Scope': `What is included in — and excluded from — scope?`,
  };

  if (templates[cat]) return templates[cat]!;

  // Fallback: clean up the gap description into a question
  const desc = gap.description.replace(/^(.*?) requires clarification$/, 'Could you clarify: $1?');
  return desc.endsWith('?') ? desc : `${desc}?`;
}

/**
 * Build a question from an unclear requirement's clarification question
 */
function questionFromRequirement(req: Requirement): ClarificationQuestion | null {
  if (!req.clarificationQuestion) return null;

  return {
    id: generateId(),
    question: req.clarificationQuestion,
    category: req.category,
    priority: req.priority ?? 'MEDIUM',
    status: 'unanswered',
    answer: '',
    hint: HINTS[req.category] ?? '',
    isBlocker: req.priority === 'HIGH',
  };
}

/**
 * Deduplicate questions — keep one per category, prefer blockers
 */
function deduplicateByCategory(questions: ClarificationQuestion[]): ClarificationQuestion[] {
  const seen = new Map<string, ClarificationQuestion>();

  for (const q of questions) {
    const existing = seen.get(q.category);
    if (!existing) {
      seen.set(q.category, q);
    } else if (q.isBlocker && !existing.isBlocker) {
      // Replace with the blocker version
      seen.set(q.category, q);
    }
  }

  return Array.from(seen.values());
}

/**
 * Sort questions: HIGH blockers first, then HIGH, then MEDIUM, then LOW
 */
function sortQuestions(questions: ClarificationQuestion[]): ClarificationQuestion[] {
  const order: Record<QuestionPriority, number> = { HIGH: 0, MEDIUM: 1, LOW: 2 };
  return [...questions].sort((a, b) => {
    if (a.isBlocker !== b.isBlocker) return a.isBlocker ? -1 : 1;
    return order[a.priority] - order[b.priority];
  });
}

/**
 * Group questions by category
 */
function groupByCategory(questions: ClarificationQuestion[]): ClarificationGroup[] {
  const map = new Map<string, ClarificationQuestion[]>();

  for (const q of questions) {
    if (!map.has(q.category)) map.set(q.category, []);
    map.get(q.category)!.push(q);
  }

  const groups: ClarificationGroup[] = [];
  for (const [category, qs] of map.entries()) {
    groups.push({
      category: category as any,
      questions: qs,
      answeredCount: qs.filter((q) => q.status === 'answered').length,
      totalCount: qs.length,
    });
  }

  return groups;
}

/**
 * Main function: build full clarification result from gap analysis
 */
export function buildClarificationQuestions(
  gapAnalysis: GapAnalysisResult
): ClarificationResult {
  const raw: ClarificationQuestion[] = [];

  // Build from gaps
  for (const gap of gapAnalysis.gaps) {
    raw.push({
      id: generateId(),
      question: questionFromGap(gap),
      category: gap.category,
      priority: gap.priority,
      status: 'unanswered',
      answer: '',
      hint: HINTS[gap.category] ?? '',
      isBlocker: gap.isCriticalBlocker,
    });
  }

  // Build from unclear requirements (may add richer clarification question)
  for (const req of gapAnalysis.unclearRequirements) {
    const q = questionFromRequirement(req);
    if (q) raw.push(q);
  }

  // Deduplicate, sort
  const unique = deduplicateByCategory(raw);
  const sorted = sortQuestions(unique);

  const groups = groupByCategory(sorted);

  return {
    groups,
    allQuestions: sorted,
    totalCount: sorted.length,
    answeredCount: sorted.filter((q) => q.status === 'answered').length,
    blockerCount: sorted.filter((q) => q.isBlocker).length,
    answeredBlockerCount: sorted.filter((q) => q.isBlocker && q.status === 'answered').length,
  };
}

/**
 * Update a question's answer (returns a new result — immutable update)
 */
export function answerQuestion(
  result: ClarificationResult,
  questionId: string,
  answer: string
): ClarificationResult {
  const updatedQuestions = result.allQuestions.map((q) =>
    q.id === questionId
      ? { ...q, answer, status: answer.trim() ? ('answered' as const) : ('unanswered' as const) }
      : q
  );

  const groups = groupByCategory(updatedQuestions);

  return {
    groups,
    allQuestions: updatedQuestions,
    totalCount: updatedQuestions.length,
    answeredCount: updatedQuestions.filter((q) => q.status === 'answered').length,
    blockerCount: updatedQuestions.filter((q) => q.isBlocker).length,
    answeredBlockerCount: updatedQuestions.filter(
      (q) => q.isBlocker && q.status === 'answered'
    ).length,
  };
}
