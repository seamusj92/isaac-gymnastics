import confetti from 'canvas-confetti'

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function celebrateMastery() {
  if (reduceMotion()) return
  confetti({ particleCount: 120, spread: 80, origin: { y: 0.7 } })
}

export function celebrateBelt(color = '#facc15') {
  if (reduceMotion()) return
  const end = Date.now() + 1800
  const colors = [color, '#ffffff', '#4f46e5']
  ;(function frame() {
    confetti({ particleCount: 5, angle: 60, spread: 60, origin: { x: 0 }, colors })
    confetti({ particleCount: 5, angle: 120, spread: 60, origin: { x: 1 }, colors })
    if (Date.now() < end) requestAnimationFrame(frame)
  })()
}
