import React from 'react';
import { ApiError, ApiErrorHandler } from '../api/error-handler';

interface ErrorMessageProps {
  error: ApiError | null;
  onDismiss?: () => void;
  className?: string;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  error,
  onDismiss,
  className = '',
}) => {
  if (!error) return null;

  const isValidation = ApiErrorHandler.isValidationError(error);
  const isDuplicate = ApiErrorHandler.isDuplicateError(error);
  const isRateLimit = ApiErrorHandler.isRateLimitError(error);

  const bgColor = isRateLimit
    ? 'bg-yellow-50 border-yellow-200'
    : isDuplicate
      ? 'bg-orange-50 border-orange-200'
      : isValidation
        ? 'bg-blue-50 border-blue-200'
        : 'bg-red-50 border-red-200';

  const textColor = isRateLimit
    ? 'text-yellow-800'
    : isDuplicate
      ? 'text-orange-800'
      : isValidation
        ? 'text-blue-800'
        : 'text-red-800';

  const borderColor = isRateLimit
    ? 'border-l-yellow-400'
    : isDuplicate
      ? 'border-l-orange-400'
      : isValidation
        ? 'border-l-blue-400'
        : 'border-l-red-400';

  return (
    <div
      className={`${className} ${bgColor} ${textColor} border-l-4 ${borderColor} p-4 rounded-md mb-4`}
      role="alert"
    >
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <p className="font-medium">{error.message}</p>

          {isValidation && error.errors && (
            <ul className="mt-2 text-sm list-disc list-inside space-y-1">
              {Object.entries(error.errors).map(([field, messages]) => (
                <li key={field}>
                  <strong>{field}:</strong> {messages.join(', ')}
                </li>
              ))}
            </ul>
          )}

          {isRateLimit && (
            <p className="mt-2 text-sm">
              Please wait a moment before trying again.
            </p>
          )}

          {isDuplicate && (
            <p className="mt-2 text-sm">
              This resource already exists. Try a different value or update the existing one.
            </p>
          )}
        </div>

        {onDismiss && (
          <button
            onClick={onDismiss}
            className="ml-4 text-gray-400 hover:text-gray-600"
            aria-label="Dismiss error"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
};

interface ErrorToastProps {
  error: ApiError | null;
  visible?: boolean;
  duration?: number;
  onDismiss?: () => void;
}

export const ErrorToast: React.FC<ErrorToastProps> = ({
  error,
  visible = true,
  duration = 5000,
  onDismiss,
}) => {
  const [isVisible, setIsVisible] = React.useState(visible);

  React.useEffect(() => {
    if (!visible || !error) {
      setIsVisible(false);
      return;
    }

    setIsVisible(true);
    const timer = setTimeout(() => {
      setIsVisible(false);
      onDismiss?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [visible, error, duration, onDismiss]);

  if (!isVisible || !error) return null;

  const isDuplicate = ApiErrorHandler.isDuplicateError(error);
  const isRateLimit = ApiErrorHandler.isRateLimitError(error);

  const bgColor = isRateLimit
    ? 'bg-yellow-600'
    : isDuplicate
      ? 'bg-orange-600'
      : 'bg-red-600';

  return (
    <div
      className={`fixed bottom-4 right-4 ${bgColor} text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 animate-slide-up`}
    >
      <span className="text-sm">{error.message}</span>
      <button
        onClick={() => {
          setIsVisible(false);
          onDismiss?.();
        }}
        className="text-white hover:text-gray-200"
      >
        ✕
      </button>
    </div>
  );
};
