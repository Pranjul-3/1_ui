/**
 * Looks a value up by a label or raw API value, forgivingly: case and spaces don't matter and "_" counts
 * as a space ("IN_APPEAL" = "In appeal" = "in appeal"). Map keys are written lower-case with spaces.
 */
export function lookupByLabel<T>(
  map: Readonly<Record<string, T>>,
  label: string,
  fallback: NoInfer<T>,
): T {
  return map[label.trim().toLowerCase().replace(/_/g, " ")] ?? fallback;
}
