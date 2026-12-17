import { useEffect, useState } from 'react'
import { DIMS, EMPLOYEES, askAI, getReviews, supabase } from './lib'

const now = new Date()
const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
const blank = { output_quality: 3, attendance: 3, teamwork: 3, comment: '' }

export default function Manager() {
  const [id, setId] = useState('emp1')
  const [month, setMonth] = useState(thisMonth)
  const [form, setForm] = useState(blank)
  const [history, setHistory] = useState(null)
  const [tip, setTip] = useState(null)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let live = true
    setHistory(null); setTip(null); setMsg(''); setForm(blank)
    getReviews(id).then((rows) => {
      if (!live) return
      setHistory(rows)
      const old = rows.find((r) => r.month === month)
      if (old) setForm({ ...blank, ...Object.fromEntries(Object.keys(blank).map((k) => [k, old[k]])) })
    }).catch((e) => live && setMsg(e.message))
    return () => { live = false }
  }, [id, month])

  const change = (k, v) => { setForm({ ...form, [k]: v }); setTip(null); setMsg('') }
  const exists = history?.some((r) => r.month === month)

  async function run(fn) {
    setBusy(true); setMsg('')
    try { await fn() } catch (e) { setMsg(e.message) }
    setBusy(false)
  }

  const check = () => run(async () => {
    const past = history.filter((r) => r.month < month).slice(0, 3).map(({ employee_id, id, ...r }) => r)
    setTip(await askAI('coach', { draft: form, history: past }))
  })

  const save = () => run(async () => {
    const { error } = await supabase.from('reviews').upsert({ ...form, employee_id: id, month }, { onConflict: 'employee_id,month' })
    if (error) throw error
    setHistory(await getReviews(id))
    setMsg('Review saved.')
  })

  const ready = history && month && form.comment.trim() && !busy

  return (
    <section className="card space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <select className="field" aria-label="Employee" value={id} disabled={busy} onChange={(e) => setId(e.target.value)}>
          {EMPLOYEES.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
        <input type="month" className="field" aria-label="Month" value={month} disabled={busy} onChange={(e) => setMonth(e.target.value)} />
      </div>
      {DIMS.map(([k, label]) => (
        <fieldset key={k} className="flex items-center justify-between gap-2">
          <legend className="float-left">{label}</legend>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} disabled={busy} aria-pressed={form[k] === n} onClick={() => change(k, n)}
                className={`h-9 w-9 rounded ${form[k] === n ? 'bg-ice font-bold text-ink' : 'bg-ink'}`}>{n}</button>
            ))}
          </div>
        </fieldset>
      ))}
      <textarea className="field h-28" aria-label="Comment" disabled={busy} placeholder="What went well, what to improve, with an example"
        value={form.comment} onChange={(e) => change('comment', e.target.value)} />
      {tip && (
        <div className="rounded-lg border border-ice/40 p-4 space-y-2">
          <h2 className="font-bold">AI review check: {tip.verdict}</h2>
          <ul className="list-disc pl-5">{tip.issues?.map((i) => <li key={i}>{i}</li>)}</ul>
          <p className="text-muted">{tip.rewrite}</p>
          {tip.rewrite && <button className="text-ice underline" onClick={() => change('comment', tip.rewrite)}>Use this wording</button>}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn-alt" disabled={!ready} onClick={check}>Check with AI</button>
        <button className="btn" disabled={!ready} onClick={save}>{exists ? 'Update review' : 'Submit review'}</button>
        <span role="status">{busy ? 'Working…' : msg}</span>
      </div>
    </section>
  )
}
