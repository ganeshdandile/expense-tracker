import { useState } from 'react';
import { CATEGORY_COLORS, formatCurrency, formatDate } from '../constants';

function ExpenseItem({ expense, isEditing, isDeleting, onEdit, onDelete }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const color = CATEGORY_COLORS[expense.category] || CATEGORY_COLORS.Other;

  const handleConfirmDelete = async () => {
    await onDelete(expense._id);
    setConfirmingDelete(false);
  };

  return (
    <li className={`expense-item ${isEditing ? 'expense-item--editing' : ''}`}>
      <div className="expense-item__main">
        <div className="expense-item__top">
          <span
            className="category-badge"
            style={{ color, backgroundColor: `${color}18` }}
          >
            {expense.category}
          </span>
          <span className="expense-item__date">{formatDate(expense.date)}</span>
        </div>
        <h3 className="expense-item__title">{expense.title}</h3>
        {expense.note && <p className="expense-item__note">{expense.note}</p>}
      </div>

      <div className="expense-item__side">
        <span className="expense-item__amount">{formatCurrency(expense.amount)}</span>
        <div className="expense-item__actions">
          {confirmingDelete ? (
            <>
              <button
                type="button"
                className="btn btn--danger btn--sm"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting…' : 'Confirm'}
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => setConfirmingDelete(false)}
                disabled={isDeleting}
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => onEdit(expense)}
                disabled={isDeleting}
              >
                Edit
              </button>
              <button
                type="button"
                className="btn btn--ghost-danger btn--sm"
                onClick={() => setConfirmingDelete(true)}
                disabled={isDeleting}
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>
    </li>
  );
}

export default ExpenseItem;
