import { useEffect, useState } from 'react'
import { Check, CircleAlert, FileText, Sparkles, WandSparkles } from 'lucide-react'
import { useAppData } from '../context/AppDataContext.jsx'
import PageHeader from '../components/PageHeader.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { inputClass, labelClass, primaryButton } from '../components/FormFields.jsx'

const mockResult = { score: 78, matched: ['Product strategy', 'Figma', 'Prototyping', 'Design systems', 'User research'], missing: ['Accessibility', 'Design tokens', 'A/B testing'], suggestions: ['Add a measurable outcome to your latest design project.', 'Mention accessibility testing in your workflow.', 'Move your design systems experience closer to the top.'] }

export default function AiSuggestionsPage() {
  const { resumes, resumesLoading, resumesError } = useAppData()
  const [description, setDescription] = useState('')
  const [resumeId, setResumeId] = useState(resumes[0]?.id ?? '')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (resumesLoading) return
    const defaultResume = resumes.find((resume) => resume.isDefault)
    if (defaultResume) setResumeId(String(defaultResume.id))
  }, [resumesLoading, resumes])

  function analyze(event) {
    event.preventDefault()
    if (!description.trim() || !resumeId) return
    setLoading(true)
    setResult(null)
    window.setTimeout(() => { setResult(mockResult); setLoading(false) }, 700)
  }
  return <div><PageHeader eyebrow="AI resume studio" title="AI suggestions" description="Compare your resume with a role and find ways to make your experience stand out." />
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(300px,.72fr)]"><form onSubmit={analyze} className="rounded-xl border border-line bg-panel p-5 sm:p-6"><div className="mb-5 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-400/10 text-violet-300"><WandSparkles size={19} /></span><div><h2 className="text-sm font-semibold">Start a resume analysis</h2><p className="mt-1 text-xs text-slate-500">Use a job description to get tailored feedback.</p></div></div>{resumesLoading && <p role="status" className="mb-2 text-xs text-slate-500">Loading saved resumes...</p>}{resumesError && <p role="alert" className="mb-2 text-xs text-rose-300">{resumesError}</p>}<label className={labelClass}>Choose a resume<select disabled={resumesLoading} value={resumeId} onChange={(event) => setResumeId(event.target.value)} className={inputClass}><option value="">Select resume</option>{resumes.map((resume) => <option key={resume.id} value={resume.id}>{resume.name}{resume.isDefault ? ' (default)' : ''}</option>)}</select></label><label className={`${labelClass} mt-4`}>Job description<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={10} placeholder="Paste the job description here..." className={`${inputClass} resize-y`} /></label><div className="mt-3 flex items-center justify-between text-[11px] text-slate-500"><span>{description.length} characters</span><span>Mock analysis · No AI service connected</span></div><button disabled={loading || resumesLoading || !description.trim() || !resumeId} className={`${primaryButton} mt-5 w-full`}><Sparkles size={16} />{loading ? 'Analyzing resume...' : 'Analyze resume'}</button></form>
      <div className="space-y-5">{!result && !loading && <div className="rounded-xl border border-line bg-panel p-5"><h2 className="text-sm font-semibold">What you’ll get</h2><ul className="mt-4 space-y-3 text-xs text-slate-400">{['A role match score and keyword overview', 'Skills and terms already represented', 'Practical ways to strengthen your resume'].map((item) => <li key={item} className="flex gap-2"><Check size={15} className="shrink-0 text-emerald-400" />{item}</li>)}</ul></div>}{loading && <div className="grid min-h-64 place-items-center rounded-xl border border-line bg-panel"><div className="text-center"><span className="mx-auto grid h-12 w-12 animate-pulse place-items-center rounded-xl bg-violet-400/10 text-violet-300"><Sparkles size={22} /></span><p className="mt-3 text-sm text-slate-300">Comparing your resume...</p><p className="mt-1 text-xs text-slate-500">Preparing mock analysis</p></div></div>}{!resumes.length && !loading && <EmptyState title="Add a resume first" description="Upload a resume before starting an analysis." />}{result && <div className="space-y-4"><section className="rounded-xl border border-line bg-panel p-5"><div className="flex items-center justify-between"><div><h2 className="text-sm font-semibold">Resume match</h2><p className="mt-1 text-xs text-slate-500">Based on your selected role</p></div><div className="text-right"><strong className="text-3xl text-slate-100">{result.score}%</strong><p className="text-[10px] text-emerald-300">Good match</p></div></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-400" style={{ width: `${result.score}%` }} /></div></section><section className="rounded-xl border border-line bg-panel p-5"><h2 className="text-sm font-semibold">Matched keywords</h2><div className="mt-3 flex flex-wrap gap-2">{result.matched.map((word) => <span key={word} className="rounded-full bg-emerald-400/10 px-2.5 py-1 text-xs text-emerald-300">{word}</span>)}</div><h3 className="mb-3 mt-5 flex items-center gap-2 text-xs font-semibold text-slate-300"><CircleAlert size={14} className="text-amber-300" />Keywords to consider</h3><div className="flex flex-wrap gap-2">{result.missing.map((word) => <span key={word} className="rounded-full bg-amber-400/10 px-2.5 py-1 text-xs text-amber-300">{word}</span>)}</div></section><section className="rounded-xl border border-line bg-panel p-5"><h2 className="text-sm font-semibold">Suggestions to improve</h2><ul className="mt-3 space-y-3">{result.suggestions.map((suggestion, index) => <li key={suggestion} className="flex gap-3 text-xs leading-5 text-slate-400"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent/10 text-[10px] text-blue-300">{index + 1}</span>{suggestion}</li>)}</ul></section><p className="flex items-center gap-2 text-[11px] text-slate-500"><FileText size={13} />Suggestions are mock examples and should be reviewed before editing your resume.</p></div>}</div>
    </div>
  </div>
}
