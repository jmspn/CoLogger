import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Input from '../atoms/Input.jsx'
import Button from '../atoms/Button.jsx'
import StatusMessage from '../molecules/StatusMessage.jsx'
import DemoNotice from '../DemoNotice.jsx'
import { useAuth } from '../../auth/AuthContext.jsx'
import { hasErrors, validateLogin, validateRegistration } from '../../lib/validation.js'

const REGISTER_FIELD_ORDER = ['name', 'email', 'password', 'confirmPassword']

export default function AuthPage() {
  const { login, register, sessionExpired } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [isSignUp, setIsSignUp] = useState(location.pathname === '/register')

  // Keep the URL in sync with the active panel
  useEffect(() => {
    const desired = isSignUp ? '/register' : '/login'
    if (location.pathname !== desired) {
      navigate(desired, { replace: true, state: location.state })
    }
  }, [isSignUp]) // eslint-disable-line react-hooks/exhaustive-deps

  // Login state
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [loginErrors, setLoginErrors] = useState({})
  const [loginFormError, setLoginFormError] = useState('')
  const [loginSubmitting, setLoginSubmitting] = useState(false)

  // Register state
  const [regForm, setRegForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [regErrors, setRegErrors] = useState({})
  const [regFormError, setRegFormError] = useState('')
  const [regSubmitting, setRegSubmitting] = useState(false)

  const destination = location.state?.from?.pathname || '/dashboard'

  const updateLogin = (field) => (e) => setLoginForm((c) => ({ ...c, [field]: e.target.value }))
  const updateReg = (field) => (e) => setRegForm((c) => ({ ...c, [field]: e.target.value }))

  function focusFirstError(found) {
    const first = REGISTER_FIELD_ORDER.find((f) => found[f])
    if (first) document.getElementById(`register-${first}`)?.focus()
  }

  async function handleLoginSubmit(e) {
    e.preventDefault()
    setLoginFormError('')
    const found = validateLogin(loginForm)
    setLoginErrors(found)
    if (hasErrors(found)) return

    setLoginSubmitting(true)
    try {
      await login({ email: loginForm.email.trim(), password: loginForm.password })
      navigate(destination, { replace: true })
    } catch (error) {
      setLoginErrors(error.fields || {})
      setLoginFormError(error.message)
      setLoginSubmitting(false)
    }
  }

  async function handleRegisterSubmit(e) {
    e.preventDefault()
    setRegFormError('')
    const found = validateRegistration(regForm)
    setRegErrors(found)
    if (hasErrors(found)) {
      focusFirstError(found)
      return
    }

    setRegSubmitting(true)
    try {
      await register({ name: regForm.name.trim(), email: regForm.email.trim(), password: regForm.password })
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setRegErrors(error.fields || {})
      setRegFormError(error.message)
      focusFirstError(error.fields || {})
      setRegSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <div className={`auth-container ${isSignUp ? 'right-panel-active' : ''}`}>

        {/* Sign Up form */}
        <div className="auth-form-container auth-sign-up-container">
          <form onSubmit={handleRegisterSubmit} noValidate>
            <h1>Create Account</h1>
            <p className="muted">Start logging your collections.</p>

            {regFormError && <StatusMessage variant="error">{regFormError}</StatusMessage>}

            <Input id="register-name" label="Name" autoComplete="name"
              value={regForm.name} onChange={updateReg('name')}
              error={regErrors.name} maxLength={80} required />
            <Input id="register-email" label="Email" type="email" autoComplete="email"
              value={regForm.email} onChange={updateReg('email')}
              error={regErrors.email} required />
            <Input id="register-password" label="Password" type="password" autoComplete="new-password"
              value={regForm.password} onChange={updateReg('password')}
              error={regErrors.password} hint="At least 8 characters." required />
            <Input id="register-confirmPassword" label="Confirm Password" type="password" autoComplete="new-password"
              value={regForm.confirmPassword} onChange={updateReg('confirmPassword')}
              error={regErrors.confirmPassword} required />

            <Button type="submit" className="button-block" disabled={regSubmitting}>
              {regSubmitting ? 'Creating account…' : 'Sign Up'}
            </Button>
          </form>
        </div>

        {/* Sign In form */}
        <div className="auth-form-container auth-sign-in-container">
          <form onSubmit={handleLoginSubmit} noValidate>
            <h1>Sign In</h1>
            <p className="muted">Welcome back to CoLogger.</p>

            {sessionExpired && !loginFormError && (
              <StatusMessage variant="notice">Your session ended. Please log in again.</StatusMessage>
            )}
            {loginFormError && <StatusMessage variant="error">{loginFormError}</StatusMessage>}

            <Input id="login-email" label="Email" type="email" autoComplete="email"
              value={loginForm.email} onChange={updateLogin('email')}
              error={loginErrors.email} required />
            <Input id="login-password" label="Password" type="password" autoComplete="current-password"
              value={loginForm.password} onChange={updateLogin('password')}
              error={loginErrors.password} required />

            <Button type="submit" className="button-block" disabled={loginSubmitting}>
              {loginSubmitting ? 'Signing in…' : 'Sign In'}
            </Button>

            <p className="field-hint demo-credentials">
              Demo: <strong>demo@cologger.test</strong> / <strong>cologger-demo</strong>
            </p>
          </form>
        </div>

        {/* Sliding overlay */}
        <div className="auth-overlay-container">
          <div className="auth-overlay">
            <div className="auth-overlay-panel auth-overlay-left">
              <h1>Welcome Back!</h1>
              <p>Already have an account? Sign in to keep tracking your collections.</p>
              <button type="button" className="auth-ghost-button" onClick={() => setIsSignUp(false)}>
                Sign In
              </button>
            </div>
            <div className="auth-overlay-panel auth-overlay-right">
              <h1>Hello, Collector!</h1>
              <p>New here? Create an account to start logging your collections.</p>
              <button type="button" className="auth-ghost-button" onClick={() => setIsSignUp(true)}>
                Sign Up
              </button>
            </div>
          </div>
        </div>

      </div>

      <DemoNotice />
    </main>
  )
}