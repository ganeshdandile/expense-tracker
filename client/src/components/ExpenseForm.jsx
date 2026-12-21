import { useState } from 'react';
import { CATEGORIES, getTodayInputValue, toDateInputValue } from '../constants';

function getInitialValues(expense) {
  if (expense) {
    return {
      title: expense.title || '',
      amount: expense.amount != null ? String(expense.amount) : '',
      category: expense.category || 'Other',
      date: toDateInputValue(expense.date),
      note: expense.note || '',
    };
  }
  return {
    title: '',
    amount: '',
    category: 'Food',
    date: getTodayInputValue(),
    note: '',
  };
}

function validate(values) {
  const errors = {};
  const trimmedTitle = values.title.trim();
  if (!trimmedTitle) {
    errors.title = 'Title is required.';
  } else if (trimmedTitle.length > 100) {
    errors.title = 'Title must be 100 characters or fewer.';
  }

  const amountNum = Number(values.amount);
  if (values.amount === '' || values.amount === null) {
    errors.amount = 'Amount is required.';
  } else if (!Number.isFinite(amountNum) || amountNum <= 0) {
    errors.amount = 'Amount must be greater than 0.';
  }

  if (values.note.trim().length > 300) {
    errors.note = 'Note must be 300 characters or fewer.';
  }

  return errors;
}

function ExpenseForm({ editingExpense, onSubmit, onCancelEdit, submitting }) {
  const [values, setValues] = useState(() => getInitialValues(editingExpense));
  const [errors, setErrors] = useState({});
  const isEditing = Boolean(editingExpense);

  const handleChange = (field) => (e) => {
    const nextValue = e.target.value;
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      title: values.title.trim(),
      amount: Number(values.amount),
      category: values.category,
      date: values.date || getTodayInputValue(),
      note: values.note.trim(),
    };

    const succeeded = await onSubmit(payload);
    if (succeeded && !isEditing) {
      setValues(getInitialValues(null));
      setErrors({});
    }
  };

  return (
    <section className="card form-card" aria-labelledby="expense-form-title">
      <div className="card__header">
        <h2 id="expense-form-title" className="card__title">
          {isEditing ? 'Edit Expense' : 'Add Expense'}
        </h2>
        {isEditing && (
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={onCancelEdit}
            disabled={submitting}
          >
            Cancel
          </button>
        )}
      </div>

      <form className="expense-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="expense-title" className="field__label">
            Title <span className="required">*</span>
          </label>
          <input
            id="expense-title"
            type="text"
            className={`input ${errors.title ? 'input--error' : ''}`}
            placeholder="e.g. Grocery run"
            maxLength={100}
            value={values.title}
            onChange={handleChange('title')}
            disabled={submitting}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'expense-title-error' : undefined}
          />
          {errors.title && (
            <p id="expense-title-error" className="field__error" role="alert">
              {errors.title}
            </p>
          )}
        </div>

        <div className="form-row">
          <div className="field">
            <label htmlFor="expense-amount" className="field__label">
              Amount <span className="required">*</span>
            </label>
            <input
              id="expense-amount"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              className={`input ${errors.amount ? 'input--error' : ''}`}
              placeholder="0.00"
              value={values.amount}
              onChange={handleChange('amount')}
              disabled={submitting}
              aria-invalid={Boolean(errors.amount)}
              aria-describedby={errors.amount ? 'expense-amount-error' : undefined}
            />
            {errors.amount && (
              <p id="expense-amount-error" className="field__error" role="alert">
                {errors.amount}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor="expense-category" className="field__label">
              Category
            </label>
            <select
              id="expense-category"
              className="input"
              value={values.category}
              onChange={handleChange('category')}
              disabled={submitting}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor="expense-date" className="field__label">
            Date
          </label>
          <input
            id="expense-date"
            type="date"
            className="input"
            value={values.date}
            onChange={handleChange('date')}
            disabled={submitting}
          />
        </div>

        <div className="field">
          <div className="field__label-row">
            <label htmlFor="expense-note" className="field__label">
              Note <span className="optional">(optional)</span>
            </label>
            <span className="char-count">{values.note.length}/300</span>
          </div>
          <textarea
            id="expense-note"
            className={`input textarea ${errors.note ? 'input--error' : ''}`}
            rows={2}
            maxLength={300}
            placeholder="Any extra details…"
            value={values.note}
            onChange={handleChange('note')}
            disabled={submitting}
            aria-invalid={Boolean(errors.note)}
            aria-describedby={errors.note ? 'expense-note-error' : undefined}
          />
          {errors.note && (
            <p id="expense-note-error" className="field__error" role="alert">
              {errors.note}
            </p>
          )}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn--primary btn--full" disabled={submitting}>
            {submitting
              ? isEditing
                ? 'Saving…'
                : 'Adding…'
              : isEditing
                ? 'Save Changes'
                : 'Add Expense'}
          </button>
          {isEditing && (
            <button
              type="button"
              className="btn btn--secondary btn--full"
              onClick={onCancelEdit}
              disabled={submitting}
            >
              Discard Edit
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

export default ExpenseForm;
