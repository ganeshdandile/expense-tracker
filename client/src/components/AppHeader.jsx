function AppHeader({ loading, onRefresh }) {
  return (
    <header className="app-header">
      <div className="brand">
        <div className="brand__mark" aria-hidden="true">
          $
        </div>
        <div>
          <h1 className="brand__title">Expense Tracker</h1>
          <p className="brand__subtitle">Track daily spending and see where your money goes</p>
        </div>
      </div>
      <button
        type="button"
        className="btn btn--secondary btn--sm"
        onClick={onRefresh}
        disabled={loading}
      >
        {loading ? 'Refreshing…' : 'Refresh'}
      </button>
    </header>
  );
}

export default AppHeader;
