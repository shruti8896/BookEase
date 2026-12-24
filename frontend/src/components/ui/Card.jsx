// White content panel (STYLE.md §5.3).
function Card({ as: Tag = 'div', className = '', children, ...rest }) {
  return (
    <Tag
      className={`rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6 ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  )
}

export default Card
