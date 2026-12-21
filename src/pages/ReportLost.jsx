import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import ImageUploader from '../components/ImageUploader';
import { CATEGORIES } from '../data/sampleItems';
import { saveItem } from '../services/storage';
import {
  getTodayISO,
  sanitizeItemFormData,
  validateContact,
  validateItemForm,
} from '../utils/validation';

const INITIAL_FORM = {
  name: '',
  category: CATEGORIES[0],
  description: '',
  location: '',
  date: '',
  contact: '',
};

function ReportLost() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [contactTouched, setContactTouched] = useState(false);
  const [imageData, setImageData] = useState({ dataUrl: '', name: '' });
  const [submitError, setSubmitError] = useState('');
  const today = getTodayISO();
  const contactCheck = validateContact(formData.contact, 'lost');
  const showContactFeedback =
    contactTouched || formData.contact.trim().length > 0;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === 'contact') {
      const check = validateContact(value, 'lost');
      setErrors((prev) => ({
        ...prev,
        contact: value.trim() ? (check.isValid ? '' : check.message) : '',
      }));
    } else if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitError) {
      setSubmitError('');
    }
  };

  const handleContactBlur = () => {
    setContactTouched(true);
    const check = validateContact(formData.contact, 'lost');
    setErrors((prev) => ({
      ...prev,
      contact: check.isValid ? '' : check.message,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setContactTouched(true);
    const validationErrors = validateItemForm(formData, 'lost');

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitError('Please fix the highlighted fields before submitting.');
      return;
    }

    const saved = saveItem({
      ...sanitizeItemFormData(formData),
      status: 'lost',
      ...(imageData.dataUrl
        ? { image: imageData.dataUrl, imageName: imageData.name }
        : {}),
    });

    if (!saved) {
      setSubmitError(
        'Could not save your report. Your browser storage may be full—try removing the photo or deleting old reports, then try again.'
      );
      return;
    }

    setFormData(INITIAL_FORM);
    setErrors({});
    setContactTouched(false);
    setImageData({ dataUrl: '', name: '' });
    setSubmitError('');
    navigate(`/items/${saved.id}`, { state: { created: true } });
  };

  return (
    <div className="page-container">
      <h1>Report a Lost Item</h1>
      <p className="page-subtitle">
        Fill out the details below if you misplaced an item on campus. Fields
        marked with <span className="required-mark">*</span> are required.
      </p>

      {submitError && (
        <div className="notice-banner notice-error" role="alert">
          <AlertCircle size={18} />
          <span>{submitError}</span>
        </div>
      )}

      <form className="basic-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="lost-name">
            Item Name <span className="required-mark">*</span>
          </label>
          <input
            id="lost-name"
            name="name"
            type="text"
            placeholder="e.g., Black Dell Laptop Charger"
            value={formData.name}
            onChange={handleChange}
            className={errors.name ? 'input-error' : ''}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'lost-name-error' : undefined}
          />
          {errors.name && (
            <span id="lost-name-error" className="field-error" role="alert">
              {errors.name}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="lost-category">
            Category <span className="required-mark">*</span>
          </label>
          <select
            id="lost-category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            className={errors.category ? 'input-error' : ''}
            aria-invalid={Boolean(errors.category)}
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && (
            <span className="field-error" role="alert">
              {errors.category}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="lost-description">
            Description <span className="required-mark">*</span>
          </label>
          <textarea
            id="lost-description"
            name="description"
            rows="4"
            placeholder="Color, brand, stickers, or identifying details..."
            value={formData.description}
            onChange={handleChange}
            className={errors.description ? 'input-error' : ''}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? 'lost-description-error' : undefined
            }
          />
          {errors.description && (
            <span
              id="lost-description-error"
              className="field-error"
              role="alert"
            >
              {errors.description}
            </span>
          )}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="lost-location">
              Last Seen Location <span className="required-mark">*</span>
            </label>
            <input
              id="lost-location"
              name="location"
              type="text"
              placeholder="e.g., Central Library 2nd Floor"
              value={formData.location}
              onChange={handleChange}
              className={errors.location ? 'input-error' : ''}
              aria-invalid={Boolean(errors.location)}
              aria-describedby={
                errors.location ? 'lost-location-error' : undefined
              }
            />
            {errors.location && (
              <span id="lost-location-error" className="field-error" role="alert">
                {errors.location}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="lost-date">
              Date Lost <span className="required-mark">*</span>
            </label>
            <input
              id="lost-date"
              name="date"
              type="date"
              max={today}
              value={formData.date}
              onChange={handleChange}
              className={errors.date ? 'input-error' : ''}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? 'lost-date-error' : undefined}
            />
            {errors.date && (
              <span id="lost-date-error" className="field-error" role="alert">
                {errors.date}
              </span>
            )}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="lost-contact">
            Contact Information <span className="required-mark">*</span>
          </label>
          <input
            id="lost-contact"
            name="contact"
            type="text"
            placeholder="Campus email or phone number"
            value={formData.contact}
            onChange={handleChange}
            onBlur={handleContactBlur}
            className={
              errors.contact
                ? 'input-error'
                : showContactFeedback && contactCheck.isValid
                  ? 'input-valid'
                  : ''
            }
            aria-invalid={Boolean(errors.contact)}
            aria-describedby={
              showContactFeedback ? 'lost-contact-feedback' : undefined
            }
          />
          {errors.contact ? (
            <span
              id="lost-contact-feedback"
              className="field-error field-feedback"
              role="alert"
            >
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.contact}</span>
            </span>
          ) : (
            showContactFeedback &&
            contactCheck.isValid && (
              <span
                id="lost-contact-feedback"
                className="field-valid field-feedback"
                aria-live="polite"
              >
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>{contactCheck.message}</span>
              </span>
            )
          )}
        </div>

        <ImageUploader
          id="lost-photo"
          label="Photo of Lost Item"
          value={imageData.dataUrl}
          fileName={imageData.name}
          onChange={(dataUrl, name) => setImageData({ dataUrl, name })}
        />

        <div className="form-actions">
          <button type="submit" className="btn-primary">
            Submit Lost Report
          </button>
          <Link to="/browse" className="btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

export default ReportLost;
