import { useState } from 'react'
import { USERS } from './lib'
import Manager from './Manager'
import Employee from './Employee'

export default function App() {
  const [user, setUser] = useState(null)
  const [error, setError] = useState('')

  function login(e) {
    e.preventDefault()
    const f = new FormData(e.target)
    const found = USERS.find((u) => u.id === f.get('id').trim().toLowerCase() && u.password === f.get('password'))
    setError(found ? '' : 'Wrong username or password.')
    setUser(found || null)
  }

  if (!user) return (
    <form onSubmit={login} className="card mx-auto mt-24 max-w-sm space-y-4">
      <h1 className="text-2xl font-bold">Crystal People</h1>
      <input name="id" className="field" placeholder="Username" aria-label="Username" required />
      <input name="password" type="password" className="field" placeholder="Password" aria-label="Password" required />
      {error && <p role="alert" className="text-amber-300">{error}</p>}
      <button className="btn w-full">Sign in</button>
      <p className="text-sm text-muted">Demo: manager / manager123, or emp1 to emp20 / emp123</p>
    </form>
  )

  return (
    <main className="mx-auto max-w-3xl p-4">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold">Crystal People <span className="font-normal text-muted">/ {user.name}</span></h1>
        <button className="text-ice underline" onClick={() => setUser(null)}>Sign out</button>
      </header>
      {user.role === 'manager' ? <Manager /> : <Employee user={user} />}
    </main>
  )
}
