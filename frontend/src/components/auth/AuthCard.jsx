// Centered card used by the Login and Register pages.
function AuthCard({ icon: Icon, title, description, children, footer }) {
  return (
    <div className="bg-linear-to-b from-brand-50 to-stone-50 px-4 py-12 sm:py-16">
      <div className="mx-auto w-full max-w-md">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="text-center">
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-50">
              <Icon className="size-6 text-brand-600" aria-hidden="true" />
            </span>
            <h1 className="mt-4 font-display text-3xl font-semibold text-stone-900">{title}</h1>
            {description && <p className="mt-2 text-sm text-stone-500">{description}</p>}
          </div>
          <div className="mt-8">{children}</div>
        </div>
        {footer && <p className="mt-6 text-center text-sm text-stone-600">{footer}</p>}
      </div>
    </div>
  )
}

export default AuthCard
