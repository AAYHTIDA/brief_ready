/**
 * Module 8: Priority Clarification Questions UI Component
 * Grouped, answerable questions with progress tracking
 */

import { useState } from 'react';
import { AlertCircle, CheckCircle, ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';
import { ClarificationResult, ClarificationQuestion } from '../../features/clarification/clarificationTypes';
import { answerQuestion } from '../../features/clarification/clarificationService';

interface ClarificationQuestionsProps {
  result: ClarificationResult;
  onUpdate: (updated: ClarificationResult) => void;
}

function priorityBadge(priority: ClarificationQuestion['priority'], isBlocker: boolean) {
  if (isBlocker) return <span className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">Blocker</span>;
  if (priority === 'HIGH') return <span className="text-xs font-semibold text-orange-600 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-full">High</span>;
  if (priority === 'MEDIUM') return <span className="text-xs font-semibold text-yellow-600 bg-yellow-50 border border-yellow-200 px-2 py-0.5 rounded-full">Medium</span>;
  return <span className="text-xs font-semibold text-gray-500 bg-gray-50 border border-gray-200 px-2 py-0.5 rounded-full">Low</span>;
}

function QuestionRow({
  question,
  onAnswer,
}: {
  question: ClarificationQuestion;
  onAnswer: (id: string, answer: string) => void;
}) {
  const [localAnswer, setLocalAnswer] = useState(question.answer);
  const isAnswered = question.status === 'answered';

  const handleBlur = () => {
    onAnswer(question.id, localAnswer);
  };

  return (
    <div className={`p-4 rounded-lg border ${isAnswered ? 'border-green-200 bg-green-50' : question.isBlocker ? 'border-red-200 bg-red-50' : 'border-gray-200 bg-white'}`}>
      <div className="flex items-start gap-3">
        <div className="mt-0.5">
          {isAnswered
            ? <CheckCircle className="w-4 h-4 text-green-500" />
            : question.isBlocker
            ? <AlertCircle className="w-4 h-4 text-red-500" />
            : <HelpCircle className="w-4 h-4 text-gray-400" />
          }
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-medium text-gray-900">{question.question}</p>
            {priorityBadge(question.priority, question.isBlocker)}
          </div>
          {question.hint && (
            <p className="text-xs text-gray-500 italic">{question.hint}</p>
          )}
          <textarea
            className="w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none bg-white"
            rows={2}
            placeholder="Type your answer here..."
            value={localAnswer}
            onChange={(e) => setLocalAnswer(e.target.value)}
            onBlur={handleBlur}
          />
        </div>
      </div>
    </div>
  );
}

export function ClarificationQuestions({ result, onUpdate }: ClarificationQuestionsProps) {
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (category: string) => {
    setOpenGroups((prev) => ({ ...prev, [category]: !prev[category] }));
  };

  const handleAnswer = (questionId: string, answer: string) => {
    const updated = answerQuestion(result, questionId, answer);
    onUpdate(updated);
  };

  if (result.allQuestions.length === 0) {
    return (
      <p className="text-sm text-gray-500 text-center py-6">
        No clarification questions — the request is well specified!
      </p>
    );
  }

  const progressPct = result.totalCount > 0
    ? Math.round((result.answeredCount / result.totalCount) * 100)
    : 0;

  return (
    <div className="space-y-4">
      {/* Progress header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-gray-700">
            {result.answeredCount} of {result.totalCount} answered
          </span>
          <span className={`font-semibold ${progressPct === 100 ? 'text-green-600' : 'text-blue-600'}`}>
            {progressPct}%
          </span>
        </div>
        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${progressPct === 100 ? 'bg-green-500' : 'bg-blue-500'}`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
        {result.blockerCount > 0 && (
          <p className="text-xs text-red-600">
            {result.answeredBlockerCount}/{result.blockerCount} critical blocker{result.blockerCount > 1 ? 's' : ''} answered
          </p>
        )}
      </div>

      {/* Grouped questions */}
      {result.groups.map((group) => {
        const isOpen = openGroups[group.category] !== false; // open by default
        const allAnswered = group.answeredCount === group.totalCount;

        return (
          <div key={group.category} className="border border-gray-200 rounded-lg overflow-hidden">
            <button
              className={`w-full flex items-center justify-between px-4 py-3 text-left text-sm font-semibold ${allAnswered ? 'bg-green-50 text-green-800' : 'bg-gray-50 text-gray-800'}`}
              onClick={() => toggleGroup(group.category)}
            >
              <span className="flex items-center gap-2">
                {allAnswered ? (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                ) : (
                  <HelpCircle className="w-4 h-4 text-gray-400" />
                )}
                {group.category}
                <span className="font-normal text-gray-500">
                  ({group.answeredCount}/{group.totalCount})
                </span>
              </span>
              {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {isOpen && (
              <div className="p-3 space-y-3 bg-white">
                {group.questions.map((q) => (
                  <QuestionRow key={q.id} question={q} onAnswer={handleAnswer} />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
