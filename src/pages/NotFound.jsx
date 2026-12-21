import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

function NotFound() {
  return (
    <div className="page-container">
      <div className="empty-state">
        <Compass size={42} aria-hidden="true" />
        <h1>404 — Page Not Found</h1>
        <p>The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
        <div className="empty-state-actions">
          <Link to="/" className="btn-primary">
            Go to Dashboard
          </Link>
          <Link to="/browse" className="btn-secondary">
            Browse Items
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
