/**
 * Module 6: Draft Brief Display Component
 * Displays the generated draft project brief
 */

import React, { useState } from 'react';
import { FileText, Copy, Download, CheckCircle, AlertTriangle } from 'lucide-react';
import { DraftBrief } from '../../features/brief-generation/briefTypes';
import { exportBriefAsMarkdown, exportBriefAsText } from '../../features/brief-generation/briefGenerationService';
import { Button } from '../common/Button';

interface DraftBriefDisplayProps {
  brief: DraftBrief;
  warnings?: string[];
  onCopyMarkdown?: () => void;
  onCopyText?: () => void;
  onDownload?: () => void;
}

export function DraftBriefDisplay({
  brief,
  warnings = [],
  onCopyMarkdown,
  onCopyText,
  onDownload,
}: DraftBriefDisplayProps) {
  const [copiedFormat, setCopiedFormat] = useState<'markdown' | 'text' | null>(null);

  const handleCopyMarkdown = () => {
    const markdown = exportBriefAsMarkdown(brief);
    navigator.clipboard.writeText(markdown);
    setCopiedFormat('markdown');
    setTimeout(() => setCopiedFormat(null), 2000);
    onCopyMarkdown?.();
  };

  const handleCopyText = () => {
    const text = exportBriefAsText(brief);
    navigator.clipboard.writeText(text);
    setCopiedFormat('text');
    setTimeout(() => setCopiedFormat(null), 2000);
    onCopyText?.();
  };

  const handleDownload = () => {
    const markdown = exportBriefAsMarkdown(brief);
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${brief.projectTitle.replace(/[^a-z0-9]/gi, '_')}_brief.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onDownload?.();
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
      {/* Header */}
      <div className="border-b border-gray-200 p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">{brief.projectTitle}</h3>
              <p className="text-sm text-gray-500 mt-1">
                Generated {new Date(brief.generatedAt).toLocaleString()}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyMarkdown}
              disabled={copiedFormat === 'markdown'}
            >
              {copiedFormat === 'markdown' ? (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-2" />
                  Copy Markdown
                </>
              )}
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyText}
              disabled={copiedFormat === 'text'}
            >
              {copiedFormat === 'text' ? (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-2" />
                  Copy Text
                </>
              )}
            </Button>
            
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
          </div>
        </div>

        {/* Metadata */}
        <div className="mt-4 flex items-center gap-6 text-sm">
          <div>
            <span className="text-gray-600">Readiness:</span>
            <span className="ml-2 font-semibold text-gray-900">
              {brief.metadata.readinessPercentage}%
            </span>
          </div>
          <div>
            <span className="text-gray-600">Sections:</span>
            <span className="ml-2 font-semibold text-gray-900">
              {brief.metadata.totalSections}
            </span>
          </div>
          <div>
            <span className="text-gray-600">Confirmed Requirements:</span>
            <span className="ml-2 font-semibold text-gray-900">
              {brief.metadata.confirmedRequirements}
            </span>
          </div>
          <div>
            <span className="text-gray-600">Completeness:</span>
            <span
              className={`ml-2 font-semibold ${
                brief.metadata.estimatedCompleteness === 'HIGH'
                  ? 'text-green-600'
                  : brief.metadata.estimatedCompleteness === 'MEDIUM'
                  ? 'text-yellow-600'
                  : 'text-red-600'
              }`}
            >
              {brief.metadata.estimatedCompleteness}
            </span>
          </div>
        </div>
      </div>

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="border-b border-gray-200 bg-yellow-50 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-yellow-900 mb-2">Warnings</h4>
              <ul className="text-sm text-yellow-800 space-y-1">
                {warnings.map((warning, index) => (
                  <li key={index}>• {warning}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Brief Content */}
      <div className="p-6 space-y-6">
        {/* Summary */}
        <div>
          <h4 className="text-lg font-bold text-gray-900 mb-3">Executive Summary</h4>
          <p className="text-gray-700 leading-relaxed">{brief.summary}</p>
        </div>

        {/* Sections */}
        {brief.sections.map((section) => (
          <div key={section.id}>
            <h4 className="text-lg font-bold text-gray-900 mb-3">{section.title}</h4>
            <div className="bg-gray-50 rounded-lg p-4">
              <div
                className="text-gray-700 whitespace-pre-line leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: section.content
                    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                    .replace(/\*(.*?)\*/g, '<em>$1</em>'),
                }}
              />
            </div>
          </div>
        ))}

        {/* Next Steps */}
        {brief.nextSteps.length > 0 && (
          <div>
            <h4 className="text-lg font-bold text-gray-900 mb-3">Next Steps</h4>
            <div className="bg-blue-50 rounded-lg p-4">
              <ol className="text-gray-700 space-y-2">
                {brief.nextSteps.map((step, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="font-semibold text-blue-600 min-w-[24px]">
                      {index + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
