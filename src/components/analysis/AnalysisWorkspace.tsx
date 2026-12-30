import React from 'react';
import {
  CheckCircle,
  HelpCircle,
  AlertTriangle,
  TrendingUp,
  FileText,
  ClipboardList,
  MessageCircleQuestion,
} from 'lucide-react';
import { ResultCard } from './ResultCard';
import { RequirementList } from './RequirementList';
import { ReadinessIndicator } from './ReadinessIndicator';
import { PriorityQuestions } from './PriorityQuestions';
import { useAnalysisStore } from '../../features/requirement-analysis/analysisStore';

interface AnalysisWorkspaceProps {
  hasRequest: boolean;
}

export function AnalysisWorkspace({ hasRequest }: AnalysisWorkspaceProps) {
  const {
    analysisComplete,
    requirements,
    confirmedCount,
    unclearCount,
    missingCount,
    validationResults,
    invalidCount,
    gapAnalysisResult,
    priorityQuestions,
  } = useAnalysisStore();

  const confirmedRequirements = requirements.filter(r => r.status === 'CONFIRMED');
  const unclearRequirements = requirements.filter(r => r.status === 'UNCLEAR');
  const missingRequirements = requirements.filter(r => r.status === 'MISSING');

  return (
    <div className="space-y-6">
      {/* Analysis Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Panel 1: Confirmed Requirements */}
        <ResultCard
          icon={CheckCircle}
          title="Confirmed Requirements"
          description="Requirements explicitly stated by the client."
          emptyStateTitle="No Analysis Yet"
          emptyStateDescription="Submit a project request to identify confirmed requirements."
          isEmpty={!analysisComplete || confirmedRequirements.length === 0}
        >
          <RequirementList 
            requirements={confirmedRequirements} 
            validationResults={validationResults}
            emptyMessage="No confirmed requirements found"
          />
        </ResultCard>

        {/* Panel 2: Unclear Requirements */}
        <ResultCard
          icon={HelpCircle}
          title="Unclear Requirements"
          description="Requirements that need further clarification."
          emptyStateTitle="No Analysis Yet"
          emptyStateDescription="Submit a request to identify unclear requirements."
          isEmpty={!analysisComplete || unclearRequirements.length === 0}
        >
          <RequirementList 
            requirements={unclearRequirements}
            validationResults={validationResults}
            emptyMessage="No unclear requirements found"
          />
        </ResultCard>

        {/* Panel 3: Missing Information */}
        <ResultCard
          icon={AlertTriangle}
          title="Missing Information"
          description="Important project details not yet specified."
          emptyStateTitle="No Analysis Yet"
          emptyStateDescription="Submit a request to identify missing information."
          isEmpty={!analysisComplete || missingRequirements.length === 0}
        >
          <RequirementList 
            requirements={missingRequirements}
            validationResults={validationResults}
            emptyMessage="No missing information - all details provided!"
          />
        </ResultCard>

        {/* Panel 4: Project Readiness */}
        <ResultCard
          icon={TrendingUp}
          title="Project Readiness"
          description="Overview of how clearly the project is defined."
          emptyStateTitle="No Analysis Yet"
          emptyStateDescription="Submit a request to assess project readiness."
          isEmpty={!analysisComplete || !gapAnalysisResult}
        >
          {gapAnalysisResult && (
            <ReadinessIndicator
              readinessScore={gapAnalysisResult.readinessScore}
              confirmedCount={confirmedCount}
              unclearCount={unclearCount}
              missingCount={missingCount}
              invalidCount={invalidCount}
            />
          )}
        </ResultCard>

        {/* Panel 5: Draft Brief */}
        <ResultCard
          icon={FileText}
          title="Draft Brief"
          description="Structured project scope summary based on confirmed information."
          emptyStateTitle="Coming Soon"
          emptyStateDescription="Draft brief generation will be available in Module 6."
          isEmpty={true}
        />

        {/* Panel 6: Deliverables Checklist */}
        <ResultCard
          icon={ClipboardList}
          title="Deliverables Checklist"
          description="Identified deliverables and pending project decisions."
          emptyStateTitle="Coming Soon"
          emptyStateDescription="Deliverables checklist will be available in Module 7."
          isEmpty={true}
        />

        {/* Panel 7: Priority Questions */}
        <ResultCard
          icon={MessageCircleQuestion}
          title="Priority Questions"
          description="Questions to answer before development begins."
          emptyStateTitle="No Analysis Yet"
          emptyStateDescription="Submit a request to generate priority questions."
          isEmpty={!analysisComplete || priorityQuestions.length === 0}
        >
          <PriorityQuestions questions={priorityQuestions} />
        </ResultCard>
      </div>

      {/* Success Message after Analysis */}
      {analysisComplete && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-sm text-green-800">
            <span className="font-semibold">Analysis complete!</span> {requirements.length} requirements extracted, 
            {' '}{confirmedCount} confirmed, {unclearCount} unclear, {missingCount} missing.
            {invalidCount > 0 && ` ${invalidCount} requirement(s) have invalid evidence.`}
          </p>
        </div>
      )}
    </div>
  );
}
