import React, { useEffect, useState } from 'react'
// import axios from 'axios'
import io from 'socket.io-client'
import api from '../api'

let socket
export default function Home() {
  const [messages, setMessages] = useState([])
  const [activeRequests, setActiveRequests] = useState([])
  const [stats, setStats] = useState({ totalDonors: 0, totalRequests: 0, matchedRequests: 0 })
  const [loading, setLoading] = useState(true)
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    // Load statistics and active requests
    const loadData = async () => {
      try {
        // fetch donors and requests (all) so we can compute matches client-side
        const [donorsRes, requestsRes] = await Promise.all([
          // axios.get('http://localhost:5000/api/donors?page=1&limit=1000'),
          // axios.get('http://localhost:5000/api/requests?page=1&limit=1000')
          api.get('/api/donors?page=1&limit=1000'),
          api.get('/api/requests?page=1&limit=1000')
        ])
        const allRequests = requestsRes.data.data || requestsRes.data || []
        const allDonors = donorsRes.data.data || donorsRes.data || []

        // show only open requests in the active requests section
        setActiveRequests(allRequests.filter(r => r.status === 'open'))

        // compute matched requests by checking if any donor has same blood type
        const matched = allRequests.filter(r => {
          if (!r.bloodType) return false
          return allDonors.some(d => d.bloodType && d.bloodType === r.bloodType)
        }).length || 0

        setStats({
          totalDonors: donorsRes.data.total || allDonors.length || 0,
          totalRequests: requestsRes.data.total || allRequests.length || 0,
          matchedRequests: matched
        })
      } catch (err) {
        console.error('Error loading data:', err)
      } finally {
        setLoading(false)
      }
    }
    loadData()

    // Real-time updates
    socket = io(import.meta.env.VITE_API_URL)
    socket.on('connect', () => console.log('connected', socket.id))
    socket.on('newRequest', data => {
      // Add new request to active requests list
      setActiveRequests(prev => [{
        _id: data.id,
        bloodType: data.bloodType,
        location: data.location,
        units: data.units,
        note: data.note,
        status: 'open',
        createdAt: new Date().toISOString(),
        requester: { name: 'Patient', email: '' },
        patientName: 'Patient'
      }, ...prev])
      setStats(s => ({ ...s, totalRequests: s.totalRequests + 1 }))
    })
    socket.on('requestMatched', data => {
      // Remove matched request from active list
      setActiveRequests(prev => prev.filter(r => String(r._id) !== String(data.requestId)))
      setStats(s => ({ ...s, matchedRequests: s.matchedRequests + 1 }))
    })
    return () => socket.disconnect()
  }, [])

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      {/* Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, var(--secondary) 0%, var(--secondary-dark) 100%)',
        color: '#fff',
        padding: '70px 24px',
        borderRadius: 'var(--radius-lg)',
        marginBottom: '40px',
        textAlign: 'center',
        boxShadow: 'var(--shadow-lg)',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <h1 style={{ fontSize: '48px', fontWeight: '800', margin: '0 0 16px 0', color: '#ffffff', letterSpacing: '-1px' }}>
          🩸 Save Lives Today
        </h1>
        <p style={{ fontSize: '18px', margin: '0 0 28px 0', opacity: 0.9, fontWeight: '500' }}>
          Connect donors with those in critical need. Every drop counts.
        </p>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          {!user && (
            <>
              <a href="/register" style={{
                display: 'inline-block',
                background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)',
                color: '#fff',
                padding: '14px 36px',
                borderRadius: 'var(--radius-md)',
                textDecoration: 'none',
                fontWeight: '700',
                boxShadow: '0 4px 12px rgba(230, 57, 70, 0.3)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}>
                Register Now
              </a>
              <a href="/login" style={{
                display: 'inline-block',
                background: 'rgba(255, 255, 255, 0.08)',
                color: '#fff',
                padding: '14px 36px',
                borderRadius: 'var(--radius-md)',
                textDecoration: 'none',
                fontWeight: '700',
                border: '2px solid rgba(255, 255, 255, 0.2)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}>
                Sign In
              </a>
            </>
          )}
          {user && (
            <>
              <a href="/become-donor" style={{
                display: 'inline-block',
                background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)',
                color: '#fff',
                padding: '14px 36px',
                borderRadius: 'var(--radius-md)',
                textDecoration: 'none',
                fontWeight: '700',
                boxShadow: '0 4px 12px rgba(230, 57, 70, 0.3)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}>
                Become a Donor
              </a>
              <a href="/request" style={{
                display: 'inline-block',
                background: 'rgba(255, 255, 255, 0.08)',
                color: '#fff',
                padding: '14px 36px',
                borderRadius: 'var(--radius-md)',
                textDecoration: 'none',
                fontWeight: '700',
                border: '2px solid rgba(255, 255, 255, 0.2)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}>
                Request Blood
              </a>
            </>
          )}
        </div>
      </div>

      {/* Statistics Section */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '24px',
        marginBottom: '40px'
      }}>
        <div className="stat-card" style={{ padding: '24px', textAlign: 'center' }}>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase', margin: 0, fontWeight: '700', letterSpacing: '0.5px' }}>Active Donors</p>
          <p style={{ fontSize: '48px', fontWeight: '800', color: 'var(--primary)', margin: '12px 0 0 0' }}>
            {loading ? '...' : stats.totalDonors}
          </p>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '8px 0 0 0', fontWeight: '600' }}>Ready to help</p>
        </div>
        <div className="stat-card" style={{ padding: '24px', textAlign: 'center' }}>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase', margin: 0, fontWeight: '700', letterSpacing: '0.5px' }}>Blood Requests</p>
          <p style={{ fontSize: '48px', fontWeight: '800', color: 'var(--warning)', margin: '12px 0 0 0' }}>
            {loading ? '...' : stats.totalRequests}
          </p>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '8px 0 0 0', fontWeight: '600' }}>Urgent needs</p>
        </div>
        <div className="stat-card" style={{ padding: '24px', textAlign: 'center' }}>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase', margin: 0, fontWeight: '700', letterSpacing: '0.5px' }}>Successful Matches</p>
          <p style={{ fontSize: '48px', fontWeight: '800', color: 'var(--success)', margin: '12px 0 0 0' }}>
            {loading ? '...' : stats.matchedRequests}
          </p>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '8px 0 0 0', fontWeight: '600' }}>Lives connected</p>
        </div>
      </div>

      {/* Features Section */}
      <div style={{ marginBottom: '40px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '24px', color: 'var(--secondary)' }}>How It Works</h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '24px'
        }}>
          {[
            { icon: '📋', title: 'Register', desc: 'Create an account and complete your profile with blood type and location' },
            { icon: '🩸', title: 'Become a Donor', desc: 'Register as an active donor with a 30-day validity period' },
            { icon: '🔍', title: 'Search Donors', desc: 'Find compatible donors or post urgent blood requests' },
            { icon: '✓', title: 'Match & Connect', desc: 'Get instant matches and connect with donors in your area' }
          ].map((item, idx) => (
            <div key={idx} className="stat-card" style={{ padding: '24px' }}>
              <p style={{ fontSize: '40px', margin: '0 0 12px 0' }}>{item.icon}</p>
              <h3 style={{ fontSize: '18px', fontWeight: '700', margin: '0 0 8px 0', color: 'var(--secondary)' }}>
                {item.title}
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.6', fontWeight: '500' }}>
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Active Blood Requests */}
      <div style={{ marginBottom: '40px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '16px', color: 'var(--secondary)' }}>
          🚨 Active Blood Requests ({activeRequests.length})
        </h2>
        <div className="stat-card" style={{ padding: '24px' }}>
          {loading ? (
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', margin: 0, fontWeight: '600' }}>
              Loading active requests...
            </p>
          ) : activeRequests.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', margin: 0, fontWeight: '600' }}>
              No active blood requests at the moment. Check back soon!
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '16px', maxHeight: '500px', overflowY: 'auto' }}>
              {activeRequests.slice(0, 8).map((req, i) => {
                const isUrgent = new Date(req.createdAt).getTime() > Date.now() - 24 * 60 * 60 * 1000
                return (
                  <div key={req._id || i} style={{
                    padding: '20px',
                    background: isUrgent ? 'rgba(230, 57, 70, 0.04)' : 'var(--surface)',
                    borderLeft: `4px solid ${isUrgent ? 'var(--primary)' : 'var(--warning)'}`,
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)',
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '16px'
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <span style={{ fontSize: '24px', fontWeight: '800', color: 'var(--primary)' }}>
                          {req.bloodType}
                        </span>
                        {isUrgent && (
                          <span style={{
                            background: 'var(--primary)',
                            color: '#fff',
                            padding: '4px 8px',
                            borderRadius: '20px',
                            fontSize: '10px',
                            fontWeight: '800',
                            letterSpacing: '0.5px'
                          }}>
                            URGENT
                          </span>
                        )}
                      </div>
                      <p style={{ margin: '0 0 6px 0', color: 'var(--text-primary)', fontWeight: '700' }}>
                        Patient: {req.patientName || 'Anonymous'}
                      </p>
                      <p style={{ margin: '0 0 4px 0', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>
                        📍 {req.location} • 📦 {req.units} unit{req.units > 1 ? 's' : ''}
                      </p>
                      {req.note && (
                        <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: 'var(--text-secondary)', fontStyle: 'italic', background: 'var(--bg)', padding: '6px 12px', borderRadius: 'var(--radius-sm)' }}>
                          Note: {req.note}
                        </p>
                      )}
                      <p style={{ margin: '8px 0 0 0', fontSize: '11px', color: 'var(--text-muted)', fontWeight: '500' }}>
                        Posted: {new Date(req.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    {user && (
                      <a href="/donors" style={{
                        padding: '10px 20px',
                        background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)',
                        color: '#fff',
                        borderRadius: 'var(--radius-md)',
                        textDecoration: 'none',
                        fontSize: '12px',
                        fontWeight: '700',
                        whiteSpace: 'nowrap',
                        boxShadow: '0 4px 8px rgba(230, 57, 70, 0.2)',
                        cursor: 'pointer'
                      }}>
                        Find Donor
                      </a>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
        {user && (
          <a href="/request" style={{
            display: 'inline-flex',
            alignItems: 'center',
            marginTop: '20px',
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)',
            color: '#fff',
            padding: '12px 28px',
            borderRadius: 'var(--radius-md)',
            textDecoration: 'none',
            fontWeight: '700',
            fontSize: '14px',
            boxShadow: '0 4px 10px rgba(230, 57, 70, 0.2)'
          }}>
            Create Blood Request
          </a>
        )}
      </div>

      {/* Call to Action Section */}
      {!user && (
        <div style={{
          background: 'var(--surface)',
          padding: '50px 24px',
          borderRadius: 'var(--radius-lg)',
          textAlign: 'center',
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-md)',
          position: 'relative'
        }}>
          <h3 style={{ fontSize: '24px', fontWeight: '800', margin: '0 0 12px 0', color: 'var(--secondary)' }}>
            Ready to Make a Difference?
          </h3>
          <p style={{ color: 'var(--text-secondary)', margin: '0 0 28px 0', fontSize: '15px', fontWeight: '500' }}>
            Join our community of lifesavers today. Every donation saves up to three lives.
          </p>
          <a href="/register" style={{
            display: 'inline-block',
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)',
            color: '#fff',
            padding: '14px 40px',
            borderRadius: 'var(--radius-md)',
            textDecoration: 'none',
            fontWeight: '700',
            boxShadow: '0 4px 10px rgba(230, 57, 70, 0.2)'
          }}>
            Get Started
          </a>
        </div>
      )}
    </div>
  )
}
