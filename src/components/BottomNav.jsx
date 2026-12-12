import { Gift, Home, Map, Timer, User } from 'lucide-react'

const TABS = [
  { id: 'home', label: 'Today', Icon: Home },
  { id: 'roadmap', label: 'Journey', Icon: Map },
  { id: 'practice', label: 'Practice', Icon: Timer },
  { id: 'rewards', label: 'Rewards', Icon: Gift },
  { id: 'me', label: 'Me', Icon: User },
]

// Phone: full-width tab bar above the home indicator. Tablet: floating pill.
export default function BottomNav({ tab, onChange }) {
  return (
    <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 bg-white/90 backdrop-blur-xl md:inset-x-auto md:bottom-6 md:left-1/2 short:md:bottom-2 md:-translate-x-1/2 md:rounded-full md:border md:px-2 md:pb-0 md:shadow-xl md:shadow-slate-900/10">
      <div className="mx-auto grid max-w-md grid-cols-5 md:flex md:max-w-none md:gap-1">
        {TABS.map(({ id, label, Icon }) => {
          const active = tab === id
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors md:my-2 md:min-h-0 short:md:my-1 md:flex-row md:gap-2 md:rounded-full md:px-4 md:py-2.5 md:text-sm short:md:py-1.5 ${
                active ? 'text-indigo-600 md:bg-indigo-50' : 'text-slate-400 hover:text-slate-600'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              <Icon size={24} strokeWidth={active ? 2.5 : 2} className="md:h-5 md:w-5" />
              {label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
