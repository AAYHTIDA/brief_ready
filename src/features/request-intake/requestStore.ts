import { create } from 'zustand';
import { ClientRequest, RequestState, ValidationError } from './requestTypes';
import { validateRequest, EXAMPLE_REQUEST } from './requestValidation';

interface RequestActions {
  setInputText: (text: string) => void;
  loadExample: () => void;
  clearInput: () => void;
  submitRequest: () => void;
  createNewBrief: () => void;
  setValidationErrors: (errors: ValidationError[]) => void;
  clearValidationErrors: () => void;
}

type RequestStore = RequestState & RequestActions;

function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export const useRequestStore = create<RequestStore>((set, get) => ({
  // State
  currentRequest: null,
  inputText: '',
  isExampleLoaded: false,
  validationErrors: [],
  isSubmitting: false,

  // Actions
  setInputText: (text: string) => {
    set({ inputText: text, validationErrors: [] });
  },

  loadExample: () => {
    set({ 
      inputText: EXAMPLE_REQUEST, 
      isExampleLoaded: true,
      validationErrors: [] 
    });
  },

  clearInput: () => {
    set({ 
      inputText: '', 
      isExampleLoaded: false,
      validationErrors: [] 
    });
  },

  submitRequest: () => {
    const { inputText } = get();
    
    // Validate input
    const errors = validateRequest(inputText);
    if (errors.length > 0) {
      set({ validationErrors: errors });
      return;
    }

    // Create new request
    const now = new Date().toISOString();
    const newRequest: ClientRequest = {
      id: generateRequestId(),
      originalText: inputText.trim(),
      currentText: inputText.trim(),
      createdAt: now,
      updatedAt: now,
      status: 'submitted',
    };

    set({ 
      currentRequest: newRequest,
      validationErrors: [],
      isSubmitting: false,
    });

    // Note: Analysis will be triggered from Dashboard component
  },

  createNewBrief: () => {
    set({ 
      currentRequest: null,
      inputText: '',
      isExampleLoaded: false,
      validationErrors: [],
      isSubmitting: false,
    });
  },

  setValidationErrors: (errors: ValidationError[]) => {
    set({ validationErrors: errors });
  },

  clearValidationErrors: () => {
    set({ validationErrors: [] });
  },
}));
