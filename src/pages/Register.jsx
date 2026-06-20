import React, { useState } from 'react'
// import axios from 'axios'
import api from "../api"

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', bloodType: '', location: '' })
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)

  const change = e => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      // const res = await axios.post('http://localhost:5000/api/auth/register', form)
      const res = await api.post('/api/auth/register', form)
      setMsg('✓ Account created! Redirecting...')
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      setTimeout(() => window.location.href = '/', 1500)
    } catch (err) {
      setMsg(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto' }}>
      <form onSubmit={submit}>
        <h2>Create Account</h2>
        <div className="form-group">
          <label>Full Name</label>
          <input name="name" placeholder="John Doe" value={form.name} onChange={change} required />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input name="email" type="email" placeholder="your@email.com" value={form.email} onChange={change} required />
        </div>
        <div className="form-group">
          <label>Phone Number</label>
          <input name="phone" type="tel" placeholder="0300-1234567" value={form.phone} onChange={change} />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input name="password" type="password" placeholder="Create a password" value={form.password} onChange={change} required />
        </div>
        <div className="form-group">
          <label>Blood Type</label>
          <select name="bloodType" value={form.bloodType} onChange={change}>
            <option value="">Select blood type</option>
            <option value="O+">O+</option>
            <option value="O-">O-</option>
            <option value="A+">A+</option>
            <option value="A-">A-</option>
            <option value="B+">B+</option>
            <option value="B-">B-</option>
            <option value="AB+">AB+</option>
            <option value="AB-">AB-</option>
          </select>
        </div>
        <div className="form-group">
          <label>Location / City</label>
          <input name="location" placeholder="Your city" value={form.location} onChange={change} />
        </div>
        <button disabled={loading} style={{ width: '100%' }}>{loading ? 'Creating account...' : 'Create Account'}</button>
        <div style={{ marginTop: '12px' }}>
          {msg && (msg.includes('✓') ?
            <div className="success-message">{msg}</div> :
            <div className="error-message">{msg}</div>
          )}
        </div>
        <div style={{ marginTop: '16px', textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)' }}>
          Already have an account? <a href="/login" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: '600' }}>Sign in</a>
        </div>
      </form>
    </div>
  )
}
