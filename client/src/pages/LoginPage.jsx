import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthShell } from './AuthShell.jsx'
import { InputField } from '../components/ui/FormField.jsx'
import { Button } from '../components/ui/Button.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getApiError } from '../lib/api.js'
import { demoCredentials } from '../constants/demoCredentials.js'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: demoCredentials[0].email, password: demoCredentials[0].password })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const user = await login(form)
      const defaultTarget = user.role === 'student' ? '/my-dashboard' : '/dashboard'
      const target = location.state?.from?.pathname || defaultTarget
      navigate(target, { replace: true })
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Sign in" subtitle="Access your student management dashboard.">
      <form className="space-y-4" onSubmit={handleSubmit}>
        <InputField
          label="Email"
          type="email"
          value={form.email}
          onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
          required
          disabled={busy}
        />
        <InputField
          label="Password"
          type="password"
          value={form.password}
          onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
          required
          disabled={busy}
        />

        {error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

        <Button type="submit" className="w-full" busy={busy}>
          Sign in
        </Button>
      </form>

      <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
        <p className="mb-1 font-semibold text-slate-700">Demo credentials</p>
        {demoCredentials.map((item) => (
          <p key={item.email}>
            {item.label}: {item.email} / {item.password}
          </p>
        ))}
      </div>

      <p className="mt-4 text-sm text-slate-600">
        Need a new user?{' '}
        <Link to="/register" className="font-medium text-indigo-700 hover:text-indigo-600">
          Register account
        </Link>
      </p>
    </AuthShell>
  )
}
