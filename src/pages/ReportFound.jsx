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

function ReportFound() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [contactTouched, setContactTouched] = useState(false);
  const [imageData, setImageData] = useState({ dataUrl: '', name: '' });
  const [submitError, setSubmitError] = useState('');
  const today = getTodayISO();
  const contactCheck = validateContact(formData.contact, 'found');
  const showContactFeedback =
    contactTouched || formData.contact.trim().length > 0;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === 'contact') {
      const check = validateContact(value, 'found');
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
    const check = validateContact(formData.contact, 'found');
    setErrors((prev) => ({
      ...prev,
      contact: check.isValid ? '' : check.message,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setContactTouched(true);
    const validationErrors = validateItemForm(formData, 'found');

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitError('Please fix the highlighted fields before submitting.');
      return;
    }

    const saved = saveItem({
      ...sanitizeItemFormData(formData),
      status: 'found',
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
      <h1>Report a Found Item</h1>
      <p className="page-subtitle">
        Help return a misplaced item by posting where you found it. Fields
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
          <label htmlFor="found-name">
            Item Name <span className="required-mark">*</span>
          </label>
          <input
            id="found-name"
            name="name"
            type="text"
            placeholder="e.g., Blue Student ID Lanyard"
            value={formData.name}
            onChange={handleChange}
            className={errors.name ? 'input-error' : ''}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'found-name-error' : undefined}
          />
          {errors.name && (
            <span id="found-name-error" className="field-error" role="alert">
              {errors.name}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="found-category">
            Category <span className="required-mark">*</span>
          </label>
          <select
            id="found-category"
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
          <label htmlFor="found-description">
            Description <span className="required-mark">*</span>
          </label>
          <textarea
            id="found-description"
            name="description"
            rows="4"
            placeholder="Describe visible characteristics of the item you found..."
            value={formData.description}
            onChange={handleChange}
            className={errors.description ? 'input-error' : ''}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? 'found-description-error' : undefined
            }
          />
          {errors.description && (
            <span
              id="found-description-error"
              className="field-error"
              role="alert"
            >
              {errors.description}
            </span>
          )}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="found-location">
              Found Location <span className="required-mark">*</span>
            </label>
            <input
              id="found-location"
              name="location"
              type="text"
              placeholder="e.g., Engineering Block B Cafeteria"
              value={formData.location}
              onChange={handleChange}
              className={errors.location ? 'input-error' : ''}
              aria-invalid={Boolean(errors.location)}
              aria-describedby={
                errors.location ? 'found-location-error' : undefined
              }
            />
            {errors.location && (
              <span
                id="found-location-error"
                className="field-error"
                role="alert"
              >
                {errors.location}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="found-date">
              Date Found <span className="required-mark">*</span>
            </label>
            <input
              id="found-date"
              name="date"
              type="date"
              max={today}
              value={formData.date}
              onChange={handleChange}
              className={errors.date ? 'input-error' : ''}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? 'found-date-error' : undefined}
            />
            {errors.date && (
              <span id="found-date-error" className="field-error" role="alert">
                {errors.date}
              </span>
            )}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="found-contact">
            Contact Information <span className="required-mark">*</span>
          </label>
          <input
            id="found-contact"
            name="contact"
            type="text"
            placeholder="Email, phone, or campus desk location"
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
              showContactFeedback ? 'found-contact-feedback' : undefined
            }
          />
          {errors.contact ? (
            <span
              id="found-contact-feedback"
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
                id="found-contact-feedback"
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
          id="found-photo"
          label="Photo of Found Item"
          value={imageData.dataUrl}
          fileName={imageData.name}
          onChange={(dataUrl, name) => setImageData({ dataUrl, name })}
        />

        <div className="form-actions">
          <button type="submit" className="btn-primary">
            Submit Found Report
          </button>
          <Link to="/browse" className="btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

export default ReportFound;
