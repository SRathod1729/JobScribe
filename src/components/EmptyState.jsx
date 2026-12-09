import { FileSearch } from 'lucide-react'

export default function EmptyState({ title = 'Nothing here yet', description = 'Add an item to see it here.' }) {
  return <div className="grid min-h-48 place-items-center rounded-xl border border-dashed border-line px-6 py-10 text-center"><div><span className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-xl bg-white/5 text-slate-400"><FileSearch size={20} /></span><h3 className="text-sm font-medium text-slate-200">{title}</h3><p className="mt-1 text-xs text-slate-500">{description}</p></div></div>
}
