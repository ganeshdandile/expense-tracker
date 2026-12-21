import { useState } from 'react';
import { useExpenses } from './hooks/useExpenses';
import AppHeader from './components/AppHeader';
import ErrorBanner from './components/ErrorBanner';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import FilterBar from './components/FilterBar';
import SuccessBanner from './components/SuccessBanner';
import SummaryPanel from './components/SummaryPanel';
import './App.css';

function App() {
  const [editingExpense, setEditingExpense] = useState(null);
  const {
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
    clearError,
    clearSuccess,
    refreshAll,
    saveExpense,
    deleteExpense,
  } = useExpenses();

  const handleSubmitExpense = async (payload) => {
    const succeeded = await saveExpense(payload, editingExpense?._id);
    if (succeeded && editingExpense) {
      setEditingExpense(null);
    }
    return succeeded;
  };

  const handleDeleteExpense = async (id) => {
    const succeeded = await deleteExpense(id);
    if (succeeded && editingExpense?._id === id) {
      setEditingExpense(null);
    }
  };

  const handleEditExpense = (expense) => {
    setEditingExpense(expense);
    if (window.innerWidth < 900) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="app-shell">
      <AppHeader
        loading={loadingExpenses || loadingSummary}
        onRefresh={refreshAll}
      />

      <main className="app-main">
        <ErrorBanner
          message={error}
          onRetry={refreshAll}
          onDismiss={clearError}
        />

        <SuccessBanner
          message={successMessage}
          onDismiss={clearSuccess}
        />

        <SummaryPanel
          summary={summary}
          loading={loadingSummary}
          hasActiveFilters={hasActiveFilters}
        />

        <div className="workspace-grid">
          <aside className="workspace-grid__form">
            <ExpenseForm
              key={editingExpense?._id ?? 'new'}
              editingExpense={editingExpense}
              onSubmit={handleSubmitExpense}
              onCancelEdit={() => setEditingExpense(null)}
              submitting={submitting}
            />
          </aside>

          <section className="card list-card" aria-labelledby="expenses-heading">
            <div className="card__header list-card__header">
              <h2 id="expenses-heading" className="card__title">
                Expenses
              </h2>
            </div>

            <FilterBar
              category={categoryFilter}
              month={monthFilter}
              onCategoryChange={setCategory}
              onMonthChange={setMonth}
              onClear={clearFilters}
            />

            <ExpenseList
              expenses={expenses}
              loading={loadingExpenses}
              hasActiveFilters={hasActiveFilters}
              editingId={editingExpense?._id ?? null}
              deletingId={deletingId}
              onEdit={handleEditExpense}
              onDelete={handleDeleteExpense}
              onClearFilters={clearFilters}
            />
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
