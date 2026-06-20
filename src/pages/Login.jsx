import React, { useEffect, useRef, useState } from 'react'
// import axios from 'axios'
import api from "../api"

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const [googleReady, setGoogleReady] = useState(false)
  const googleButtonRef = useRef(null)

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

  function handleGoogleResponse(response) {
    if (!response?.credential) {
      setMsg('Google sign-in did not return a credential')
      return
    }

    setLoading(true)
    api.post('/api/auth/google', { credential: response.credential })
      .then(res => {
        setMsg('✓ Logged in with Google successfully!')
        localStorage.setItem('token', res.data.token)
        localStorage.setItem('user', JSON.stringify(res.data.user))
        const redirectUrl = res.data.user.role === 'admin' ? '/admin' : '/'
        setTimeout(() => window.location.href = redirectUrl, 1200)
      })
      .catch(err => {
        setMsg(err.response?.data?.message || 'Google sign-in failed')
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    const initGoogle = () => {
      if (!window.google?.accounts?.id || !googleClientId || !googleButtonRef.current) {
        return
      }

      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: handleGoogleResponse
      })

      window.google.accounts.id.renderButton(googleButtonRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        width: 360,
        text: 'signin_with'
      })

      setGoogleReady(true)
    }

    if (!googleClientId) {
      return undefined
    }

    if (window.google?.accounts?.id) {
      initGoogle()
      return undefined
    }

    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = initGoogle
    document.body.appendChild(script)

    return () => {
      script.onload = null
    }
  }, [googleClientId])

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      // const res = await axios.post('http://localhost:5000/api/auth/login', { email, password })
      const res = await api.post('/api/auth/login', { email, password })
      setMsg('✓ Logged in successfully!')
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      // redirect to admin dashboard if user is admin, otherwise go to home
      const redirectUrl = res.data.user.role === 'admin' ? '/admin' : '/'
      setTimeout(() => window.location.href = redirectUrl, 1500)
    } catch (err) {
      setMsg(err.response?.data?.message || 'Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto' }}>
      <form onSubmit={submit}>
        <h2>Sign In</h2>
        <div className="google-button-wrapper" ref={googleButtonRef} />
        {!googleClientId && (
          <div className="error-message" style={{ marginTop: '12px' }}>Missing VITE_GOOGLE_CLIENT_ID in the client env</div>
        )}
        {googleClientId && !googleReady && (
          <div style={{ marginTop: '12px', fontSize: '13px', color: 'var(--text-secondary)' }}>Loading Google sign-in...</div>
        )}
        <div className="auth-divider">or sign in with email</div>
        <div className="form-group">
          <label>Email Address</label>
          <input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
        </div>
        <button disabled={loading} style={{ width: '100%' }}>{loading ? 'Signing in...' : 'Sign In'}</button>
        <div style={{ marginTop: '12px' }}>
          {msg && (msg.includes('✓') ?
            <div className="success-message">{msg}</div> :
            <div className="error-message">{msg}</div>
          )}
        </div>
        <div style={{ marginTop: '16px', textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)' }}>
          Don't have an account? <a href="/register" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: '600' }}>Create one</a>
        </div>
      </form>
    </div>
  )
}
