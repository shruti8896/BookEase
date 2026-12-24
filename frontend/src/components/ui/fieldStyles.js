// Shared classes and helpers for form fields (STYLE.md §5.2).

export function getFieldClasses(hasError) {
  const base =
    'block w-full rounded-lg border bg-white px-3 py-2.5 text-stone-900 shadow-sm ' +
    'placeholder:text-stone-400 focus:outline-none focus:ring-2 disabled:bg-stone-100'

  const state = hasError
    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/30'
    : 'border-stone-300 focus:border-brand-500 focus:ring-brand-500/30'

  return `${base} ${state}`
}

// Links a field to its hint and error text so screen readers announce them.
export function getDescribedBy(id, { hint, error }) {
  const ids = []
  if (hint) ids.push(`${id}-hint`)
  if (error) ids.push(`${id}-error`)
  return ids.length > 0 ? ids.join(' ') : undefined
}
