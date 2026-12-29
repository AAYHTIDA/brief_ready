import React from 'react';
import { LucideIcon } from 'lucide-react';
import { EmptyState } from './EmptyState';

interface ResultCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  emptyStateTitle: string;
  emptyStateDescription: string;
  children?: React.ReactNode;
  isEmpty?: boolean;
}

export function ResultCard({
  icon: Icon,
  title,
  description,
  emptyStateTitle,
  emptyStateDescription,
  children,
  isEmpty = true,
}: ResultCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
      <div className="p-5 border-b border-gray-100">
        <div className="flex items-start gap-3">
          <div className="bg-blue-50 p-2 rounded-lg flex-shrink-0">
            <Icon className="w-5 h-5 text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-semibold text-gray-900 mb-1">{title}</h3>
            <p className="text-xs text-gray-600">{description}</p>
          </div>
        </div>
      </div>
      
      <div className="p-5">
        {isEmpty ? (
          <EmptyState
            icon={Icon}
            title={emptyStateTitle}
            description={emptyStateDescription}
          />
        ) : (
          children
        )}
      </div>
    </div>
  );
}
