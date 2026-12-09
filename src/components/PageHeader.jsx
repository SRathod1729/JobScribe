export default function PageHeader({ eyebrow, title, description, action }) {
  return <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div>{eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-[.16em] text-blue-300">{eyebrow}</p>}<h1 className="text-2xl font-semibold tracking-tight text-slate-100 sm:text-[28px]">{title}</h1><p className="mt-2 text-sm text-slate-400">{description}</p></div>{action}</div>
}
