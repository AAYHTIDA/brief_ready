import React from 'react';
import { formatCharacterCount } from '../../utils/formatters';
import { shouldWarnAboutLength } from '../../features/request-intake/requestValidation';

interface CharacterCounterProps {
  count: number;
}

export function CharacterCounter({ count }: CharacterCounterProps) {
  const shouldWarn = shouldWarnAboutLength(count);

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className={shouldWarn ? 'text-yellow-600 font-medium' : 'text-gray-500'}>
        {formatCharacterCount(count)} characters
      </span>
      {shouldWarn && (
        <span className="text-yellow-600 text-xs">
          (Very long request - consider breaking into sections)
        </span>
      )}
    </div>
  );
}
