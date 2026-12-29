import React from 'react';
import { Send, Eraser, Sparkles } from 'lucide-react';
import { Button } from '../common/Button';

interface RequestActionsProps {
  onAnalyze: () => void;
  onClear: () => void;
  onLoadExample: () => void;
  disabled?: boolean;
  isExampleLoaded?: boolean;
}

export function RequestActions({
  onAnalyze,
  onClear,
  onLoadExample,
  disabled = false,
  isExampleLoaded = false,
}: RequestActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        variant="primary"
        onClick={onAnalyze}
        disabled={disabled}
        className="flex items-center gap-2"
      >
        <Send className="w-4 h-4" />
        Analyze Request
      </Button>
      
      <Button
        variant="outline"
        onClick={onClear}
        disabled={disabled}
        className="flex items-center gap-2"
      >
        <Eraser className="w-4 h-4" />
        Clear
      </Button>
      
      <Button
        variant="ghost"
        onClick={onLoadExample}
        disabled={disabled || isExampleLoaded}
        className="flex items-center gap-2"
      >
        <Sparkles className="w-4 h-4" />
        {isExampleLoaded ? 'Example Loaded' : 'Try Example'}
      </Button>
    </div>
  );
}
