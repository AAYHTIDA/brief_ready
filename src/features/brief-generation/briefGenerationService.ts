/**
 * Module 6: Draft Brief Generator
 * Service for generating structured project briefs from confirmed requirements
 */

import { Requirement, RequirementExtractionResult } from '../requirement-analysis/analysisTypes';
import { ValidationResult } from '../evidence-validation/evidenceTypes';
import { GapAnalysisResult } from '../gap-analysis/gapTypes';
import {
  DraftBrief,
  BriefSection,
  BriefGenerationOptions,
  BriefGenerationResult,
  BriefMetadata,
} from './briefTypes';

/**
 * Generate a draft project brief from verified confirmed requirements
 * Core principle: Only include requirements with verified evidence
 */
export function generateDraftBrief(
  extractionResult: RequirementExtractionResult,
  validationResults: Map<string, ValidationResult>,
  gapAnalysis: GapAnalysisResult,
  sourceRequestId: string,
  options: BriefGenerationOptions = {}
): BriefGenerationResult {
  const {
    includeEvidence = true,
    formatStyle = 'professional',
    includeNextSteps = true,
  } = options;

  // Filter to only verified confirmed requirements
  const verifiedRequirements = extractionResult.requirements.filter((req) => {
    if (req.status !== 'CONFIRMED') return false;
    const validation = validationResults.get(req.id);
    return validation?.status === 'VERIFIED';
  });

  // Group requirements by category
  const requirementsByCategory = groupRequirementsByCategory(verifiedRequirements);

  // Generate sections
  const sections: BriefSection[] = [];

  // Add sections for each category with verified requirements
  for (const [category, requirements] of Object.entries(requirementsByCategory)) {
    if (requirements.length > 0) {
      const section = generateSection(category, requirements, includeEvidence);
      sections.push(section);
    }
  }

  // Generate project title
  const projectTitle = generateProjectTitle(verifiedRequirements);

  // Generate summary
  const summary = generateSummary(verifiedRequirements, gapAnalysis, formatStyle);

  // Generate next steps
  const nextSteps = includeNextSteps
    ? generateNextSteps(gapAnalysis, extractionResult)
    : [];

  // Create metadata
  const metadata: BriefMetadata = {
    totalSections: sections.length,
    confirmedRequirements: verifiedRequirements.length,
    sourceRequestId,
    readinessPercentage: gapAnalysis.readinessScore.percentage,
    hasBlockers: gapAnalysis.criticalBlockers.length > 0,
    estimatedCompleteness: determineCompleteness(gapAnalysis.readinessScore.percentage),
  };

  // Create brief
  const brief: DraftBrief = {
    id: `brief_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    projectTitle,
    generatedAt: new Date().toISOString(),
    sections,
    metadata,
    summary,
    nextSteps,
  };

  // Generate warnings
  const warnings = generateWarnings(verifiedRequirements, gapAnalysis);

  // Identify missing critical info
  const missingCriticalInfo = identifyMissingCriticalInfo(gapAnalysis);

  return {
    brief,
    warnings,
    missingCriticalInfo,
  };
}

/**
 * Group requirements by category
 */
function groupRequirementsByCategory(
  requirements: Requirement[]
): Record<string, Requirement[]> {
  const grouped: Record<string, Requirement[]> = {};

  for (const req of requirements) {
    if (!grouped[req.category]) {
      grouped[req.category] = [];
    }
    grouped[req.category]!.push(req);
  }

  return grouped;
}

/**
 * Generate a brief section for a category
 */
function generateSection(
  category: string,
  requirements: Requirement[],
  includeEvidence: boolean
): BriefSection {
  const lines: string[] = [];

  for (const req of requirements) {
    lines.push(`• ${req.requirement}`);
    
    if (includeEvidence && req.evidence) {
      lines.push(`  *Evidence: "${req.evidence.quote}"*`);
    }
  }

  const content = lines.join('\n');

  return {
    id: `section_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    title: category,
    content,
    category: category as any,
    evidenceLinks: requirements
      .map((r) => r.evidence?.quote)
      .filter((q): q is string => q !== undefined),
    requirementIds: requirements.map((r) => r.id),
  };
}

/**
 * Generate project title from requirements
 */
function generateProjectTitle(requirements: Requirement[]): string {
  // Look for project objective
  const objective = requirements.find((r) => r.category === 'Project Objective');
  
  if (objective) {
    // Extract key terms from the requirement
    const req = objective.requirement.toLowerCase();
    
    if (req.includes('website')) return 'Website Development Project';
    if (req.includes('app') || req.includes('application')) return 'Application Development Project';
    if (req.includes('redesign')) return 'Website Redesign Project';
    if (req.includes('e-commerce') || req.includes('ecommerce')) return 'E-Commerce Platform Project';
    if (req.includes('platform')) return 'Platform Development Project';
    
    // Default with objective text
    return objective.requirement.length > 50
      ? objective.requirement.substring(0, 47) + '...'
      : objective.requirement;
  }

  return 'Software Development Project';
}

/**
 * Generate executive summary
 */
function generateSummary(
  requirements: Requirement[],
  gapAnalysis: GapAnalysisResult,
  style: 'professional' | 'technical' | 'simple'
): string {
  const objective = requirements.find((r) => r.category === 'Project Objective');
  const confirmedCount = requirements.length;
  const readiness = gapAnalysis.readinessScore.percentage;

  if (style === 'simple') {
    return `This project has ${confirmedCount} confirmed requirements. The project is ${readiness}% ready to begin development.`;
  }

  if (style === 'technical') {
    return `Technical Overview: ${confirmedCount} verified requirements extracted and validated. Project readiness score: ${readiness}%. ${
      gapAnalysis.criticalBlockers.length > 0
        ? `Critical blockers identified: ${gapAnalysis.criticalBlockers.length}.`
        : 'No critical blockers detected.'
    }`;
  }

  // Professional style
  const objectiveText = objective
    ? objective.requirement
    : 'Development project with specified requirements';

  return `${objectiveText}. Based on the initial request, ${confirmedCount} requirements have been confirmed and verified against the source material. The project is currently ${readiness}% ready for development. ${
    gapAnalysis.criticalBlockers.length > 0
      ? `There are ${gapAnalysis.criticalBlockers.length} critical items requiring clarification before proceeding.`
      : 'All essential information has been captured.'
  }`;
}

