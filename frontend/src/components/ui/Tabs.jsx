// Simple accessible tab buttons. The page renders the matching panel itself:
// <div role="tabpanel" id={`${idPrefix}-panel-${tab.id}`} aria-labelledby={`${idPrefix}-tab-${tab.id}`}>
// Left/Right arrow keys move between tabs.
function Tabs({ idPrefix, label, tabs, activeTab, onChange }) {
  function handleKeyDown(event) {
    const currentIndex = tabs.findIndex((tab) => tab.id === activeTab)
    let nextIndex = currentIndex
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length
    if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length
    if (nextIndex === currentIndex) return

    event.preventDefault()
    const nextTab = tabs[nextIndex]
    onChange(nextTab.id)
    document.getElementById(`${idPrefix}-tab-${nextTab.id}`)?.focus()
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      className="inline-flex gap-1 rounded-lg border border-stone-200 bg-white p-1 shadow-sm"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab
        return (
          <button
            key={tab.id}
            id={`${idPrefix}-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={handleKeyDown}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
              isActive ? 'bg-brand-600 text-white' : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}

export default Tabs
