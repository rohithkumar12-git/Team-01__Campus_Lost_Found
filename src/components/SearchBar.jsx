import { Search, X } from 'lucide-react';

function SearchBar({ value, onChange, onSubmit }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(value);
    }
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit} role="search">
      <div className="search-input-wrapper">
        <Search size={16} aria-hidden="true" className="search-icon" />
        <input
          type="text"
          aria-label="Search items by name, description, or location"
          placeholder="Search by name, description, or location..."
          value={value}
          onChange={(e) => onChange && onChange(e.target.value)}
        />
        {value && (
          <button
            type="button"
            className="search-clear-btn"
            aria-label="Clear search query"
            onClick={() => onChange && onChange('')}
          >
            <X size={15} />
          </button>
        )}
      </div>
      <button type="submit" className="btn-secondary">
        Search
      </button>
    </form>
  );
}

export default SearchBar;
