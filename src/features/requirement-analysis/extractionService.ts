/**
 * Module 3: Requirement Extraction Service
 * Deterministic pattern-based extraction without external API dependencies
 */

import {
  Requirement,
  RequirementCategory,
  RequirementStatus,
  Evidence,
  RequirementExtractionResult,
} from './analysisTypes';

interface ExtractionPattern {
  category: RequirementCategory;
  patterns: RegExp[];
  keywords: string[];
}

// Extraction patterns for different requirement categories
const EXTRACTION_PATTERNS: ExtractionPattern[] = [
  {
    category: 'Project Objective',
    patterns: [
      /(?:need|want|require|looking for|build|create|develop|design)\s+(?:a|an|the)?\s*([^.!?]+(?:website|app|application|platform|system|portal|site))/gi,
      /(?:project|goal|objective|purpose)(?:\s+is)?\s*(?:to)?\s*([^.!?]+)/gi,
    ],
    keywords: ['website', 'app', 'application', 'platform', 'system', 'build', 'create', 'develop'],
  },
  {
    category: 'Target Audience',
    patterns: [
      /(?:for|targeting|users are|audience|customers?|clients?)\s+([^.!?]+)/gi,
      /(?:target\s+(?:audience|market|users?))\s*:?\s*([^.!?]+)/gi,
    ],
    keywords: ['users', 'customers', 'clients', 'audience', 'target'],
  },
  {
    category: 'Features & Functionality',
    patterns: [
      /(?:feature|functionality|function|capability|should\s+(?:have|include|contain))\s+([^.!?]+)/gi,
      /(?:need|want|require)\s+(?:a|an|the)?\s*([^.!?]+(?:form|search|login|dashboard|profile|payment|checkout))/gi,
      /(?:with|include|having)\s+(?:a|an|the)?\s*([^.!?]+)/gi,
    ],
    keywords: ['form', 'contact', 'search', 'login', 'dashboard', 'profile', 'payment', 'feature', 'function'],
  },
  {
    category: 'Timeline',
    patterns: [
      /(?:deadline|due|launch|complete|finish|ready|need\s+it)\s+(?:by|on|in|before|around)?\s*([^.!?]+)/gi,
      /(?:ASAP|urgent|quickly|soon|immediately)/gi,
    ],
    keywords: ['deadline', 'asap', 'urgent', 'launch', 'date', 'timeline'],
  },
  {
    category: 'Design Preferences',
    patterns: [
      /(?:design|style|look|theme|modern|minimal|elegant|clean)\s+([^.!?]+)/gi,
      /(?:color|colours?|font|layout)\s+([^.!?]+)/gi,
    ],
    keywords: ['modern', 'design', 'style', 'minimal', 'elegant', 'clean', 'professional'],
  },
  {
    category: 'Pages & Screens',
    patterns: [
      /(?:page|pages|screen|section)\s*:?\s*([^.!?]+)/gi,
      /(?:home|about|contact|services|portfolio|products?)\s*(?:page|section)?/gi,
    ],
    keywords: ['page', 'home', 'about', 'contact', 'services', 'portfolio'],
  },
  {
    category: 'Technology Stack',
    patterns: [
      /(?:using|built?\s+(?:with|in|on)|technology|stack|framework)\s+([^.!?]+)/gi,
    ],
    keywords: ['react', 'angular', 'vue', 'node', 'python', 'php', 'wordpress', 'technology'],
  },
  {
    category: 'Budget',
    patterns: [
      /(?:budget|cost|price|spend|afford)\s*:?\s*([^.!?]+)/gi,
      /\$\s*\d+[,\d]*(?:\.\d{2})?/gi,
    ],
    keywords: ['budget', 'cost', 'price', '\$'],
  },
  {
    category: 'Integrations',
    patterns: [
      /(?:integrat(?:e|ion)|connect|link)\s+(?:with)?\s*([^.!?]+)/gi,
      /(?:API|third[- ]party|external\s+service)/gi,
    ],
    keywords: ['integration', 'api', 'connect', 'payment', 'social'],
  },
];

