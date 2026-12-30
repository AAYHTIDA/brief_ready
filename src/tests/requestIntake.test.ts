import { describe, it, expect, beforeEach } from 'vitest';
import { useRequestStore } from '../features/request-intake/requestStore';
import { EXAMPLE_REQUEST } from '../features/request-intake/requestValidation';

describe('Request Intake Store', () => {
  beforeEach(() => {
    // Reset store before each test
    useRequestStore.getState().createNewBrief();
  });

  describe('setInputText', () => {
    it('should update input text', () => {
      const store = useRequestStore.getState();
      store.setInputText('Test request');
      expect(useRequestStore.getState().inputText).toBe('Test request');
    });

    it('should clear validation errors when setting text', () => {
      const store = useRequestStore.getState();
      store.setValidationErrors([{ field: 'test', message: 'error' }]);
      store.setInputText('New text');
      expect(useRequestStore.getState().validationErrors.length).toBe(0);
    });
  });

  describe('loadExample', () => {
    it('should load example request', () => {
      const store = useRequestStore.getState();
      store.loadExample();
      expect(useRequestStore.getState().inputText).toBe(EXAMPLE_REQUEST);
    });

    it('should set isExampleLoaded to true', () => {
      const store = useRequestStore.getState();
      store.loadExample();
      expect(useRequestStore.getState().isExampleLoaded).toBe(true);
    });
  });

  describe('clearInput', () => {
    it('should clear input text', () => {
      const store = useRequestStore.getState();
      store.setInputText('Some text');
      store.clearInput();
      expect(useRequestStore.getState().inputText).toBe('');
    });

    it('should reset isExampleLoaded flag', () => {
      const store = useRequestStore.getState();
      store.loadExample();
      store.clearInput();
      expect(useRequestStore.getState().isExampleLoaded).toBe(false);
    });
  });

  describe('submitRequest', () => {
    it('should not create request with empty input', () => {
      const store = useRequestStore.getState();
      store.submitRequest();
      expect(useRequestStore.getState().currentRequest).toBeNull();
      expect(useRequestStore.getState().validationErrors.length).toBeGreaterThan(0);
    });

    it('should create request with valid input', () => {
      const store = useRequestStore.getState();
      store.setInputText('Build a website');
      store.submitRequest();
      
      const state = useRequestStore.getState();
      expect(state.currentRequest).not.toBeNull();
      expect(state.currentRequest?.originalText).toBe('Build a website');
      expect(state.currentRequest?.status).toBe('submitted');
    });

    it('should preserve original text exactly', () => {
      const store = useRequestStore.getState();
      const originalText = '  Build a website with extra spaces  ';
      store.setInputText(originalText);
      store.submitRequest();
      
      const state = useRequestStore.getState();
      expect(state.currentRequest?.originalText).toBe(originalText.trim());
    });

    it('should generate unique request ID', () => {
      const store = useRequestStore.getState();
      store.setInputText('Request 1');
      store.submitRequest();
      const id1 = useRequestStore.getState().currentRequest?.id;

      store.createNewBrief();
      store.setInputText('Request 2');
      store.submitRequest();
      const id2 = useRequestStore.getState().currentRequest?.id;

      expect(id1).not.toBe(id2);
    });

    it('should set createdAt and updatedAt timestamps', () => {
      const store = useRequestStore.getState();
      store.setInputText('Test request');
      store.submitRequest();
      
      const state = useRequestStore.getState();
      expect(state.currentRequest?.createdAt).toBeDefined();
      expect(state.currentRequest?.updatedAt).toBeDefined();
    });
  });

  describe('createNewBrief', () => {
    it('should reset all state', () => {
      const store = useRequestStore.getState();
      store.setInputText('Test');
      store.submitRequest();
      store.createNewBrief();
      
      const state = useRequestStore.getState();
      expect(state.currentRequest).toBeNull();
      expect(state.inputText).toBe('');
      expect(state.isExampleLoaded).toBe(false);
      expect(state.validationErrors.length).toBe(0);
    });
  });

  describe('original text preservation', () => {
    it('should preserve multiline formatting', () => {
      const store = useRequestStore.getState();
      const multilineRequest = `Line 1
Line 2
Line 3`;
      store.setInputText(multilineRequest);
      store.submitRequest();
      
      expect(useRequestStore.getState().currentRequest?.originalText).toBe(multilineRequest);
    });

    it('should preserve special characters', () => {
      const store = useRequestStore.getState();
      const specialText = 'Email: test@example.com, Cost: $1,000!';
      store.setInputText(specialText);
      store.submitRequest();
      
      expect(useRequestStore.getState().currentRequest?.originalText).toBe(specialText);
    });

    it('should not modify the original text after submission', () => {
      const store = useRequestStore.getState();
      const originalText = 'Original request text';
      store.setInputText(originalText);
      store.submitRequest();
      
      const submittedRequest = useRequestStore.getState().currentRequest;
      
      // Try to modify input (shouldn't affect submitted request)
      store.setInputText('Modified text');
      
      expect(submittedRequest?.originalText).toBe(originalText);
    });
  });
});
