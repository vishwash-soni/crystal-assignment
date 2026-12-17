import { useEffect, useState } from 'react'
import { DIMS, askAI, getReviews } from './lib'

export default function Employee({ user }) {
  const [rows, setRows] = useState(null)
  const [plan, setPlan] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => { getReviews(user.id).then(setRows).catch((e) => setError(e.message)) }, [user.id])

  async function makePlan() {
    setBusy(true); setError('')
    try { setPlan(await askAI('plan', rows.slice(0, 6).map(({ employee_id, id, ...r }) => r))) }
    catch (e) { setError(e.message) }
    setBusy(false)
  }

  if (error && !rows) return <p role="alert">{error}</p>
  if (!rows) return <p>Loading…</p>
  if (!rows.length) return <p className="card">No reviews yet. Your manager’s first review will appear here.</p>

  return (
    <>
      <section className="card mb-8 space-y-3">
        {plan ? (
          <>
            <p>{plan.summary}</p>
            <ul className="list-disc pl-5">{plan.actions?.map((a) => <li key={a}>{a}</li>)}</ul>
          </>
        ) : <button className="btn" disabled={busy} onClick={makePlan}>{busy ? 'Working…' : 'Plan my next month'}</button>}
        {error && <p role="alert">{error}</p>}
      </section>
      <ol className="border-l-2 border-ice/30 space-y-6">
        {rows.map((r) => (
          <li key={r.id} className="relative pl-6">
            <span className="absolute -left-[7px] top-2 h-3 w-3 rounded-full bg-ice" />
            <h2 className="mb-2 font-bold">{new Date(`${r.month}-02`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</h2>
            <div className="card space-y-3">
              <dl className="grid grid-cols-3 gap-2">
                {DIMS.map(([k, label]) => (
                  <div key={k}><dt className="text-sm text-muted">{label}</dt><dd className="text-2xl font-bold text-ice">{r[k]}<span className="text-sm text-muted">/5</span></dd></div>
                ))}
              </dl>
              <p className="whitespace-pre-wrap">{r.comment}</p>
            </div>
          </li>
        ))}
      </ol>
    </>
  )
}
