function ErrorBanner({ message, onRetry, onDismiss }) {
  if (!message) return null;

  return (
    <div className="error-banner" role="alert" aria-live="assertive">
      <div className="error-banner__content">
        <span className="error-banner__icon" aria-hidden="true">!</span>
        <p className="error-banner__message">{message}</p>
      </div>
      <div className="error-banner__actions">
        {onRetry && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={onRetry}>
            Retry
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={onDismiss}
            aria-label="Dismiss error"
          >
            Dismiss
          </button>
        )}
      </div>
    </div>
  );
}

export default ErrorBanner;
