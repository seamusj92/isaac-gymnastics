import { Dumbbell, Link, Music, Shuffle, Star, Target, Wind, Zap } from 'lucide-react'

export default function BlockIcon({ name, ...props }) {
  switch (name) {
    case 'Zap':
      return <Zap {...props} />
    case 'Target':
      return <Target {...props} />
    case 'Wind':
      return <Wind {...props} />
    case 'Link':
      return <Link {...props} />
    case 'Music':
      return <Music {...props} />
    case 'Shuffle':
      return <Shuffle {...props} />
    case 'Star':
      return <Star {...props} />
    default:
      return <Dumbbell {...props} />
  }
}
