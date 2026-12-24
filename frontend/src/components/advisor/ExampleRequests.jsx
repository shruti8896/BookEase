import { MessageSquareText } from 'lucide-react'

const EXAMPLE_REQUESTS = [
  {
    label: 'Wedding reception',
    message:
      'I have a wedding reception on Saturday. My hair feels frizzy and I want to look fresh and glowing.',
    budget: 2500,
  },
  {
    label: 'Relaxing break',
    message: 'I have been very stressed at work and want something relaxing for my back and shoulders.',
    budget: 2000,
  },
  {
    label: 'Office party',
    message: 'Office party on Friday — I would like neat nails and party makeup.',
    budget: 3000,
  },
]

// Buttons that fill the form with a sample request.
function ExampleRequests({ onSelect }) {
  return (
    <div>
      <p className="text-sm font-medium text-stone-700">Need inspiration? Try an example:</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {EXAMPLE_REQUESTS.map((example) => (
          <li key={example.label}>
            <button
              type="button"
              onClick={() => onSelect(example)}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-700 transition-colors hover:border-brand-500 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
            >
              <MessageSquareText className="size-4" aria-hidden="true" />
              {example.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default ExampleRequests
