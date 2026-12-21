import { formatCurrency } from '../constants';
import ExpenseItem from './ExpenseItem';

function ExpenseList({
  expenses,
  loading,
  hasActiveFilters,
  editingId,
  deletingId,
  onEdit,
  onDelete,
  onClearFilters,
}) {
  const filteredTotal = expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);

  return (
    <div className="expense-list-wrapper">
      <div className="list-meta">
        <span className="list-meta__count">
          {loading
            ? 'Loading expenses…'
            : `${expenses.length} ${expenses.length === 1 ? 'result' : 'results'}${hasActiveFilters ? ' matching filters' : ''}`}
        </span>
        {!loading && expenses.length > 0 && (
          <span className="list-meta__total">
            Shown total: <strong>{formatCurrency(filteredTotal)}</strong>
          </span>
        )}
      </div>

      {loading && expenses.length === 0 ? (
        <div className="skeleton-stack" aria-live="polite" aria-busy="true">
          <div className="skeleton skeleton--row" />
          <div className="skeleton skeleton--row" />
          <div className="skeleton skeleton--row" />
        </div>
      ) : !loading && expenses.length === 0 ? (
        <div className="empty-state" role="status">
          <div className="empty-state__icon" aria-hidden="true">
            {hasActiveFilters ? '⌕' : '○'}
          </div>
          <p className="empty-state__title">
            {hasActiveFilters ? 'No expenses match your filters' : 'No expenses yet'}
          </p>
          <p className="muted-text">
            {hasActiveFilters
              ? 'Try picking a different category or month, or clear your filters to see all expenses.'
              : 'Use the form to record your first expense and start tracking your spending.'}
          </p>
          {hasActiveFilters && (
            <button type="button" className="btn btn--secondary btn--sm" onClick={onClearFilters}>
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <ul className={`expense-list ${loading ? 'expense-list--loading' : ''}`}>
          {expenses.map((expense) => (
            <ExpenseItem
              key={expense._id}
              expense={expense}
              isEditing={editingId === expense._id}
              isDeleting={deletingId === expense._id}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

export default ExpenseList;
