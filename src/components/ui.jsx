export function SectionTitle({ children, sub, action }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3 px-1">
      <div>
        <h2 className="text-xl font-black tracking-tight text-slate-900">{children}</h2>
        {sub && <p className="mt-0.5 text-sm text-slate-500">{sub}</p>}
      </div>
      {action}
    </div>
  )
}

export function Card({ className = '', children }) {
  return <section className={`rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 ${className}`}>{children}</section>
}
