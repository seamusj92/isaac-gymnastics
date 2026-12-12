import MovementIllustration from './MovementIllustration'
import { SKILL_POSE } from '../data/poses'

// A skill's movement picture (from the pose library), or its emoji when it has none yet.
export default function MovementThumb({ skill, color = '#4f46e5', animate = true, className = '' }) {
  const pose = SKILL_POSE[skill.id]
  if (pose) return <MovementIllustration id={pose} color={color} animate={animate} className={className} />
  return (
    <span className={`grid place-items-center text-3xl ${className}`} aria-hidden="true">
      {skill.emoji}
    </span>
  )
}
