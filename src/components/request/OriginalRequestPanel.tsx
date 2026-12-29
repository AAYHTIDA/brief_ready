import React from 'react';
import { FileText, Calendar } from 'lucide-react';
import { Badge } from '../common/Badge';
import { ClientRequest } from '../../features/request-intake/requestTypes';
import { formatDate } from '../../utils/formatters';

interface OriginalRequestPanelProps {
  request: ClientRequest;
}

export function OriginalRequestPanel({ request }: OriginalRequestPanelProps) {
  const statusVariants = {
    draft: 'neutral' as const,
    submitted: 'info' as const,
    analyzed: 'success' as const,
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 flex-1">
          <div className="bg-blue-100 p-2 rounded-lg flex-shrink-0">
            <FileText className="w-5 h-5 text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">Original Request</h3>
            <div className="flex items-center gap-3 flex-wrap">
              <Badge variant={statusVariants[request.status]}>
                {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
              </Badge>
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <Calendar className="w-3 h-3" />
                <span>{formatDate(request.createdAt)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
        <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
          {request.originalText}
        </p>
      </div>

      <div className="pt-2 border-t border-gray-200">
        <p className="text-xs text-gray-500 italic">
          Original request preserved for evidence validation and requirement traceability.
        </p>
      </div>
    </div>
  );
}
