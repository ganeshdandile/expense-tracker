function SuccessBanner({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div className="success-banner" role="status" aria-live="polite">
      <div className="success-banner__content">
        <span className="success-banner__icon" aria-hidden="true">✓</span>
        <p className="success-banner__message">{message}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={onDismiss}
          aria-label="Dismiss notification"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}

export default SuccessBanner;
