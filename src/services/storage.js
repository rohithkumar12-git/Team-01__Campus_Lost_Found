import sampleItems from '../data/sampleItems';
import { sortItemsBySubmission } from '../utils/sorting';

const STORAGE_KEY = 'campus_lost_found_items';

function cloneSampleItems() {
  return sortItemsBySubmission(
    sampleItems.map((item) => ({ ...item })),
    'desc'
  );
}

function writeItems(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch (error) {
    console.error('Failed to save items to localStorage:', error);
    return false;
  }
}

/**
 * Retrieve all lost and found items from localStorage.
 * Initializes storage with sampleItems if empty or corrupted.
 */
export function getItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = cloneSampleItems();
      writeItems(seed);
      return seed;
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const seed = cloneSampleItems();
      writeItems(seed);
      return seed;
    }

    return sortItemsBySubmission(parsed, 'desc');
  } catch (error) {
    console.error('Failed to read items from localStorage:', error);
    const seed = cloneSampleItems();
    writeItems(seed);
    return seed;
  }
}

/**
 * Save a newly reported lost or found item.
 * Returns the created item on success, or null if persistence fails.
 */
export function saveItem(itemData) {
  const existing = getItems();
  const baseId = `item-${Date.now()}`;
  const id = existing.some((item) => item.id === baseId)
    ? `${baseId}-${Math.random().toString(36).slice(2, 6)}`
    : baseId;

  const newItem = {
    ...itemData,
    id,
    resolved: Boolean(itemData.resolved),
    createdAt: new Date().toISOString(),
  };

  const updated = sortItemsBySubmission([newItem, ...existing], 'desc');
  const saved = writeItems(updated);
  return saved ? newItem : null;
}

/**
 * Find a single item by its ID.
 */
export function getItemById(id) {
  const items = getItems();
  return items.find((item) => item.id === id) || null;
}

/**
 * Update an existing item by its ID.
 * Returns the updated item on success, or null if not found or write fails.
 */
export function updateItem(id, updates) {
  const items = getItems();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) {
    return null;
  }

  const updatedItem = { ...items[index], ...updates };
  const updatedItems = [...items];
  updatedItems[index] = updatedItem;

  return writeItems(updatedItems) ? updatedItem : null;
}

/**
 * Remove an item by its ID.
 * Returns true if the item was deleted and persisted, false otherwise.
 */
export function deleteItem(id) {
  const items = getItems();
  const updatedItems = items.filter((item) => item.id !== id);
  if (updatedItems.length === items.length) {
    return false;
  }
  return writeItems(updatedItems);
}

/**
 * Reset stored items back to the initial sample dataset.
 */
export function resetStorage() {
  const seed = cloneSampleItems();
  writeItems(seed);
  return seed;
}
