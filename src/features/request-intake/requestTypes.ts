export type RequestStatus = "draft" | "submitted" | "analyzed";

export interface ClientRequest {
  id: string;
  originalText: string;
  currentText: string;
  createdAt: string;
  updatedAt: string;
  status: RequestStatus;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface RequestState {
  currentRequest: ClientRequest | null;
  inputText: string;
  isExampleLoaded: boolean;
  validationErrors: ValidationError[];
  isSubmitting: boolean;
}
