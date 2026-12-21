import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Tag } from 'lucide-react';
import { formatSubmissionDateTime } from '../utils/sorting';

function ItemCard({ item }) {
  const submittedAt = formatSubmissionDateTime(item);

  return (
    <article
      className={`item-card ${item.resolved ? 'item-card-resolved' : ''} ${
        item.image ? 'item-card-with-photo' : ''
      }`}
    >
      {item.image && (
        <Link to={`/items/${item.id}`} className="item-card-media">
          <img
            src={item.image}
            alt={item.name}
            className="item-card-image"
            loading="lazy"
          />
        </Link>
      )}
      <div className="item-card-body">
        <div className="item-card-header">
          <h3 className="item-card-title">{item.name}</h3>
          <div className="badge-group">
            <span className={`status-badge status-${item.status}`}>
              {item.status.toUpperCase()}
            </span>
            {item.resolved && (
              <span className="status-badge status-resolved">RETURNED</span>
            )}
          </div>
        </div>

        <p className="item-card-meta">
          <Tag size={14} aria-hidden="true" />
          <span>{item.category}</span>
        </p>

        <p className="item-card-description">{item.description}</p>

        <div className="item-card-details">
          <span>
            <MapPin size={14} aria-hidden="true" />
            <span className="detail-text">{item.location}</span>
          </span>
          <span>
            <Calendar size={14} aria-hidden="true" />
            <span>{item.date}</span>
          </span>
          <span>
            <Clock size={14} aria-hidden="true" />
            <span>Submitted {submittedAt}</span>
          </span>
        </div>

        <div className="item-card-actions">
          <Link to={`/items/${item.id}`} className="btn-link">
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}

export default ItemCard;
