import { formatTimeIST } from '../../utils/format.js'

// Grid of available time slots (STYLE.md §5.5). The chosen slot is marked with aria-pressed.
function SlotPicker({ slots, selectedStartAt, onSelect }) {
  return (
    <div role="group" aria-label="Available times (IST)" className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
      {slots.map((slot) => {
        const isSelected = slot.startAt === selectedStartAt
        return (
          <button
            key={slot.startAt}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(slot.startAt)}
            className={`whitespace-nowrap rounded-full border px-2 py-2 text-sm font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 ${
              isSelected
                ? 'border-brand-600 bg-brand-600 text-white'
                : 'border-stone-300 bg-white text-stone-700 hover:border-brand-500 hover:text-brand-700'
            }`}
          >
            {formatTimeIST(slot.startAt)}
          </button>
        )
      })}
    </div>
  )
}

export default SlotPicker
