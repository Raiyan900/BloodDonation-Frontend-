import React, { useEffect, useState } from 'react'
// import axios from 'axios'
import api from "../api"

export default function RegisterDonor() {
  const [form, setForm] = useState({ phone: '', bloodType: '', location: '' })
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const [existingDonor, setExistingDonor] = useState(null)
  const [requests, setRequests] = useState([])
  const [requestsLoading, setRequestsLoading] = useState(true)
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    if (user) {
      checkDonorStatus()
      loadRequests()
    }
  }, [])

  const checkDonorStatus = async () => {
    try {
      const token = localStorage.getItem('token')
      // const res = await axios.get('http://localhost:5000/api/donors/me/profile', { 
      const res = await api.get('/api/donors/me/profile', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.data) {
        setExistingDonor(res.data)
        setForm({ phone: res.data.phone || '', bloodType: res.data.bloodType || '', location: res.data.location || '' })
      }
    } catch (err) {
      // No existing donor profile
    }
  }

  const loadRequests = async () => {
    try {
      // const res = await axios.get('http://localhost:5000/api/requests?page=1&limit=100')
      const res = await api.get('/api/requests?page=1&limit=100')
      const openRequests = res.data.data?.filter(r => r.status === 'open') || []
      setRequests(openRequests)
    } catch (err) {
      console.error('Failed to load requests')
    } finally {
      setRequestsLoading(false)
    }
  }

  const change = (field, value) => setForm({ ...form, [field]: value })

  const submit = async e => {
    e.preventDefault()
    if (!form.phone.trim()) { setMsg('Phone number is required'); return }
    if (!form.bloodType) { setMsg('Please select a blood type'); return }
    if (!form.location.trim()) { setMsg('Location is required'); return }

    setLoading(true)
    try {
      const token = localStorage.getItem('token')

      if (existingDonor) {
        // Update existing donor

        // await axios.patch(`http://localhost:5000/api/donors/${existingDonor._id}`, form, {
        await api.patch(`/api/donors/${existingDonor._id}`, form, {
          headers: { Authorization: token ? `Bearer ${token}` : '' }
        })
        setMsg('✓ Donor registration updated for 30 days!')
      } else {
        // Create new donor
        // await axios.post('http://localhost:5000/api/donors', {
        await api.post('/api/donors', {
          ...form,
          name: user.name
        }, {
          headers: { Authorization: token ? `Bearer ${token}` : '' }
        })
        setMsg('✓ Successfully registered as a donor for 30 days!')
      }

      setTimeout(() => {
        window.location.href = '/donors'
      }, 1500)
    } catch (err) {
      setMsg(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div className="stat-card" style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔒</div>
          <h2>Sign In Required</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>You need to be signed in to register as a donor.</p>
          <a href="/login" style={{
            display: 'inline-block',
            background: 'var(--primary)',
            color: '#fff',
            padding: '12px 32px',
            borderRadius: '4px',
            textDecoration: 'none',
            fontWeight: '600'
          }}>Sign In Now</a>
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto' }}>
      <div className="stat-card" style={{ marginBottom: '24px', padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <span style={{ fontSize: '28px' }}>💉</span>
          <h2 style={{ margin: 0 }}>Become a Blood Donor</h2>
        </div>
        <p style={{ color: 'var(--text-secondary)', margin: '8px 0 0 0' }}>Register to save lives. Your registration will be valid for 30 days.</p>
      </div>

      {existingDonor && (
        <div style={{
          background: '#cfe2ff',
          color: '#084298',
          padding: '16px',
          borderRadius: '6px',
          marginBottom: '20px',
          border: '1px solid #b6d4fe'
        }}>
          <p style={{ margin: 0, fontWeight: '600' }}>ℹ️ You're already registered as a donor</p>
          <p style={{ margin: '4px 0 0 0', fontSize: '14px' }}>
            Expires: {existingDonor.registrationExpiresAt ? new Date(existingDonor.registrationExpiresAt).toLocaleDateString() : 'N/A'}. Renew your registration below to extend for 30 more days.
          </p>
        </div>
      )}

      <form onSubmit={submit} style={{ background: '#fff', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>

        {/* Personal Info */}
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '16px' }}>Your Information</h3>

          <div className="form-group">
            <label>👤 Name</label>
            <input
              placeholder="Your name"
              value={user.name}
              disabled
              style={{ background: 'var(--surface)', cursor: 'not-allowed' }}
            />
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '6px' }}>Your registered name</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label>🩸 Blood Type <span style={{ color: 'var(--danger)' }}>*</span></label>
              <select value={form.bloodType} onChange={e => change('bloodType', e.target.value)} required style={{ fontSize: '16px' }}>
                <option value="">Select type</option>
                <option value="O+">O+ (Universal Donor)</option>
                <option value="O-">O- (Rare)</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB- (Rare)</option>
              </select>
            </div>

            <div className="form-group">
              <label>📞 Phone Number <span style={{ color: 'var(--danger)' }}>*</span></label>
              <input
                type="tel"
                placeholder="0300-1234567"
                value={form.phone}
                onChange={e => change('phone', e.target.value)}
                required
                style={{ fontSize: '16px' }}
              />
            </div>
          </div>
        </div>

        {/* Location */}
        <div style={{ marginBottom: '24px', paddingTop: '24px', borderTop: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '16px' }}>Location Details</h3>

          <div className="form-group">
            <label>📍 City / Location <span style={{ color: 'var(--danger)' }}>*</span></label>
            <input
              placeholder="Your city or area"
              value={form.location}
              onChange={e => change('location', e.target.value)}
              required
              style={{ fontSize: '16px' }}
            />
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '6px' }}>Where you're available to donate</p>
          </div>
        </div>

        {/* Summary */}
        {form.bloodType && (
          <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '6px',
            padding: '16px',
            marginBottom: '24px'
          }}>
            <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>Registration Details:</p>
            <p style={{ margin: 0, fontWeight: '600', color: 'var(--text-primary)' }}>
              <span style={{ color: 'var(--primary)' }}>{form.bloodType}</span> Donor • <span style={{ color: 'var(--primary)' }}>{form.location}</span>
            </p>
            <p style={{ margin: '8px 0 0 0', fontSize: '13px', color: 'var(--success)' }}>
              ✓ Valid for 30 days from today
            </p>
          </div>
        )}

        {/* Messages */}
        {msg && (
          <div style={{ marginBottom: '16px' }}>
            {msg.includes('✓') ?
              <div style={{
                background: '#d4edda',
                color: '#155724',
                padding: '12px 16px',
                borderRadius: '6px',
                fontSize: '14px',
                border: '1px solid #c3e6cb'
              }}>✓ {msg}</div> :
              <div style={{
                background: '#f8d7da',
                color: '#721c24',
                padding: '12px 16px',
                borderRadius: '6px',
                fontSize: '14px',
                border: '1px solid #f5c6cb'
              }}>⚠ {msg}</div>
            }
          </div>
        )}

        {/* Info Box */}
        <div style={{
          background: '#f0f0f0',
          border: '1px solid var(--border)',
          borderRadius: '6px',
          padding: '14px',
          marginBottom: '24px',
          fontSize: '13px',
          color: 'var(--text-secondary)',
          lineHeight: '1.6'
        }}>
          <p style={{ margin: 0, fontWeight: '600', marginBottom: '8px' }}>🎯 What happens next:</p>
          <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
            <li>Your profile will be visible to blood request requester</li>
            <li>You'll be contacted when someone needs your blood type</li>
            <li>Registration expires in 30 days - renew anytime</li>
            <li>Admin will track your active registration</li>
          </ul>
        </div>

        {/* Buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <button
            type="button"
            onClick={() => window.location.href = '/donors'}
            disabled={loading}
            style={{
              background: 'transparent',
              border: '1px solid var(--border)',
              color: 'var(--text-primary)',
              padding: '12px 16px',
              borderRadius: '4px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontWeight: '600',
              opacity: loading ? 0.6 : 1
            }}
          >
            Back to Donors
          </button>
          <button
            disabled={loading}
            style={{
              width: '100%',
              opacity: loading ? 0.6 : 1,
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? (
              <>⏳ Registering...</>
            ) : existingDonor ? (
              <>✓ Renew Registration</>
            ) : (
              <>✓ Register as Donor</>
            )}
          </button>
        </div>
      </form>

      {/* Blood Requests Section */}
      <div style={{ marginTop: '40px' }}>
        <div className="stat-card" style={{ marginBottom: '24px', padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <span style={{ fontSize: '28px' }}>🩸</span>
            <h2 style={{ margin: 0 }}>Active Blood Requests</h2>
          </div>
          <p style={{ color: 'var(--text-secondary)', margin: '8px 0 0 0' }}>See who needs your blood type and help save lives</p>
        </div>

        {requestsLoading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <p style={{ color: 'var(--text-secondary)' }}>Loading requests...</p>
          </div>
        ) : requests.length === 0 ? (
          <div className="stat-card" style={{ textAlign: 'center', padding: '40px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>✓</div>
            <h3>No Urgent Requests</h3>
            <p style={{ color: 'var(--text-secondary)' }}>All urgent blood requests have been matched! Check back later.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '16px' }}>
            {requests.map(req => {
              const daysAgo = Math.floor((new Date() - new Date(req.createdAt)) / (1000 * 60 * 60 * 24))
              const isUrgent = daysAgo < 1

              return (
                <div key={req._id} className="stat-card" style={{
                  padding: '20px',
                  borderLeft: `4px solid ${isUrgent ? 'var(--danger)' : 'var(--warning)'}`,
                  background: isUrgent ? 'rgba(220, 20, 60, 0.05)' : '#fff'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '20px' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                        <span style={{
                          fontSize: '28px',
                          fontWeight: '700',
                          color: 'var(--primary)',
                          background: 'var(--surface)',
                          padding: '8px 12px',
                          borderRadius: '6px'
                        }}>
                          {req.bloodType}
                        </span>
                        {isUrgent && (
                          <span style={{
                            background: 'var(--danger)',
                            color: '#fff',
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '12px',
                            fontWeight: '600'
                          }}>
                            🔴 URGENT
                          </span>
                        )}
                      </div>

                      <div style={{ marginBottom: '12px', lineHeight: '1.8' }}>
                        <p style={{ margin: '0 0 6px 0', fontSize: '14px', color: 'var(--text-secondary)' }}>
                          <strong>Patient:</strong> {req.patientName}
                        </p>
                        <p style={{ margin: '0 0 6px 0', fontSize: '14px', color: 'var(--text-secondary)' }}>
                          📍 <strong>Location:</strong> {req.location}
                        </p>
                        <p style={{ margin: '0 0 6px 0', fontSize: '14px', color: 'var(--text-secondary)' }}>
                          📦 <strong>Units Needed:</strong> {req.units}
                        </p>
                      </div>

                      {req.note && (
                        <div style={{
                          background: 'var(--surface)',
                          padding: '12px',
                          borderRadius: '6px',
                          marginBottom: '12px',
                          borderLeft: '3px solid var(--primary)'
                        }}>
                          <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                            📋 <strong>Note:</strong> {req.note}
                          </p>
                        </div>
                      )}

                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                        <span>Posted {daysAgo === 0 ? 'today' : `${daysAgo}d ago`}</span>
                        <span>•</span>
                        <span>Requester: {req.requester?.name || req.requester?.email || 'Unknown'}</span>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <a
                        href={`mailto:${req.requester?.email}`}
                        style={{
                          display: 'inline-block',
                          background: 'var(--primary)',
                          color: '#fff',
                          padding: '10px 20px',
                          borderRadius: '4px',
                          textDecoration: 'none',
                          fontWeight: '600',
                          fontSize: '13px',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        ✉️ Contact
                      </a>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
