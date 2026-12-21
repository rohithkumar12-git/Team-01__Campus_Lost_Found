import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Inbox,
  PackageCheck,
  RefreshCw,
} from 'lucide-react';
import ItemCard from '../components/ItemCard';
import { getItems } from '../services/storage';

function Dashboard() {
  const [items, setItems] = useState(() => getItems());
  const [refreshedMessage, setRefreshedMessage] = useState('');

  useEffect(() => {
    const syncItems = () => setItems(getItems());
    window.addEventListener('storage', syncItems);
    return () => window.removeEventListener('storage', syncItems);
  }, []);

  useEffect(() => {
    if (!refreshedMessage) return undefined;
    const timer = setTimeout(() => setRefreshedMessage(''), 2500);
    return () => clearTimeout(timer);
  }, [refreshedMessage]);

  const stats = useMemo(() => {
    let lost = 0;
    let found = 0;
    let resolved = 0;

    for (const item of items) {
      if (item.resolved) {
        resolved += 1;
      } else if (item.status === 'lost') {
        lost += 1;
      } else if (item.status === 'found') {
        found += 1;
      }
    }

    return {
      total: items.length,
      lost,
      found,
      resolved,
    };
  }, [items]);

  const recentItems = items.slice(0, 4);

  const handleRefresh = () => {
    setItems(getItems());
    setRefreshedMessage('Dashboard updated from local storage.');
  };

  return (
    <div className="page-container">
      <section className="hero-box">
        <h1>Campus Lost &amp; Found</h1>
        <p>
          A central place for students to report lost belongings, post found
          items, and check recent campus reports.
        </p>
        <div className="hero-actions">
          <Link to="/report-lost" className="btn-primary">
            Report Lost Item
          </Link>
          <Link to="/report-found" className="btn-secondary">
            Report Found Item
          </Link>
          <Link to="/browse" className="btn-link">
            Browse All Items
          </Link>
        </div>
      </section>

      <section className="section-block">
        <h2>Campus Summary</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon stat-icon-total" aria-hidden="true">
              <ClipboardList size={20} />
            </div>
            <div>
              <p className="stat-number">{stats.total}</p>
              <p className="stat-label">Total Reports</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon stat-icon-lost" aria-hidden="true">
              <AlertCircle size={20} />
            </div>
            <div>
              <p className="stat-number">{stats.lost}</p>
              <p className="stat-label">Active Lost</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon stat-icon-found" aria-hidden="true">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <p className="stat-number">{stats.found}</p>
              <p className="stat-label">Active Found</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon stat-icon-resolved" aria-hidden="true">
              <PackageCheck size={20} />
            </div>
            <div>
              <p className="stat-number">{stats.resolved}</p>
              <p className="stat-label">Returned</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="section-header">
          <div>
            <h2>Recently Reported Items</h2>
            <p className="section-subtitle">
              Newest lost &amp; found reports first, ordered by submission date
              and time.
            </p>
            {refreshedMessage && (
              <p className="inline-feedback" role="status">
                {refreshedMessage}
              </p>
            )}
          </div>
          <button
            type="button"
            className="btn-secondary btn-with-icon"
            onClick={handleRefresh}
          >
            <RefreshCw size={15} aria-hidden="true" />
            <span>Refresh List</span>
          </button>
        </div>

        {recentItems.length === 0 ? (
          <div className="empty-state">
            <Inbox size={36} aria-hidden="true" />
            <h3>No items reported yet</h3>
            <p>
              Be the first to report a lost or found belonging on campus.
            </p>
            <div className="empty-state-actions">
              <Link to="/report-lost" className="btn-primary">
                Report Lost Item
              </Link>
              <Link to="/report-found" className="btn-secondary">
                Report Found Item
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="items-grid">
              {recentItems.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
            {items.length > 4 && (
              <div className="section-footer">
                <Link to="/browse" className="btn-link">
                  View all {items.length} items &rarr;
                </Link>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
