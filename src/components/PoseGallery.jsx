import { curriculum } from '../lib/curriculum'
import MovementIllustration from './MovementIllustration'
import { frameCount } from '../data/poses'

// Visual check of every movement illustration. Open the app with #poses on the URL.
export default function PoseGallery() {
  // #poses shows all; #poses=id1,id2 shows just those.
  const only = window.location.hash.split('=')[1]?.split(',')
  const drills = Object.entries(curriculum.drills).filter(([id]) => !only || only.includes(id))
  return (
    <div className="min-h-dvh bg-slate-100 p-4 md:p-8">
      <h1 className="mb-4 text-2xl font-black">Movement illustrations ({drills.length})</h1>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {drills.map(([id, d]) => (
          <figure key={id} className="rounded-2xl bg-white p-3 text-center shadow-sm">
            <div className="mx-auto aspect-square w-full overflow-hidden rounded-full bg-white ring-4 ring-slate-200">
              <MovementIllustration id={id} color="#6366f1" className="h-full w-full" />
            </div>
            {frameCount(id) > 1 && (
              <div className="mt-2 flex flex-wrap justify-center gap-1">
                {Array.from({ length: frameCount(id) }, (_, i) => (
                  <div key={i} className="h-24 w-24 overflow-hidden rounded-full bg-white ring-2 ring-slate-200">
                    <MovementIllustration id={id} frameIndex={i} color="#6366f1" className="h-full w-full" />
                  </div>
                ))}
              </div>
            )}
            <figcaption className="mt-2 text-sm font-bold leading-tight">{d.name}</figcaption>
            <div className="text-[11px] text-slate-400">{id}</div>
          </figure>
        ))}
      </div>
    </div>
  )
}
