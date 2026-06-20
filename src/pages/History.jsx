import React, { useEffect, useState } from 'react'
// import axios from 'axios'
import api from "../api"

export default function History(){
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(()=>{
    const load = async ()=>{
      try{
        // const res = await axios.get('http://localhost:5000/api/requests?page=1&limit=200')
        const res = await api.get('/api/requests?page=1&limit=200')
        if (user) {
          const myRequests = res.data.data.filter(r => r.requester && r.requester.email === user.email)
          setRequests(myRequests)
        } else {
          setRequests([])
        }
      }catch(err){ 
        setMsg('Failed to load requests')
      }finally{
        setLoading(false)
      }
    }
    load()
  },[])

  if (!user) {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div className="stat-card" style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔒</div>
          <h2>Sign In Required</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Sign in to view your blood requests</p>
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

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ fontSize: '36px', marginBottom: '16px' }}>⏳</div>
        <p style={{ color: 'var(--text-secondary)' }}>Loading your requests...</p>
      </div>
    )
  }

  const openRequests = requests.filter(r => r.status === 'open')
  const matchedRequests = requests.filter(r => r.status === 'matched')
  const closedRequests = requests.filter(r => r.status === 'closed')

  const getStatusColor = (status) => {
    switch(status) {
      case 'open': return 'var(--warning)'
      case 'matched': return 'var(--success)'
      case 'closed': return 'var(--text-secondary)'
      default: return 'var(--text-secondary)'
    }
  }

  const getStatusIcon = (status) => {
    switch(status) {
      case 'open': return '⏳'
      case 'matched': return '✓'
      case 'closed': return '✗'
      default: return '•'
    }
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      {/* Header */}
      <div className="stat-card" style={{ marginBottom: '24px', padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <span style={{ fontSize: '28px' }}>📋</span>
          <h2 style={{ margin: 0 }}>My Blood Requests</h2>
        </div>
        <p style={{ color: 'var(--text-secondary)', margin: '8px 0 0 0' }}>Track and manage all your blood donation requests</p>
      </div>

      {msg && (
        <div style={{ 
          background: '#f8d7da',
          color: '#721c24',
          padding: '12px 16px',
          borderRadius: '6px',
          marginBottom: '20px',
          border: '1px solid #f5c6cb'
        }}>
          {msg}
        </div>
      )}

      {/* Stats */}
      {requests.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', marginBottom: '24px' }}>
          <div className="stat-card">
            <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Total Requests</p>
            <p style={{ margin: '8px 0 0 0', fontSize: '28px', fontWeight: '700', color: 'var(--primary)' }}>{requests.length}</p>
          </div>
          <div className="stat-card">
            <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Open</p>
            <p style={{ margin: '8px 0 0 0', fontSize: '28px', fontWeight: '700', color: 'var(--warning)' }}>{openRequests.length}</p>
          </div>
          <div className="stat-card">
            <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Matched</p>
            <p style={{ margin: '8px 0 0 0', fontSize: '28px', fontWeight: '700', color: 'var(--success)' }}>{matchedRequests.length}</p>
          </div>
          <div className="stat-card">
            <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Closed</p>
            <p style={{ margin: '8px 0 0 0', fontSize: '28px', fontWeight: '700', color: 'var(--text-secondary)' }}>{closedRequests.length}</p>
          </div>
        </div>
      )}

      {/* Request Cards */}
      {requests.length === 0 ? (
        <div className="stat-card" style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
          <h3>No Requests Yet</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>You haven't created any blood requests yet</p>
          <a href="/request" style={{ 
            display: 'inline-block',
            background: 'var(--primary)',
            color: '#fff',
            padding: '12px 32px',
            borderRadius: '4px',
            textDecoration: 'none',
            fontWeight: '600'
          }}>Create Request Now</a>
        </div>
      ) : (
        <div>
          {/* Open Requests */}
          {openRequests.length > 0 && (
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>⏳ Open Requests ({openRequests.length})</h3>
              <div style={{ display: 'grid', gap: '12px' }}>
                {openRequests.map(r => (
                  <div key={r._id} className="stat-card" style={{ padding: '16px', borderLeft: '4px solid var(--warning)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '16px' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                          <span style={{ fontSize: '20px', fontWeight: '700', color: 'var(--primary)' }}>{r.bloodType}</span>
                          <span style={{ background: 'var(--surface)', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', color: 'var(--text-secondary)' }}>Patient: {r.patientName}</span>
                        </div>
                        <p style={{ margin: '8px 0', color: 'var(--text-secondary)' }}>
                          📍 {r.location} • 📦 {r.units} unit{r.units > 1 ? 's' : ''}
                        </p>
                        {r.note && (
                          <p style={{ margin: '8px 0', fontSize: '13px', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                            Note: {r.note}
                          </p>
                        )}
                        <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: 'var(--text-secondary)' }}>
                          Created: {new Date(r.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ 
                          color: 'var(--warning)',
                          fontWeight: '600',
                          padding: '8px 12px',
                          background: 'var(--surface)',
                          borderRadius: '4px',
                          whiteSpace: 'nowrap'
                        }}>
                          ⏳ Open
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Matched Requests */}
          {matchedRequests.length > 0 && (
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>✓ Matched ({matchedRequests.length})</h3>
              <div style={{ display: 'grid', gap: '12px' }}>
                {matchedRequests.map(r => (
                  <div key={r._id} className="stat-card" style={{ padding: '16px', borderLeft: '4px solid var(--success)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '16px' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                          <span style={{ fontSize: '20px', fontWeight: '700', color: 'var(--primary)' }}>{r.bloodType}</span>
                          <span style={{ background: 'var(--surface)', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', color: 'var(--text-secondary)' }}>Patient: {r.patientName}</span>
                        </div>
                        <p style={{ margin: '8px 0', color: 'var(--text-secondary)' }}>
                          📍 {r.location} • 📦 {r.units} unit{r.units > 1 ? 's' : ''}
                        </p>
                        <div style={{ marginTop: '10px', padding: '10px', background: 'var(--surface)', borderRadius: '4px' }}>
                          <p style={{ margin: '0 0 8px 0', fontSize: '13px', fontWeight: '600', color: 'var(--success)' }}>
                            ✓ {r.matchedDonors?.length || 0} donor{r.matchedDonors?.length !== 1 ? 's' : ''} matched
                          </p>
                          {r.matchedDonors && r.matchedDonors.length > 0 && (
                            <div style={{ display: 'grid', gap: '8px' }}>
                              {r.matchedDonors.map((donor, idx) => (
                                <div key={idx} style={{ 
                                  padding: '8px', 
                                  background: '#fff', 
                                  borderLeft: '3px solid var(--success)',
                                  borderRadius: '2px',
                                  fontSize: '12px'
                                }}>
                                  <p style={{ margin: 0, fontWeight: '600', color: 'var(--primary)' }}>
                                    {donor.name}
                                  </p>
                                  <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)', fontSize: '11px' }}>
                                    📍 {donor.location} • 🩸 {donor.bloodType}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: 'var(--text-secondary)' }}>
                          Created: {new Date(r.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ 
                          color: 'var(--success)',
                          fontWeight: '600',
                          padding: '8px 12px',
                          background: 'var(--surface)',
                          borderRadius: '4px',
                          whiteSpace: 'nowrap'
                        }}>
                          ✓ Matched
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Closed Requests */}
          {closedRequests.length > 0 && (
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>✗ Closed ({closedRequests.length})</h3>
              <div style={{ display: 'grid', gap: '12px' }}>
                {closedRequests.map(r => (
                  <div key={r._id} className="stat-card" style={{ padding: '16px', borderLeft: '4px solid var(--text-secondary)', opacity: 0.7 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '16px' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                          <span style={{ fontSize: '20px', fontWeight: '700', color: 'var(--text-secondary)' }}>{r.bloodType}</span>
                          <span style={{ background: 'var(--surface)', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', color: 'var(--text-secondary)' }}>Patient: {r.patientName}</span>
                        </div>
                        <p style={{ margin: '8px 0', color: 'var(--text-secondary)' }}>
                          📍 {r.location} • 📦 {r.units} unit{r.units > 1 ? 's' : ''}
                        </p>
                        <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: 'var(--text-secondary)' }}>
                          Created: {new Date(r.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ 
                          color: 'var(--text-secondary)',
                          fontWeight: '600',
                          padding: '8px 12px',
                          background: 'var(--surface)',
                          borderRadius: '4px',
                          whiteSpace: 'nowrap'
                        }}>
                          ✗ Closed
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
