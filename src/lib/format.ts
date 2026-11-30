/** "2026-03-14" -> "14 Mar 2026". Returns '' for empty/invalid input. */
export function formatEventDate(iso: string | null | undefined): string {
  if (!iso) return '';
  // Parse as a plain calendar date so time zones can't shift the day.
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return '';
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