/**
 * Generate next steps
 */
function generateNextSteps(
  gapAnalysis: GapAnalysisResult,
  extractionResult: RequirementExtractionResult
): string[] {
  const steps: string[] = [];

  // Add steps based on gaps
  if (gapAnalysis.criticalBlockers.length > 0) {
    steps.push(`Address ${gapAnalysis.criticalBlockers.length} critical blocker(s) before development`);
  }

  if (extractionResult.unclearCount > 0) {
    steps.push(`Clarify ${extractionResult.unclearCount} unclear requirement(s)`);
  }

  if (gapAnalysis.gaps.length > 0) {
    const highPriorityGaps = gapAnalysis.gaps.filter((g) => g.priority === 'HIGH').length;
    if (highPriorityGaps > 0) {
      steps.push(`Gather information for ${highPriorityGaps} high-priority missing requirement(s)`);
    }
  }

  // Add standard steps
  if (steps.length === 0 || gapAnalysis.readinessScore.percentage >= 70) {
    steps.push('Review and approve project scope');
    steps.push('Finalize technical specifications');
    steps.push('Begin development phase');
  } else {
    steps.push('Complete requirement clarification phase');
    steps.push('Re-assess project readiness');
  }

  return steps;
}

/**
 * Determine completeness level
 */
function determineCompleteness(percentage: number): 'HIGH' | 'MEDIUM' | 'LOW' {
  if (percentage >= 80) return 'HIGH';
  if (percentage >= 50) return 'MEDIUM';
  return 'LOW';
}

/**
 * Generate warnings based on analysis
 */
function generateWarnings(
  requirements: Requirement[],
  gapAnalysis: GapAnalysisResult
): string[] {
  const warnings: string[] = [];

  if (requirements.length === 0) {
    warnings.push('No confirmed requirements found. Brief cannot be generated without verified information.');
  }

  if (gapAnalysis.criticalBlockers.length > 0) {
    warnings.push(
      `${gapAnalysis.criticalBlockers.length} critical blocker(s) must be resolved before development can begin.`
    );
  }

  if (gapAnalysis.readinessScore.percentage < 50) {
    warnings.push('Project readiness is below 50%. Significant information is still missing.');
  }

  // Check for missing essential categories
  const categories = new Set(requirements.map((r) => r.category));
  const essentialCategories = ['Project Objective', 'Project Scope'];
  
  for (const essential of essentialCategories) {
    if (!categories.has(essential as any)) {
      warnings.push(`Essential category "${essential}" has no confirmed requirements.`);
    }
  }

  return warnings;
}

/**
 * Identify missing critical information
 */
function identifyMissingCriticalInfo(gapAnalysis: GapAnalysisResult): string[] {
  return gapAnalysis.criticalBlockers.map((blocker) => blocker.category);
}

/**
 * Export brief as markdown
 */
export function exportBriefAsMarkdown(brief: DraftBrief): string {
  const lines: string[] = [];

  // Title
  lines.push(`# ${brief.projectTitle}`);
  lines.push('');

  // Metadata
  lines.push(`**Generated:** ${new Date(brief.generatedAt).toLocaleString()}`);
  lines.push(`**Readiness:** ${brief.metadata.readinessPercentage}%`);
  lines.push(`**Confirmed Requirements:** ${brief.metadata.confirmedRequirements}`);
  lines.push('');

  // Summary
  lines.push('## Executive Summary');
  lines.push('');
  lines.push(brief.summary);
  lines.push('');

  // Sections
  for (const section of brief.sections) {
    lines.push(`## ${section.title}`);
    lines.push('');
    lines.push(section.content);
    lines.push('');
  }

  // Next Steps
  if (brief.nextSteps.length > 0) {
    lines.push('## Next Steps');
    lines.push('');
    for (let i = 0; i < brief.nextSteps.length; i++) {
      lines.push(`${i + 1}. ${brief.nextSteps[i]}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

/**
 * Export brief as plain text
 */
export function exportBriefAsText(brief: DraftBrief): string {
  const lines: string[] = [];

  // Title
  lines.push(brief.projectTitle.toUpperCase());
  lines.push('='.repeat(brief.projectTitle.length));
  lines.push('');

  // Metadata
  lines.push(`Generated: ${new Date(brief.generatedAt).toLocaleString()}`);
  lines.push(`Readiness: ${brief.metadata.readinessPercentage}%`);
  lines.push(`Confirmed Requirements: ${brief.metadata.confirmedRequirements}`);
  lines.push('');

  // Summary
  lines.push('EXECUTIVE SUMMARY');
  lines.push('-'.repeat(17));
  lines.push(brief.summary);
  lines.push('');

  // Sections
  for (const section of brief.sections) {
    lines.push(section.title.toUpperCase());
    lines.push('-'.repeat(section.title.length));
    lines.push(section.content);
    lines.push('');
  }

  // Next Steps
  if (brief.nextSteps.length > 0) {
    lines.push('NEXT STEPS');
    lines.push('-'.repeat(10));
    for (let i = 0; i < brief.nextSteps.length; i++) {
      lines.push(`${i + 1}. ${brief.nextSteps[i]}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}
