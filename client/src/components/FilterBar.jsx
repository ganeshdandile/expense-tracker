import { CATEGORIES } from '../constants';

function FilterBar({ category, month, onCategoryChange, onMonthChange, onClear }) {
  const hasFilters = Boolean(category || month);

  return (
    <div className="filter-bar" role="search" aria-label="Filter expenses">
      <div className="filter-bar__field">
        <label htmlFor="filter-category" className="field__label">
          Category
        </label>
        <select
          id="filter-category"
          className="input"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-bar__field">
        <label htmlFor="filter-month" className="field__label">
          Month
        </label>
        <input
          id="filter-month"
          type="month"
          className="input"
          value={month}
          onChange={(e) => onMonthChange(e.target.value)}
        />
      </div>

      {hasFilters && (
        <button type="button" className="btn btn--ghost filter-bar__clear" onClick={onClear}>
          Clear filters
        </button>
      )}
    </div>
  );
}

export default FilterBar;
