import React, { useState } from 'react'
// import axios from 'axios'
import api from "../api"

export default function RequestCreate() {
  const [form, setForm] = useState({ patientName: '', bloodType: '', units: 1, location: '', note: '' })
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)

  const change = (field, value) => setForm({ ...form, [field]: value })

  const submit = async e => {
    e.preventDefault()
    if (!form.patientName.trim()) { setMsg('Patient name is required'); return }
    if (!form.bloodType) { setMsg('Please select a blood type'); return }
    if (!form.location.trim()) { setMsg('Location is required'); return }
    if (form.units < 1) { setMsg('Units must be at least 1'); return }

    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      // await axios.post('http://localhost:5000/api/requests', form, { headers: { Authorization: token ? `Bearer ${token}` : '' } })
      await api.post('/api/requests', form, { headers: { Authorization: token ? `Bearer ${token}` : '' } })
      setMsg('✓ Request created successfully!')
      setTimeout(() => { window.location.href = '/history' }, 1500)
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error creating request')
    } finally {
      setLoading(false)
    }
  }

  if (!localStorage.getItem('token')) {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div className="stat-card" style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔒</div>
          <h2>Sign In Required</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>You need to be signed in to create a blood request.</p>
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
          <span style={{ fontSize: '28px' }}>🩸</span>
          <h2 style={{ margin: 0 }}>Create Blood Request</h2>
        </div>
        <p style={{ color: 'var(--text-secondary)', margin: '8px 0 0 0' }}>Post an urgent blood request and our donor network will help match available donors</p>
      </div>

      <form onSubmit={submit} style={{ background: '#fff', borderRadius: '8px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>

        {/* Patient Information Section */}
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '16px' }}>Patient Information</h3>

          <div className="form-group">
            <label>👤 Patient Name <span style={{ color: 'var(--danger)' }}>*</span></label>
            <input
              placeholder="Full name of the patient"
              value={form.patientName}
              onChange={e => change('patientName', e.target.value)}
              required
              style={{ fontSize: '16px' }}
            />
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
              <label>📦 Units Needed <span style={{ color: 'var(--danger)' }}>*</span></label>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={form.units}
                  onChange={e => change('units', Number(e.target.value))}
                  style={{ flex: 1, fontSize: '16px' }}
                />
                <span style={{ color: 'var(--text-secondary)', fontSize: '14px', whiteSpace: 'nowrap' }}>units</span>
              </div>
            </div>
          </div>
        </div>

        {/* Location & Details Section */}
        <div style={{ marginBottom: '24px', paddingTop: '24px', borderTop: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '16px' }}>Location & Details</h3>

          <div className="form-group">
            <label>📍 Hospital / Location <span style={{ color: 'var(--danger)' }}>*</span></label>
            <input
              placeholder="Hospital name or city"
              value={form.location}
              onChange={e => change('location', e.target.value)}
              required
              style={{ fontSize: '16px' }}
            />
          </div>

          <div className="form-group">
            <label>📝 Medical Notes</label>
            <textarea
              placeholder="e.g., Urgency level, specific conditions, additional requirements..."
              value={form.note}
              onChange={e => change('note', e.target.value)}
              rows="4"
              style={{ fontSize: '14px', fontFamily: 'inherit' }}
            />
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '6px' }}>
              Optional: Add details about the patient's condition or specific donor requirements
            </div>
          </div>
        </div>

        {/* Form Summary */}
        {form.patientName && form.bloodType && (
          <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '6px',
            padding: '16px',
            marginBottom: '24px'
          }}>
            <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>Request Summary:</p>
            <p style={{ margin: 0, fontWeight: '600', color: 'var(--text-primary)' }}>
              {form.units} unit{form.units > 1 ? 's' : ''} of <span style={{ color: 'var(--primary)' }}>{form.bloodType}</span> for <strong>{form.patientName}</strong> in <strong>{form.location}</strong>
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

        {/* Buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <button
            type="button"
            onClick={() => window.location.href = '/history'}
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
            Cancel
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
              <>⏳ Creating...</>
            ) : (
              <>✓ Create Request</>
            )}
          </button>
        </div>

        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '16px', textAlign: 'center' }}>
          Our donor network will be notified and matched donors will contact you within hours
        </p>
      </form>
    </div>
  )
}
