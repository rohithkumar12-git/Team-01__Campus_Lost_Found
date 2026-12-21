import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import ItemCard from '../components/ItemCard';
import SearchBar from '../components/SearchBar';
import { CATEGORIES } from '../data/sampleItems';
import { getItems } from '../services/storage';
import { sortItemsBySubmission } from '../utils/sorting';

function BrowseItems() {
  const [items, setItems] = useState(() => getItems());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');

  useEffect(() => {
    const syncItems = () => setItems(getItems());
    window.addEventListener('storage', syncItems);
    return () => window.removeEventListener('storage', syncItems);
  }, []);

  const displayedItems = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filtered = items.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;

      let matchesStatus = true;
      if (selectedStatus === 'lost') {
        matchesStatus = item.status === 'lost' && !item.resolved;
      } else if (selectedStatus === 'found') {
        matchesStatus = item.status === 'found' && !item.resolved;
      } else if (selectedStatus === 'resolved') {
        matchesStatus = Boolean(item.resolved);
      }

      const matchesQuery =
        !normalizedQuery ||
        item.name.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery) ||
        item.location.toLowerCase().includes(normalizedQuery) ||
        item.category.toLowerCase().includes(normalizedQuery);

      return matchesCategory && matchesStatus && matchesQuery;
    });

    if (sortOrder === 'submission-oldest') {
      return sortItemsBySubmission(filtered, 'asc');
    }

    if (sortOrder === 'oldest') {
      return [...filtered].sort((a, b) => a.date.localeCompare(b.date));
    }

    if (sortOrder === 'date-newest') {
      return [...filtered].sort((a, b) => b.date.localeCompare(a.date));
    }

    return sortItemsBySubmission(filtered, 'desc');
  }, [items, searchQuery, selectedCategory, selectedStatus, sortOrder]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedStatus !== 'All' ||
    sortOrder !== 'newest';

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedStatus('All');
    setSortOrder('newest');
  };

  return (
    <div className="page-container">
      <h1>Browse Lost &amp; Found Items</h1>
      <p className="page-subtitle">
        Search through reported belongings across campus and filter by category
        or status.
      </p>

      <div className="filters-bar">
        <SearchBar value={searchQuery} onChange={setSearchQuery} />

        <div className="filters-row">
          <div className="filter-control">
            <label htmlFor="category-select">Category:</label>
            <select
              id="category-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-control">
            <label htmlFor="status-select">Status:</label>
            <select
              id="status-select"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="lost">Lost</option>
              <option value="found">Found</option>
              <option value="resolved">Claimed / Returned</option>
            </select>
          </div>

          <div className="filter-control">
            <label htmlFor="sort-select">Sort:</label>
            <select
              id="sort-select"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            >
              <option value="newest">Newest Submitted</option>
              <option value="submission-oldest">Oldest Submitted</option>
              <option value="date-newest">Newest Item Date</option>
              <option value="oldest">Oldest Item Date</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="btn-secondary"
              onClick={handleClearFilters}
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <p className="results-count" aria-live="polite">
        Showing <strong>{displayedItems.length}</strong> of{' '}
        <strong>{items.length}</strong>{' '}
        {items.length === 1 ? 'item' : 'items'}
        {searchQuery.trim() && (
          <>
            {' '}
            matching &ldquo;{searchQuery.trim()}&rdquo;
          </>
        )}
      </p>

      {displayedItems.length === 0 ? (
        <div className="empty-state">
          <SearchX size={36} aria-hidden="true" />
          <h2>No matching items found</h2>
          <p>
            {items.length === 0
              ? 'There are currently no lost or found reports saved.'
              : 'Try adjusting your search keywords or clearing the active filters.'}
          </p>
          <div className="empty-state-actions">
            {hasActiveFilters && (
              <button
                type="button"
                className="btn-primary"
                onClick={handleClearFilters}
              >
                Reset Filters
              </button>
            )}
            <Link to="/report-lost" className="btn-secondary">
              Report Lost Item
            </Link>
            <Link to="/report-found" className="btn-secondary">
              Report Found Item
            </Link>
          </div>
        </div>
      ) : (
        <div className="items-grid">
          {displayedItems.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

export default BrowseItems;