function generateRequirementId(): string {
  return `REQ-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
}

function findEvidence(text: string, searchTerm: string): Evidence | null {
  const lowerText = text.toLowerCase();
  const lowerSearch = searchTerm.toLowerCase();
  const startIndex = lowerText.indexOf(lowerSearch);
  
  if (startIndex === -1) {
    return null;
  }
  
  const endIndex = startIndex + searchTerm.length;
  const quote = text.substring(startIndex, endIndex);
  
  return {
    quote,
    startIndex,
    endIndex,
    confidence: 1.0,
  };
}

function extractSentences(text: string): string[] {
  // Split on sentence boundaries
  return text
    .split(/[.!?]+/)
    .map(s => s.trim())
    .filter(s => s.length > 0);
}

export function extractRequirements(originalText: string): Requirement[] {
  if (!originalText || originalText.trim().length === 0) {
    return [];
  }

  const requirements: Requirement[] = [];
  const sentences = extractSentences(originalText);
  const lowerText = originalText.toLowerCase();

  // Extract Project Objective (usually in first few sentences)
  const firstSentences = sentences.slice(0, 3).join('. ');
  for (const pattern of (EXTRACTION_PATTERNS[0]?.patterns ?? [])) {
    const matches = firstSentences.matchAll(pattern);
    for (const match of matches) {
      if (match[0]) {
        const evidence = findEvidence(originalText, match[0]);
        if (evidence) {
          requirements.push({
            id: generateRequirementId(),
            category: 'Project Objective',
            requirement: match[0].trim(),
            status: 'CONFIRMED',
            evidence,
            reason: 'Explicitly stated in the project request',
            priority: 'HIGH',
          });
          break; // Only one project objective
        }
      }
    }
    if (requirements.length > 0) break;
  }

  // Extract Features & Functionality
  for (const keyword of ['contact form', 'form', 'search', 'login', 'payment', 'checkout', 'dashboard']) {
    if (lowerText.includes(keyword)) {
      const evidence = findEvidence(originalText, keyword);
      if (evidence) {
        requirements.push({
          id: generateRequirementId(),
          category: 'Features & Functionality',
          requirement: `Include ${keyword}`,
          status: 'CONFIRMED',
          evidence,
          reason: 'Feature explicitly mentioned in the request',
          priority: 'HIGH',
        });
      }
    }
  }

  // Extract Timeline
  if (lowerText.includes('asap') || lowerText.includes('urgent') || lowerText.includes('soon')) {
    const evidence = findEvidence(originalText, 'ASAP') || 
                     findEvidence(originalText, 'urgent') || 
                     findEvidence(originalText, 'soon');
    if (evidence) {
      requirements.push({
        id: generateRequirementId(),
        category: 'Timeline',
        requirement: 'Urgent timeline required',
        status: 'UNCLEAR',
        evidence,
        reason: 'Timeline mentioned as urgent but no specific date provided',
        priority: 'HIGH',
        clarificationQuestion: 'What is the specific project deadline or launch date?',
      });
    }
  }

  // Extract Design Preferences
  for (const keyword of ['modern', 'professional', 'clean', 'elegant', 'minimal']) {
    if (lowerText.includes(keyword)) {
      const evidence = findEvidence(originalText, keyword);
      if (evidence) {
        requirements.push({
          id: generateRequirementId(),
          category: 'Design Preferences',
          requirement: `${keyword.charAt(0).toUpperCase() + keyword.slice(1)} design style`,
          status: 'CONFIRMED',
          evidence,
          reason: 'Design preference explicitly mentioned',
          priority: 'MEDIUM',
        });
        break; // Only capture one design preference
      }
    }
  }

  // Check for MISSING requirements (always applicable for projects)
  const hasPagesMentioned = lowerText.includes('page') || lowerText.includes('screen');
  if (!hasPagesMentioned) {
    requirements.push({
      id: generateRequirementId(),
      category: 'Pages & Screens',
      requirement: 'Required pages and screens not specified',
      status: 'MISSING',
      evidence: null,
      reason: 'No information provided about required pages or screens',
      priority: 'HIGH',
      clarificationQuestion: 'Which pages and screens need to be included in the project?',
    });
  }

  const hasTechStack = lowerText.includes('technology') || lowerText.includes('stack') || 
                        lowerText.includes('framework') || lowerText.includes('platform');
  if (!hasTechStack) {
    requirements.push({
      id: generateRequirementId(),
      category: 'Technology Stack',
      requirement: 'Technology stack preferences not specified',
      status: 'MISSING',
      evidence: null,
      reason: 'No information provided about technology preferences or constraints',
      priority: 'MEDIUM',
      clarificationQuestion: 'Are there any specific technology requirements or preferences?',
    });
  }

  const hasContentOwner = lowerText.includes('content') && (lowerText.includes('provide') || lowerText.includes('owner'));
  if (!hasContentOwner) {
    requirements.push({
      id: generateRequirementId(),
      category: 'Content Requirements',
      requirement: 'Content ownership and provision not specified',
      status: 'MISSING',
      evidence: null,
      reason: 'No information about who will provide and manage content',
      priority: 'HIGH',
      clarificationQuestion: 'Who will be responsible for providing and maintaining the content?',
    });
  }

  const hasBudget = lowerText.includes('budget') || lowerText.includes('cost') || lowerText.includes('$');
  if (!hasBudget) {
    requirements.push({
      id: generateRequirementId(),
      category: 'Budget',
      requirement: 'Budget or cost expectations not specified',
      status: 'MISSING',
      evidence: null,
      reason: 'No budget or cost information provided',
      priority: 'MEDIUM',
      clarificationQuestion: 'What is the budget range for this project?',
    });
  }

  const hasDeadline = lowerText.includes('deadline') || lowerText.includes('launch date') || lowerText.includes('due date');
  if (!hasDeadline && !lowerText.includes('asap')) {
    requirements.push({
      id: generateRequirementId(),
      category: 'Timeline',
      requirement: 'Specific deadline not provided',
      status: 'MISSING',
      evidence: null,
      reason: 'No specific timeline or deadline mentioned',
      priority: 'HIGH',
      clarificationQuestion: 'What is the target launch date or project deadline?',
    });
  }

  return requirements;
}

export function generateExtractionResult(
  requirements: Requirement[],
  sourceText: string
): RequirementExtractionResult {
  const confirmed = requirements.filter(r => r.status === 'CONFIRMED');
  const unclear = requirements.filter(r => r.status === 'UNCLEAR');
  const missing = requirements.filter(r => r.status === 'MISSING');

  return {
    requirements,
    extractedAt: new Date().toISOString(),
    sourceTextLength: sourceText.length,
    totalRequirements: requirements.length,
    confirmedCount: confirmed.length,
    unclearCount: unclear.length,
    missingCount: missing.length,
  };
}
