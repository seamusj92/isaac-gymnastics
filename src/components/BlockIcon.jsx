import { Dumbbell, Target, Wind, Zap } from 'lucide-react'

export default function BlockIcon({ name, ...props }) {
  switch (name) {
    case 'Zap':
      return <Zap {...props} />
    case 'Target':
      return <Target {...props} />
    case 'Wind':
      return <Wind {...props} />
    default:
      return <Dumbbell {...props} />
  }
}
