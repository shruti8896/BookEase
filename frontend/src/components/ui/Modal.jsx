import { useEffect, useId, useRef } from 'react'

// Accessible dialog built on the native <dialog> element (STYLE.md §5.7).
// The browser handles focus trapping; Esc and clicking the backdrop call onClose.
function Modal({ isOpen, onClose, title, children, footer }) {
  const dialogRef = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isOpen && !dialog.open) dialog.showModal()
    if (!isOpen && dialog.open) dialog.close()
  }, [isOpen])

  function handleCancel(event) {
    // Esc key: let React state decide when the dialog closes.
    event.preventDefault()
    onClose()
  }

  function handleClick(event) {
    // A click on the <dialog> itself (not its content) is a click on the backdrop.
    if (event.target === dialogRef.current) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onClick={handleClick}
      className="m-auto w-11/12 max-w-md rounded-2xl bg-white p-0 shadow-lg backdrop:bg-stone-900/50"
    >
      <div className="p-6">
        <h2 id={titleId} className="font-display text-xl font-semibold text-stone-900">
          {title}
        </h2>
        <div className="mt-3 text-sm leading-relaxed text-stone-600">{children}</div>
        {footer && <div className="mt-6 flex flex-wrap justify-end gap-3">{footer}</div>}
      </div>
    </dialog>
  )
}

export default Modal
