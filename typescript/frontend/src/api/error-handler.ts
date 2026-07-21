import axios, { AxiosError } from 'axios';

export interface ApiError {
  statusCode: number;
  message: string;
  errorCode?: string;
  errors?: Record<string, string[]>;
  timestamp?: string;
  path?: string;
}

export class ApiErrorHandler {
  static parse(error: unknown): ApiError {
    // Network error (no response from server)
    if (!axios.isAxiosError(error)) {
      return {
        statusCode: 0,
        message: 'Network error. Please check your connection.',
        errorCode: 'NETWORK_ERROR',
      };
    }

    const axiosError = error as AxiosError<any>;

    // Server returned an error response
    if (axiosError.response) {
      const { status, data } = axiosError.response;
      return {
        statusCode: status,
        message: data.message || this.getDefaultMessage(status),
        errorCode: data.errorCode,
        errors: data.errors,
        timestamp: data.timestamp,
        path: data.path,
      };
    }

    // Request was made but no response received
    if (axiosError.request) {
      return {
        statusCode: 0,
        message: 'No response from server. Please try again.',
        errorCode: 'NO_RESPONSE',
      };
    }

    // Error during request setup
    return {
      statusCode: 0,
      message: axiosError.message || 'An unexpected error occurred.',
      errorCode: 'REQUEST_ERROR',
    };
  }

  static getDefaultMessage(statusCode: number): string {
    const messages: Record<number, string> = {
      400: 'Invalid request. Please check your input.',
      401: 'Please log in again.',
      403: 'You don\'t have permission to perform this action.',
      404: 'Resource not found.',
      409: 'This resource already exists.',
      422: 'Please check your input and try again.',
      429: 'Too many requests. Please wait before trying again.',
      500: 'Server error. Please try again later.',
      502: 'Service temporarily unavailable.',
      503: 'Service is under maintenance.',
    };
    return messages[statusCode] || 'An error occurred. Please try again.';
  }

  static isValidationError(error: ApiError): boolean {
    return (
      error.statusCode === 400 &&
      (error.errorCode === 'VALIDATION_ERROR' || !!error.errors)
    );
  }

  static isDuplicateError(error: ApiError): boolean {
    return error.statusCode === 409 || error.errorCode === 'DUPLICATE_ENTRY';
  }

  static isAuthError(error: ApiError): boolean {
    return error.statusCode === 401;
  }

  static isRateLimitError(error: ApiError): boolean {
    return error.statusCode === 429;
  }
}
