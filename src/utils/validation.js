import { CATEGORIES } from '../data/sampleItems';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_CHARS_REGEX = /^\+?[\d\s()-]{7,20}$/;

export function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isEmail(value) {
  return EMAIL_REGEX.test(value.trim());
}

export function isPhoneNumber(value) {
  const trimmed = value.trim();
  if (!PHONE_CHARS_REGEX.test(trimmed)) {
    return false;
  }
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

/**
 * Validate a lost or found item report form.
 * Returns an object mapping field names to error messages (empty when valid).
 */
export function validateItemForm(formData, type = 'lost') {
  const errors = {};
  const name = formData.name.trim();
  const description = formData.description.trim();
  const location = formData.location.trim();
  const date = formData.date.trim();
  const contact = formData.contact.trim();

  if (!name) {
    errors.name = 'Item name is required.';
  } else if (name.length < 3) {
    errors.name = 'Item name must be at least 3 characters.';
  }

  if (!formData.category || !CATEGORIES.includes(formData.category)) {
    errors.category = 'Please select a valid category.';
  }

  if (!description) {
    errors.description = 'Description is required.';
  } else if (description.length < 10) {
    errors.description = 'Please provide at least 10 characters of detail.';
  }

  if (!location) {
    errors.location =
      type === 'lost'
        ? 'Last seen location is required.'
        : 'Found location is required.';
  } else if (location.length < 3) {
    errors.location = 'Please enter a clearer campus location.';
  }

  if (!date) {
    errors.date = type === 'lost' ? 'Date lost is required.' : 'Date found is required.';
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    errors.date = 'Please enter a valid date (YYYY-MM-DD).';
  } else if (date > getTodayISO()) {
    errors.date = 'Date cannot be in the future.';
  }

  if (!contact) {
    errors.contact = 'Contact information is required.';
  } else if (type === 'lost') {
    if (!isEmail(contact) && !isPhoneNumber(contact)) {
      errors.contact = 'Enter a valid email address or phone number.';
    }
  } else {
    const looksLikeEmailAttempt = contact.includes('@');
    if (looksLikeEmailAttempt && !isEmail(contact)) {
      errors.contact = 'Please enter a valid email address.';
    } else if (!looksLikeEmailAttempt && !isPhoneNumber(contact) && contact.length < 5) {
      errors.contact = 'Enter a valid email, phone number, or campus desk location.';
    }
  }

  return errors;
}

export function sanitizeItemFormData(formData) {
  return {
    name: formData.name.trim(),
    category: formData.category,
    description: formData.description.trim(),
    location: formData.location.trim(),
    date: formData.date.trim(),
    contact: formData.contact.trim(),
  };
}
