import React, { useEffect, useState } from 'react'
// import axios from 'axios'
import api from "../api"

export default function Profile() {
  const [user, setUser] = useState(null)
  const [donor, setDonor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const userData = JSON.parse(localStorage.getItem('user') || 'null')
        if (!userData) {
          window.location.href = '/login'
          return
        }
        setUser(userData)

        // Fetch current user's donor profile if exists
        const token = localStorage.getItem('token')
        try {
          // const res = await axios.get('http://localhost:5000/api/donors/me/profile', {
          //   headers: { Authorization: `Bearer ${token}` }
          // })
          const res = await api.get('/api/donors/me/profile', {
            headers: { Authorization: `Bearer ${token}` }
          })
          if (res.data) setDonor(res.data)
        } catch (e) {
          // No donor profile found, which is fine
        }
      } catch (err) {
        setMsg('Failed to load profile')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.location.href = '/login'
  }

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading profile...</div>

  if (!user) return <div style={{ padding: '40px', textAlign: 'center' }}>Please log in</div>

  const joinDate = user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="stat-card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{
            width: '100px', height: '100px', borderRadius: '8px',
            background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
            color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '36px', fontWeight: '700'
          }}>
            {user.name ? user.name[0].toUpperCase() : 'U'}
          </div>
          <div>
            <h2 style={{ margin: '0 0 8px 0' }}>{user.name}</h2>
            <p style={{ color: 'var(--text-secondary)', margin: '4px 0' }}>📧 {user.email}</p>
            <p style={{ color: 'var(--text-secondary)', margin: '4px 0' }}>Joined {joinDate}</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div className="stat-card">
          <h3>📍 Location</h3>
          <p style={{ fontSize: '18px', fontWeight: '700', marginTop: '8px', color: 'var(--text-primary)' }}>{user.location || 'Not specified'}</p>
        </div>

        <div className="stat-card">
          <h3>🩸 Blood Type</h3>
          <p style={{ fontSize: '18px', fontWeight: '700', marginTop: '8px', color: 'var(--primary)' }}>{user.bloodType || 'Not specified'}</p>
        </div>

        <div className="stat-card">
          <h3>👤 Account Type</h3>
          <p style={{ fontSize: '18px', fontWeight: '700', marginTop: '8px', color: 'var(--success)', textTransform: 'capitalize' }}>{user.role || 'User'}</p>
        </div>
      </div>

      {donor && (
        <div className="stat-card" style={{ marginBottom: '24px' }}>
          <h3>💉 Donor Profile</h3>
          <div style={{ marginTop: '12px', color: 'var(--text-secondary)', lineHeight: '1.8' }}>
            <p>Phone: {donor.phone || 'Not provided'}</p>
            <p>Blood Type: <span style={{ color: 'var(--primary)', fontWeight: '700' }}>{donor.bloodType}</span></p>
            <p>Location: {donor.location}</p>
            <p>Last Donation: {donor.lastDonationDate ? new Date(donor.lastDonationDate).toLocaleDateString() : 'Never'}</p>
            <p>Registration Status:
              {donor.registrationExpiresAt ? (
                new Date(donor.registrationExpiresAt) > new Date() ? (
                  <span style={{ color: 'var(--success)', fontWeight: '600' }}>
                    ✓ Active (expires {new Date(donor.registrationExpiresAt).toLocaleDateString()})
                  </span>
                ) : (
                  <span style={{ color: 'var(--danger)', fontWeight: '600' }}>
                    ✗ Expired ({new Date(donor.registrationExpiresAt).toLocaleDateString()})
                  </span>
                )
              ) : (
                <span style={{ color: 'var(--text-secondary)' }}>Not available</span>
              )}
            </p>
            <p>Availability: <span style={{ color: donor.available ? 'var(--success)' : 'var(--text-secondary)', fontWeight: '600' }}>
              {donor.available ? '✓ Available' : '✗ Not available'}
            </span></p>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: '12px' }}>
        <button style={{ flex: 1 }} onClick={() => window.location.href = '/'}>← Back Home</button>
        <button style={{ flex: 1, background: 'var(--danger)' }} onClick={logout}>Sign Out</button>
      </div>
    </div>
  )
}
