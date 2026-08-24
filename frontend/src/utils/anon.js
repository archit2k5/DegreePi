/**
 * Anonymous ID generator and storage manager
 * Ensures a consistent guest identifier across sessions for activity tracking
 */
export function getAnonId() {
  const STORAGE_KEY = 'edupi_anon_id';
  let anonId = localStorage.getItem(STORAGE_KEY);

  if (!anonId) {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      anonId = crypto.randomUUID();
    } else {
      anonId = 'anon-' + Date.now() + '-' + Math.random().toString(36).substring(2, 11);
    }
    localStorage.setItem(STORAGE_KEY, anonId);
  }

  return anonId;
}

export function clearAnonId() {
  localStorage.removeItem('edupi_anon_id');
}
