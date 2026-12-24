// Eyebrow + heading + optional intro text, used at the top of page sections.
function SectionHeading({ id, eyebrow, title, description, align = 'center', as = 'h2' }) {
  const HeadingTag = as
  const alignClasses = align === 'center' ? 'mx-auto text-center' : 'text-left'
  const titleSize = as === 'h1' ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'

  return (
    <div className={`max-w-2xl ${alignClasses}`}>
      {eyebrow && (
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">{eyebrow}</p>
      )}
      <HeadingTag
        id={id}
        className={`mt-2 font-display font-semibold text-stone-900 ${titleSize}`}
      >
        {title}
      </HeadingTag>
      {description && <p className="mt-4 text-base leading-relaxed text-stone-600">{description}</p>}
    </div>
  )
}

export default SectionHeading
