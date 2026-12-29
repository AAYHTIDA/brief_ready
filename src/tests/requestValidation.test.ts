import { describe, it, expect } from 'vitest';
import {
  validateRequest,
  isRequestValid,
  shouldWarnAboutLength,
  getCharacterCount,
  EXAMPLE_REQUEST,
} from '../features/request-intake/requestValidation';

describe('Request Validation', () => {
  describe('validateRequest', () => {
    it('should reject empty input', () => {
      const errors = validateRequest('');
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0]?.message).toContain('enter a client request');
    });

    it('should reject whitespace-only input', () => {
      const errors = validateRequest('   \n\t  ');
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should accept valid input', () => {
      const errors = validateRequest('Build a website for my bakery');
      expect(errors.length).toBe(0);
    });

    it('should accept multiline input', () => {
      const multilineRequest = `Build a website for my bakery.
      It should have a contact form.
      We need it ASAP.`;
      const errors = validateRequest(multilineRequest);
      expect(errors.length).toBe(0);
    });

    it('should accept input with special characters', () => {
      const errors = validateRequest('Need a site with $pricing & contact@email.com!');
      expect(errors.length).toBe(0);
    });
  });

  describe('isRequestValid', () => {
    it('should return false for empty input', () => {
      expect(isRequestValid('')).toBe(false);
    });

    it('should return true for valid input', () => {
      expect(isRequestValid('Valid request text')).toBe(true);
    });
  });

  describe('shouldWarnAboutLength', () => {
    it('should not warn for normal length', () => {
      expect(shouldWarnAboutLength(1000)).toBe(false);
    });

    it('should warn for very long input', () => {
      expect(shouldWarnAboutLength(15000)).toBe(true);
    });
  });

  describe('getCharacterCount', () => {
    it('should return correct character count', () => {
      expect(getCharacterCount('hello')).toBe(5);
      expect(getCharacterCount('')).toBe(0);
      expect(getCharacterCount('hello world')).toBe(11);
    });
  });

  describe('EXAMPLE_REQUEST', () => {
    it('should be a non-empty string', () => {
      expect(EXAMPLE_REQUEST.length).toBeGreaterThan(0);
    });

    it('should be valid according to validation rules', () => {
      expect(isRequestValid(EXAMPLE_REQUEST)).toBe(true);
    });
  });
});
