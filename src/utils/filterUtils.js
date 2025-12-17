// Small helpers for matching reps and normalizing dateRange checks
export function normalizeRep(s) {
  if (!s && s !== '') return '';
  return s.toString().trim().toLowerCase();
}

export function matchRep(a, b) {
  // a: value from data (assignee or Rep), b: selected rep value
  const aa = normalizeRep(a);
  const bb = normalizeRep(b);
  if (!aa || !bb) return false;
  if (aa === bb) return true;
  const aLocal = aa.split('@')[0];
  const bLocal = bb.split('@')[0];
  return aa.includes(bLocal) || bb.includes(aLocal);
}

export function isDateRangeEmpty(dateRange) {
  return !dateRange || (!dateRange.start && !dateRange.end);
}
