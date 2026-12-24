// Friendly message for "nothing here yet" situations (STYLE.md §5.9).
function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
      {Icon && <Icon className="mx-auto size-10 text-stone-400" aria-hidden="true" />}
      <h3 className="mt-4 text-lg font-semibold text-stone-900">{title}</h3>
      {description && (
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-stone-500">{description}</p>
      )}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  )
}

export default EmptyState
