import { useEffect, useState } from 'react';
import {
  createExpense,
  deleteExpenseById,
  getExpenses,
  getSummary,
  isCancelError,
  updateExpense,
} from '../api/expensesApi';
import { extractErrorMessage } from '../constants';

export function useExpenses() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [monthFilter, setMonthFilter] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const [loadingExpenses, setLoadingExpenses] = useState(true);
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const hasActiveFilters = Boolean(categoryFilter || monthFilter);

  useEffect(() => {
    if (!successMessage) return undefined;
    const timer = setTimeout(() => {
      setSuccessMessage('');
    }, 4000);
    return () => clearTimeout(timer);
  }, [successMessage]);

  useEffect(() => {
    const controller = new AbortController();

    getExpenses({ category: categoryFilter, month: monthFilter }, controller.signal)
      .then((data) => {
        setExpenses(data);
      })
      .catch((err) => {
        if (isCancelError(err)) return;
        setError(extractErrorMessage(err, 'Failed to load expenses.'));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingExpenses(false);
      });

    return () => controller.abort();
  }, [categoryFilter, monthFilter, refreshKey]);

  useEffect(() => {
    const controller = new AbortController();

    getSummary(controller.signal)
      .then((data) => {
        setSummary(data);
      })
      .catch((err) => {
        if (isCancelError(err)) return;
        setError(extractErrorMessage(err, 'Failed to load expense summary.'));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingSummary(false);
      });

    return () => controller.abort();
  }, [refreshKey]);

  const triggerRefresh = () => {
    setLoadingExpenses(true);
    setLoadingSummary(true);
    setRefreshKey((k) => k + 1);
  };

  const refreshAll = () => {
    setError('');
    triggerRefresh();
  };

  const setCategory = (value) => {
    setLoadingExpenses(true);
    setCategoryFilter(value);
  };

  const setMonth = (value) => {
    setLoadingExpenses(true);
    setMonthFilter(value);
  };

  const clearFilters = () => {
    setLoadingExpenses(true);
    setCategoryFilter('');
    setMonthFilter('');
  };

  const saveExpense = async (payload, editingId) => {
    setSubmitting(true);
    setError('');
    setSuccessMessage('');
    try {
      if (editingId) {
        await updateExpense(editingId, payload);
        setSuccessMessage('Expense updated successfully.');
      } else {
        await createExpense(payload);
        setSuccessMessage('Expense added successfully.');
      }
      triggerRefresh();
      return true;
    } catch (err) {
      setError(
        extractErrorMessage(
          err,
          editingId ? 'Failed to update expense.' : 'Failed to add expense.'
        )
      );
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const deleteExpense = async (id) => {
    setDeletingId(id);
    setError('');
    setSuccessMessage('');
    try {
      await deleteExpenseById(id);
      setSuccessMessage('Expense deleted successfully.');
      triggerRefresh();
      return true;
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete expense.'));
      return false;
    } finally {
      setDeletingId(null);
    }
  };

  return {
    expenses,
    summary,
    categoryFilter,
    monthFilter,
    hasActiveFilters,
    loadingExpenses,
    loadingSummary,
    submitting,
    deletingId,
    error,
    successMessage,
    setCategory,
    setMonth,
    clearFilters,
    clearError: () => setError(''),
    clearSuccess: () => setSuccessMessage(''),
    refreshAll,
    saveExpense,
    deleteExpense,
  };
}
