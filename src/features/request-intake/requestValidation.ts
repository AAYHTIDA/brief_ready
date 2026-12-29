import { ValidationError } from './requestTypes';

export const EXAMPLE_REQUEST = "Build a modern website for our bakery with a contact form. We need it ASAP.";

export const MAX_RECOMMENDED_LENGTH = 10000;

export function validateRequest(text: string): ValidationError[] {
  const errors: ValidationError[] = [];

  // Check for empty input
  if (!text || text.trim().length === 0) {
    errors.push({
      field: 'requestText',
      message: 'Please enter a client request before analyzing.',
    });
    return errors;
  }

  // Check for whitespace-only input
  if (text.trim().length === 0) {
    errors.push({
      field: 'requestText',
      message: 'Request cannot contain only whitespace.',
    });
  }

  return errors;
}

export function isRequestValid(text: string): boolean {
  return validateRequest(text).length === 0;
}

export function shouldWarnAboutLength(length: number): boolean {
  return length > MAX_RECOMMENDED_LENGTH;
}

export function getCharacterCount(text: string): number {
  return text.length;
}
