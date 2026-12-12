// Little drawings for the Serpent Trail. Each one is drawn around (0,0), about 40 units across,
// and takes a colour, so every month's lizard can be a different colour.

// Lizard seen from above, nose pointing up.
export function LizardShape({ color = '#22c55e', eye = '#0f172a' }) {
  return (
    <g>
      <path d="M0 6 C6 12 4 18 -1 20 C-6 22 -8 18 -5 16" fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M-4 -6 L-11 -10 M4 -6 L11 -10 M-4 5 L-11 9 M4 5 L11 9" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="0" cy="0" rx="5.2" ry="10" fill={color} />
      <ellipse cx="0" cy="-12.5" rx="4.6" ry="5.2" fill={color} />
      <circle cx="-2" cy="-14" r="1.1" fill={eye} />
      <circle cx="2" cy="-14" r="1.1" fill={eye} />
    </g>
  )
}

// Same lizard as a standalone icon (for cards outside the trail).
export function LizardIcon({ color, size = 32, className = '' }) {
  return (
    <svg viewBox="-16 -20 32 42" width={size} height={size} className={className} aria-hidden="true">
      <LizardShape color={color} />
    </svg>
  )
}

// Fills anything with one dark colour, keeping its outline (for fogged months).
export function SilhouetteFilter({ id, color = '#0f172a' }) {
  const hex = color.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3))
  return (
    <filter id={id}>
      <feColorMatrix type="matrix" values={`0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  0 0 0 1 0`} />
    </filter>
  )
}
