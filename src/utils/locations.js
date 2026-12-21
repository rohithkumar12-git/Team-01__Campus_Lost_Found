export const CAMPUS_LOCATION_FILTERS = [
  { label: 'Library', keywords: ['library', 'reading room'] },
  {
    label: 'Canteen',
    keywords: ['canteen', 'cafeteria', 'coffee', 'food court', 'mess'],
  },
  { label: 'Labs', keywords: ['lab', 'laboratory'] },
  { label: 'Auditorium', keywords: ['auditorium', 'seminar hall'] },
  {
    label: 'Classrooms & Blocks',
    keywords: [
      'room',
      'block',
      'lecture hall',
      'exam',
      'examination',
      'classroom',
    ],
  },
  {
    label: 'Sports Complex',
    keywords: ['sports', 'court', 'gym', 'ground', 'field'],
  },
  {
    label: 'Gates & Hostels',
    keywords: ['gate', 'bus stop', 'hostel', 'parking'],
  },
];

export const LOCATION_FILTER_OPTIONS = [
  ...CAMPUS_LOCATION_FILTERS.map((group) => group.label),
  'Other',
];

function findMatchingGroups(itemLocation) {
  const normalized = (itemLocation || '').toLowerCase();
  return CAMPUS_LOCATION_FILTERS.filter((group) =>
    group.keywords.some((keyword) => normalized.includes(keyword))
  );
}

/**
 * Check whether an item's free-text campus location matches the selected filter.
 */
export function matchesCampusLocation(itemLocation, selectedLocation) {
  if (!selectedLocation || selectedLocation === 'All') {
    return true;
  }

  if (selectedLocation === 'Other') {
    return findMatchingGroups(itemLocation).length === 0;
  }

  const group = CAMPUS_LOCATION_FILTERS.find(
    (entry) => entry.label === selectedLocation
  );
  if (!group) {
    return (itemLocation || '')
      .toLowerCase()
      .includes(selectedLocation.toLowerCase());
  }

  const normalized = (itemLocation || '').toLowerCase();
  return group.keywords.some((keyword) => normalized.includes(keyword));
}
