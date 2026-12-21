import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Mail,
  MapPin,
  Maximize2,
  RotateCcw,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { deleteItem, getItemById, updateItem } from '../services/storage';
import { formatSubmissionDateTime } from '../utils/sorting';
import { isEmail } from '../utils/validation';

function ItemDetails() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [item, setItem] = useState(() => getItemById(id));
  const [feedback, setFeedback] = useState(() =>
    location.state?.created
      ? { type: 'success', text: 'Your report has been saved successfully.' }
      : null
  );
  const [copied, setCopied] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [photoExpanded, setPhotoExpanded] = useState(false);

  useEffect(() => {
    setItem(getItemById(id));
    setConfirmingDelete(false);
    setCopied(false);
    setPhotoExpanded(false);
    if (!location.state?.created) {
      setFeedback(null);
    }
  }, [id, location.state]);

  useEffect(() => {
    if (!photoExpanded) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setPhotoExpanded(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [photoExpanded]);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  if (!item) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <AlertTriangle size={40} aria-hidden="true" />
          <h1>Item Not Found</h1>
          <p>
            We couldn&apos;t find a report with ID <code>{id}</code>. It may
            have been deleted or the link may be incorrect.
          </p>
          <div className="empty-state-actions">
            <Link to="/browse" className="btn-primary">
              Browse All Items
            </Link>
            <Link to="/" className="btn-secondary">
              Go to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleToggleResolved = () => {
    const nextResolved = !item.resolved;
    const updated = updateItem(item.id, {
      resolved: nextResolved,
      resolvedAt: nextResolved ? new Date().toISOString() : null,
    });

    if (!updated) {
      setFeedback({
        type: 'error',
        text: 'Could not update this item. Please try again.',
      });
      return;
    }

    setItem(updated);
    setFeedback({
      type: 'success',
      text: nextResolved
        ? 'Item marked as claimed / returned.'
        : 'Item reopened and marked as active again.',
    });
  };

  const handleCopyContact = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(item.contact);
      } else {
        const tempInput = document.createElement('textarea');
        tempInput.value = item.contact;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }
      setCopied(true);
    } catch (error) {
      console.error('Failed to copy contact info:', error);
      setFeedback({
        type: 'error',
        text: 'Unable to copy contact info automatically. Please select and copy it manually.',
      });
    }
  };

  const handleDelete = () => {
    const deleted = deleteItem(item.id);
    if (!deleted) {
      setFeedback({
        type: 'error',
        text: 'Could not delete this report. Please try again.',
      });
      setConfirmingDelete(false);
      return;
    }
    navigate('/browse');
  };

  const contactIsEmail = isEmail(item.contact);

  return (
    <div className="page-container">
      <Link to="/browse" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to Browse Items</span>
      </Link>

      {feedback && (
        <div
          className={`notice-banner notice-${feedback.type}`}
          role="status"
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 size={18} aria-hidden="true" />
          ) : (
            <AlertTriangle size={18} aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <article className="details-box">
        <div className="details-header">
          <h1>{item.name}</h1>
          <div className="badge-group">
            <span className={`status-badge status-${item.status}`}>
              {item.status === 'lost' ? 'LOST ITEM' : 'FOUND ITEM'}
            </span>
            {item.resolved && (
              <span className="status-badge status-resolved">
                CLAIMED / RETURNED
              </span>
            )}
          </div>
        </div>

        {item.image && (
          <div className="details-photo-wrapper">
            <button
              type="button"
              className="details-photo-trigger"
              onClick={() => setPhotoExpanded(true)}
              aria-label={`View full size photo of ${item.name}`}
            >
              <img
                src={item.image}
                alt={item.name}
                className="details-photo"
              />
              <span className="details-photo-badge">
                <Maximize2 size={14} aria-hidden="true" />
                <span>View full photo</span>
              </span>
            </button>
          </div>
        )}

        <p className="details-description">{item.description}</p>

        <div className="details-meta">
          <div className="details-meta-item">
            <Tag size={16} aria-hidden="true" />
            <div>
              <span className="meta-label">Category</span>
              <span className="meta-value">{item.category}</span>
            </div>
          </div>

          <div className="details-meta-item">
            <MapPin size={16} aria-hidden="true" />
            <div>
              <span className="meta-label">
                {item.status === 'lost'
                  ? 'Last Seen Location'
                  : 'Found Location'}
              </span>
              <span className="meta-value">{item.location}</span>
            </div>
          </div>

          <div className="details-meta-item">
            <Calendar size={16} aria-hidden="true" />
            <div>
              <span className="meta-label">
                {item.status === 'lost' ? 'Date Lost' : 'Date Found'}
              </span>
              <span className="meta-value">{item.date}</span>
            </div>
          </div>

          <div className="details-meta-item">
            <Clock size={16} aria-hidden="true" />
            <div>
              <span className="meta-label">Submitted At</span>
              <span className="meta-value">
                {formatSubmissionDateTime(item)}
              </span>
            </div>
          </div>

          <div className="details-meta-item">
            <Mail size={16} aria-hidden="true" />
            <div>
              <span className="meta-label">Contact Information</span>
              <span className="meta-value">
                {contactIsEmail ? (
                  <a href={`mailto:${item.contact}`}>{item.contact}</a>
                ) : (
                  item.contact
                )}
              </span>
            </div>
          </div>
        </div>

        <div className="details-actions">
          <div className="details-actions-primary">
            <button
              type="button"
              className="btn-primary btn-with-icon"
              onClick={handleToggleResolved}
            >
              {item.resolved ? (
                <>
                  <RotateCcw size={15} aria-hidden="true" />
                  <span>Reopen Report</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>Mark as Claimed / Returned</span>
                </>
              )}
            </button>

            <button
              type="button"
              className="btn-secondary btn-with-icon"
              onClick={handleCopyContact}
            >
              {copied ? (
                <>
                  <Check size={15} aria-hidden="true" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy size={15} aria-hidden="true" />
                  <span>Copy Contact</span>
                </>
              )}
            </button>

            {contactIsEmail && (
              <a
                href={`mailto:${item.contact}?subject=${encodeURIComponent(
                  `Campus Lost & Found: ${item.name}`
                )}`}
                className="btn-link btn-with-icon"
              >
                <Mail size={15} aria-hidden="true" />
                <span>Send Email</span>
              </a>
            )}
          </div>

          <div className="details-actions-danger">
            {confirmingDelete ? (
              <>
                <span className="confirm-text">Delete this report?</span>
                <button
                  type="button"
                  className="btn-danger"
                  onClick={handleDelete}
                >
                  Confirm Delete
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setConfirmingDelete(false)}
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn-secondary btn-danger-outline btn-with-icon"
                onClick={() => setConfirmingDelete(true)}
              >
                <Trash2 size={15} aria-hidden="true" />
                <span>Delete Report</span>
              </button>
            )}
          </div>
        </div>
      </article>

      {photoExpanded && item.image && (
        <div
          className="photo-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Photo of ${item.name}`}
          onClick={() => setPhotoExpanded(false)}
        >
          <div
            className="photo-lightbox-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="photo-lightbox-close"
              onClick={() => setPhotoExpanded(false)}
              aria-label="Close full photo view"
            >
              <X size={20} />
            </button>
            <img src={item.image} alt={item.name} className="photo-lightbox-img" />
          </div>
        </div>
      )}
    </div>
  );
}

export default ItemDetails;
