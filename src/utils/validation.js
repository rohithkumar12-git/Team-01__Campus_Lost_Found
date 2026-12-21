import { CATEGORIES } from '../data/sampleItems';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
const PHONE_CHARS_REGEX = /^\+?[\d\s()-]{7,20}$/;
const DESK_LETTERS_REGEX = /[A-Za-z]/g;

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
 * Verify entered contact information in real time or on submit.
 * Returns `{ isValid, kind, message }` where `kind` is 'email' | 'phone' | 'desk' | null.
 */
export function validateContact(value, type = 'lost') {
  const contact = (value || '').trim();

  if (!contact) {
    return {
      isValid: false,
      kind: null,
      message: 'Contact information is required.',
    };
  }

  if (contact.includes('@')) {
    if (isEmail(contact)) {
      return {
        isValid: true,
        kind: 'email',
        message: 'Verified email address.',
      };
    }
    return {
      isValid: false,
      kind: null,
      message: 'Enter a valid email address (e.g., name@campus.edu).',
    };
  }

  if (isPhoneNumber(contact)) {
    return {
      isValid: true,
      kind: 'phone',
      message: 'Verified phone number.',
    };
  }

  const digitsOnly = contact.replace(/\D/g, '');
  const looksLikePhoneAttempt = /^[\d\s()+.-]+$/.test(contact);

  if (looksLikePhoneAttempt && digitsOnly.length > 0) {
    return {
      isValid: false,
      kind: null,
      message: 'Enter a valid 7–15 digit phone number.',
    };
  }

  if (type === 'found') {
    const letters = contact.match(DESK_LETTERS_REGEX) || [];
    if (contact.length >= 5 && letters.length >= 3) {
      return {
        isValid: true,
        kind: 'desk',
        message: 'Campus drop-off / desk contact accepted.',
      };
    }
    return {
      isValid: false,
      kind: null,
      message:
        'Enter a valid email, phone number, or campus desk location (e.g., Security Desk Gate 2).',
    };
  }

  return {
    isValid: false,
    kind: null,
    message: 'Enter a valid email address (e.g., name@campus.edu) or phone number.',
  };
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

  const contactCheck = validateContact(formData.contact, type);
  if (!contactCheck.isValid) {
    errors.contact = contactCheck.message;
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
