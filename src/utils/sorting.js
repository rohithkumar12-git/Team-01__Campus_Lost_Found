/**
 * Return a numeric timestamp representing when a report was submitted.
 * Prefers `createdAt`, then timestamp-based IDs (`item-<ms>`), then `date`.
 */
export function getSubmissionTimestamp(item) {
  if (!item) return 0;

  if (item.createdAt) {
    const parsed = Date.parse(item.createdAt);
    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }

  if (typeof item.id === 'string') {
    const match = item.id.match(/^item-(\d{10,})/);
    if (match) {
      return Number(match[1]);
    }
  }

  if (item.date) {
    const parsedDate = Date.parse(item.date);
    if (!Number.isNaN(parsedDate)) {
      return parsedDate;
    }
  }

  return 0;
}

/**
 * Sort items by submission date and time.
 * Defaults to newest first ('desc').
 */
export function sortItemsBySubmission(items, direction = 'desc') {
  const factor = direction === 'asc' ? 1 : -1;
  return [...items].sort((a, b) => {
    const diff = getSubmissionTimestamp(a) - getSubmissionTimestamp(b);
    if (diff !== 0) {
      return diff * factor;
    }

    const dateDiff = (a.date || '').localeCompare(b.date || '');
    if (dateDiff !== 0) {
      return dateDiff * factor;
    }

    return (a.id || '').localeCompare(b.id || '') * factor;
  });
}

/**
 * Format an item's submission date and time for display.
 */
export function formatSubmissionDateTime(item) {
  const timestamp = getSubmissionTimestamp(item);
  if (!timestamp) {
    return item?.date || 'Unknown';
  }

  const hasTime = Boolean(item?.createdAt) || /^item-\d{10,}/.test(item?.id || '');
  const dateObj = new Date(timestamp);

  if (hasTime) {
    return dateObj.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  return dateObj.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
