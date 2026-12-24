import Spinner from './Spinner.jsx'

// Centred spinner with a short message (STYLE.md §5.9).
function LoadingState({ message = 'Loading…' }) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-3 py-12 text-sm text-stone-500">
      <Spinner />
      <p>{message}</p>
    </div>
  )
}

export default LoadingState
