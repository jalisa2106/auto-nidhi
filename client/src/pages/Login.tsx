import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  DEMO_ROLE_ORDER,
  DEMO_USERS,
  loginAsDemoRole,
  mockLoginWithCredentials,
  persistDemoSession,
  type DemoRole,
} from '../mock/demoAuth'
import AuthLayout from '../components/auth/AuthLayout'
import AuthCard from '../components/auth/AuthCard'
import BrandSection from '../components/auth/BrandSection'

// ── SVG icons ────────────────────────────────────────────────────────────────

const EyeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8"/>
  </svg>
)

const EyeOffIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M17.94 17.94A11 11 0 0 1 12 19C5 19 1 12 1 12a18.1 18.1 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
    <line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
  </svg>
)

const ErrorIcon = () => (
  <svg className="auth-alert-icon" width="16" height="16" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.8"/>
    <line x1="12" y1="8" x2="12" y2="12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
    <circle cx="12" cy="16" r="1" fill="currentColor"/>
  </svg>
)

const LoginIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
    <polyline points="10 17 15 12 10 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    <line x1="15" y1="12" x2="3" y2="12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
  </svg>
)

// ── Component ─────────────────────────────────────────────────────────────────

const Login: React.FC = () => {
  const navigate = useNavigate()
  const [loading, setLoading]       = useState(false)
  const [showPass, setShowPass]     = useState(false)
  const [errorMsg, setErrorMsg]     = useState<string | null>(null)
  const [showResetLink, setShowResetLink] = useState(false)

  // Controlled form values
  const [email, setEmail]         = useState('')
  const [password, setPassword]   = useState('')
  const [remember, setRemember]   = useState(false)

  // Inline field errors
  const [emailErr, setEmailErr]   = useState('')
  const [passErr, setPassErr]     = useState('')

  const validateEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setShowResetLink(false)

    // Client-side validation
    let valid = true
    if (!email) { setEmailErr('Email is required'); valid = false }
    else if (!validateEmail(email)) { setEmailErr('Please enter a valid email'); valid = false }
    else setEmailErr('')

    if (!password) { setPassErr('Password is required'); valid = false }
    else setPassErr('')

    if (!valid) return

    try {
      setLoading(true)
      await new Promise((r) => setTimeout(r, 250))

      const data = mockLoginWithCredentials(email, password)
      persistDemoSession(data.user, remember)

      // Redirect by role
      const role = data.user.role
      if      (role === 'customer')   navigate('/portal')
      else if (role === 'accountant') navigate('/accountant/dashboard')
      else if (role === 'data_entry') navigate('/staff/dashboard')
      else                            navigate('/dashboard')

    } finally {
      setLoading(false)
    }
  }

  const handleQuickLogin = async (role: DemoRole) => {
    setErrorMsg(null)
    setShowResetLink(false)
    setEmailErr('')
    setPassErr('')
    setLoading(true)
    await new Promise((r) => setTimeout(r, 180))
    const user = loginAsDemoRole(role, true)
    setLoading(false)
    navigate(user.dashboardPath)
  }

  return (
    <AuthLayout brandContent={<BrandSection />}>
      <AuthCard>
        <h2 className="auth-title">Welcome Back</h2>
        <p className="auth-subtitle">Login to continue to Auto-Nidhi</p>

        {/* Subtle interactive demo notice */}
        <div
          style={{
            marginBottom: 16,
            padding: '10px 12px',
            borderRadius: 10,
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            color: '#1e40af',
            fontSize: '0.78rem',
            lineHeight: 1.45,
          }}
        >
          <strong>Interactive Portfolio Demo:</strong> Running entirely in your browser with synthetic mock data persisted in <code>localStorage</code>. No backend required.
        </div>

        {/* One-click quick login by role */}
        <div style={{ marginBottom: 18 }}>
          <div
            style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: '#64748b',
              marginBottom: 8,
            }}
          >
            Quick Demo Login (One Click)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {DEMO_ROLE_ORDER.map((roleKey) => {
              const user = DEMO_USERS[roleKey]
              return (
                <button
                  key={roleKey}
                  type="button"
                  disabled={loading}
                  onClick={() => handleQuickLogin(roleKey)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: 2,
                    padding: '9px 11px',
                    borderRadius: 10,
                    border: `1px solid ${user.accent}35`,
                    background: `${user.accent}0d`,
                    color: '#0f172a',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    textAlign: 'left',
                    transition: 'transform 0.12s ease, box-shadow 0.12s ease',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', fontWeight: 700 }}>
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        background: user.accent,
                        display: 'inline-block',
                      }}
                    />
                    {user.designation}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: '#475569' }}>
                    {user.first_name} {user.last_name}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            marginBottom: 14,
            color: '#94a3b8',
            fontSize: '0.72rem',
            fontWeight: 600,
          }}
        >
          <span style={{ flex: 1, height: 1, background: '#e2e8f0' }} />
          OR USE ANY EMAIL &amp; PASSWORD
          <span style={{ flex: 1, height: 1, background: '#e2e8f0' }} />
        </div>

        {/* Inline error alert */}
        {errorMsg && (
          <div className="auth-alert auth-alert--error" role="alert">
            <ErrorIcon />
            <span>
              {errorMsg}
              {showResetLink && (
                <>
                  {' '}
                  <Link to="/forgot-password" style={{ fontWeight: 700, color: 'inherit', textDecoration: 'underline' }}>
                    Click here to reset your password.
                  </Link>
                </>
              )}
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Email */}
          <div className="auth-form-group">
            <label className="auth-label" htmlFor="login-email">
              Email <span className="auth-required">*</span>
            </label>
            <input
              id="login-email"
              type="email"
              className={`auth-input${emailErr ? ' auth-input--error' : ''}`}
              placeholder="you@example.com"
              value={email}
              onChange={e => { setEmail(e.target.value); setEmailErr('') }}
              disabled={loading}
              autoComplete="email"
            />
            {emailErr && <p className="auth-field-error">⚠ {emailErr}</p>}
          </div>

          {/* Password */}
          <div className="auth-form-group">
            <label className="auth-label" htmlFor="login-password">
              Password <span className="auth-required">*</span>
            </label>
            <div className="auth-input-wrap">
              <input
                id="login-password"
                type={showPass ? 'text' : 'password'}
                className={`auth-input auth-input--password${passErr ? ' auth-input--error' : ''}`}
                placeholder="Enter your password"
                value={password}
                onChange={e => { setPassword(e.target.value); setPassErr('') }}
                disabled={loading}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="auth-eye-btn"
                onClick={() => setShowPass(p => !p)}
                tabIndex={-1}
                aria-label={showPass ? 'Hide password' : 'Show password'}
              >
                {showPass ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
            {passErr && <p className="auth-field-error">⚠ {passErr}</p>}
          </div>

          {/* Remember me + Forgot password */}
          <div className="auth-remember-row">
            <label className="auth-checkbox-wrap" style={{ margin: 0 }}>
              <input
                type="checkbox"
                className="auth-checkbox"
                checked={remember}
                onChange={e => setRemember(e.target.checked)}
                id="remember-me"
              />
              <span className="auth-checkbox-label" style={{ margin: 0 }}>Remember me</span>
            </label>
            <Link to="/forgot-password" className="auth-forgot-link">
              Forgot password?
            </Link>
          </div>

          {/* Submit */}
          <button type="submit" className="auth-btn" disabled={loading} id="login-submit-btn">
            {loading ? (
              <>
                <span className="auth-spinner" />
                Signing in…
              </>
            ) : (
              <>
                <LoginIcon />
                Login
              </>
            )}
          </button>
        </form>

        <div className="auth-footer">
          Don't have an account?{' '}
          <Link to="/signup">Create account</Link>
        </div>
      </AuthCard>
    </AuthLayout>
  )
}

export default Login