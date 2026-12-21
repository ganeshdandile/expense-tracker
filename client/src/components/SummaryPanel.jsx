import { CATEGORY_COLORS, formatCurrency } from '../constants';

function SummaryPanel({ summary, loading, hasActiveFilters }) {
  const grandTotal = summary?.grandTotal ?? 0;
  const byCategory = summary?.byCategory ?? [];
  const totalCount = byCategory.reduce((sum, item) => sum + item.count, 0);

  return (
    <section className="summary-grid" aria-label="Expense summary">
      <div className="card summary-total">
        <div className="summary-total__header">
          <span className="eyebrow">Total Spending</span>
          {hasActiveFilters && (
            <span className="chip" title="The summary API aggregates all saved expenses">
              All time
            </span>
          )}
        </div>

        {loading && !summary ? (
          <div className="skeleton skeleton--hero" aria-hidden="true" />
        ) : (
          <p className="summary-total__value">{formatCurrency(grandTotal)}</p>
        )}

        <p className="summary-total__meta">
          {loading && !summary
            ? 'Loading summary…'
            : `${totalCount} ${totalCount === 1 ? 'expense' : 'expenses'} across ${byCategory.length} ${byCategory.length === 1 ? 'category' : 'categories'}`}
        </p>
      </div>

      <div className="card summary-breakdown">
        <div className="card__header">
          <h2 className="card__title">By Category</h2>
          {loading && summary && <span className="inline-status">Updating…</span>}
        </div>

        {loading && !summary ? (
          <div className="skeleton-stack" aria-hidden="true">
            <div className="skeleton skeleton--line" />
            <div className="skeleton skeleton--line" />
            <div className="skeleton skeleton--line" />
          </div>
        ) : byCategory.length === 0 ? (
          <p className="muted-text">Add an expense to see category totals here.</p>
        ) : (
          <ul className="category-bars">
            {byCategory.map((item) => {
              const color = CATEGORY_COLORS[item._id] || CATEGORY_COLORS.Other;
              const pct = grandTotal > 0 ? Math.round((item.total / grandTotal) * 100) : 0;

              return (
                <li key={item._id} className="category-bar">
                  <div className="category-bar__top">
                    <span className="category-bar__name">
                      <span
                        className="category-dot"
                        style={{ backgroundColor: color }}
                        aria-hidden="true"
                      />
                      {item._id}
                      <span className="category-bar__count">({item.count})</span>
                    </span>
                    <span className="category-bar__amount">
                      {formatCurrency(item.total)}
                      <span className="category-bar__pct">{pct}%</span>
                    </span>
                  </div>
                  <div className="category-bar__track" aria-hidden="true">
                    <div
                      className="category-bar__fill"
                      style={{ width: `${Math.max(pct, item.total > 0 ? 2 : 0)}%`, backgroundColor: color }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

export default SummaryPanel;
