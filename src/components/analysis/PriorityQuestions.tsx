import React from 'react';
import { MessageCircleQuestion, AlertCircle } from 'lucide-react';
import { PriorityQuestion } from '../../features/requirement-analysis/analysisTypes';
import { Badge } from '../common/Badge';

interface PriorityQuestionsProps {
  questions: PriorityQuestion[];
}

export function PriorityQuestions({ questions }: PriorityQuestionsProps) {
  if (questions.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 text-sm">
        No clarification questions needed - all information is clear!
      </div>
    );
  }

  const priorityColors = {
    HIGH: 'error' as const,
    MEDIUM: 'warning' as const,
    LOW: 'info' as const,
  };

  return (
    <div className="space-y-3">
      {questions.map((question, index) => (
        <div
          key={question.id}
          className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-1">
              {question.priority === 'HIGH' ? (
                <AlertCircle className="w-5 h-5 text-red-600" />
              ) : (
                <MessageCircleQuestion className="w-5 h-5 text-blue-600" />
              )}
            </div>
            
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium text-gray-900 flex-1">
                  {index + 1}. {question.question}
                </p>
                <Badge variant={priorityColors[question.priority]}>
                  {question.priority}
                </Badge>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">
                  {question.category}
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
