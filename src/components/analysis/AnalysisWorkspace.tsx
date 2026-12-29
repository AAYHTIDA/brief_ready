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

interface AnalysisWorkspaceProps {
  hasRequest: boolean;
}

export function AnalysisWorkspace({ hasRequest }: AnalysisWorkspaceProps) {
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
          isEmpty={true}
        />

        {/* Panel 2: Unclear Requirements */}
        <ResultCard
          icon={HelpCircle}
          title="Unclear Requirements"
          description="Requirements that need further clarification."
          emptyStateTitle="No Analysis Yet"
          emptyStateDescription="Submit a request to identify unclear requirements."
          isEmpty={true}
        />

        {/* Panel 3: Missing Information */}
        <ResultCard
          icon={AlertTriangle}
          title="Missing Information"
          description="Important project details not yet specified."
          emptyStateTitle="No Analysis Yet"
          emptyStateDescription="Submit a request to identify missing information."
          isEmpty={true}
        />

        {/* Panel 4: Project Readiness */}
        <ResultCard
          icon={TrendingUp}
          title="Project Readiness"
          description="Overview of how clearly the project is defined."
          emptyStateTitle="No Analysis Yet"
          emptyStateDescription="Submit a request to assess project readiness."
          isEmpty={true}
        />

        {/* Panel 5: Draft Brief */}
        <ResultCard
          icon={FileText}
          title="Draft Brief"
          description="Structured project scope summary based on confirmed information."
          emptyStateTitle="No Analysis Yet"
          emptyStateDescription="Submit a request to generate a draft project brief."
          isEmpty={true}
        />

        {/* Panel 6: Deliverables Checklist */}
        <ResultCard
          icon={ClipboardList}
          title="Deliverables Checklist"
          description="Identified deliverables and pending project decisions."
          emptyStateTitle="No Analysis Yet"
          emptyStateDescription="Submit a request to identify deliverables."
          isEmpty={true}
        />

        {/* Panel 7: Priority Questions */}
        <ResultCard
          icon={MessageCircleQuestion}
          title="Priority Questions"
          description="Questions to answer before development begins."
          emptyStateTitle="No Analysis Yet"
          emptyStateDescription="Submit a request to generate priority questions."
          isEmpty={true}
        />
      </div>

      {/* Information Message */}
      {hasRequest && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            <span className="font-semibold">Request received successfully.</span> The requirement
            analysis engine will be connected in the next development phase.
          </p>
        </div>
      )}
    </div>
  );
}
