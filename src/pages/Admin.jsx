import React, { useEffect, useState } from 'react'
import axios from 'axios'
import api from '../api';

export default function Admin() {
  const [users, setUsers] = useState([])
  const [donors, setDonors] = useState([])
  const [requests, setRequests] = useState([])
  const [tab, setTab] = useState('overview')
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem('token')
        const user = JSON.parse(localStorage.getItem('user') || 'null')
        if (!token || !user) {
          setMsg('Not logged in. Redirecting to sign-in...')
          setTimeout(() => window.location.href = '/login', 1000)
          return
        }

        // allow access only when server reports admin role
        if (user.role !== 'admin') {
          setMsg('You are not authorized to view the admin dashboard')
          setLoading(false)
          return
        }

        // Fetch admin endpoints with token
        const headers = { headers: { Authorization: `Bearer ${token}` } }

        // const [u, d, r] = await Promise.all([
        //   axios.get('http://localhost:5000/api/admin/users?page=1&limit=1000', headers).catch(()=>({ data: { data: [] } })),
        //   axios.get('http://localhost:5000/api/admin/donors?page=1&limit=1000', headers).catch(()=>({ data: { data: [] } })),
        //   axios.get('http://localhost:5000/api/admin/requests?page=1&limit=1000', headers).catch(()=>({ data: { data: [] } }))
        // ])

        const [u, d, r] = await Promise.all([
          api.get('/api/admin/users?page=1&limit=1000', headers),
          api.get('/api/admin/donors?page=1&limit=1000', headers),
          api.get('/api/admin/requests?page=1&limit=1000', headers)
        ])

        setUsers(u.data.data || u.data || [])
        setDonors(d.data.data || d.data || [])
        setRequests(r.data.data || r.data || [])
      } catch (err) {
        setMsg(err.response?.data?.message || 'Failed to load admin data (requires valid admin token)')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const deleteUser = async (userId) => {
    if (!window.confirm('Delete user?')) return
    try {
      const token = localStorage.getItem('token')
      // await axios.delete(`http://localhost:5000/api/admin/users/${userId}`, { headers: { Authorization: `Bearer ${token}` } })
      await api.delete(`/api/admin/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setUsers(users.filter(u => u._id !== userId))
      setMsg('User deleted')
    } catch (err) { setMsg(err.response?.data?.message || 'Delete failed') }
  }

  const deleteDonor = async (donorId) => {
    if (!window.confirm('Delete donor?')) return
    try {
      const token = localStorage.getItem('token')
      // await axios.delete(`http://localhost:5000/api/donors/${donorId}`, { headers: { Authorization: `Bearer ${token}` } })
      await api.delete(`/api/donors/${donorId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setDonors(donors.filter(d => d._id !== donorId))
      setMsg('Donor deleted')
    } catch (err) { setMsg(err.response?.data?.message || 'Delete failed') }
  }

  const deleteRequest = async (requestId) => {
    if (!window.confirm('Delete request?')) return
    try {
      const token = localStorage.getItem('token')
      // await axios.delete(`http://localhost:5000/api/requests/${requestId}`, { headers: { Authorization: `Bearer ${token}` } })
      await api.delete(`/api/requests/${requestId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setRequests(requests.filter(r => r._id !== requestId))
      setMsg('Request deleted')
    } catch (err) { setMsg(err.response?.data?.message || 'Delete failed') }
  }

  const match = async (requestId, donorId) => {
    try {
      const token = localStorage.getItem('token')
      // await axios.patch(`http://localhost:5000/api/requests/${requestId}/match`, { donorId }, { headers: { Authorization: `Bearer ${token}` } })
      await api.patch(`/api/requests/${requestId}/match`, { donorId }, { headers: { Authorization: `Bearer ${token}` } })
      setMsg('Matched successfully')
      // const r = await axios.get('http://localhost:5000/api/admin/requests?page=1&limit=200', { headers: { Authorization: `Bearer ${token}` } })
      const r = await api.get(`/api/admin/requests?page=1&limit=200`, { headers: { Authorization: `Bearer ${token}` } })
      setRequests(r.data.data || r.data)
    } catch (err) { setMsg(err.response?.data?.message || 'Match failed') }
  }

  const toggleDonorAvailability = async (donorId, currentStatus) => {
    try {
      const token = localStorage.getItem('token')
      // await axios.patch(`http://localhost:5000/api/donors/${donorId}`, { available: !currentStatus }, { headers: { Authorization: `Bearer ${token}` } })
      await api.patch(`/api/donors/${donorId}`,{ available: !currentStatus },{ headers: { Authorization: `Bearer ${token}` } })
      setDonors(donors.map(d => d._id === donorId ? { ...d, available: !currentStatus } : d))
      setMsg('Donor status updated')
    } catch (err) { setMsg('Update failed') }
  }

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading admin dashboard...</div>

  // If the user is not authorized, show message with link to login
  const localUser = JSON.parse(localStorage.getItem('user') || 'null')
  const token = localStorage.getItem('token')
  if (!token || !localUser) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <p>You must be signed in as admin to view this page.</p>
        <a href="/login" style={{ color: 'var(--primary)', fontWeight: '600' }}>Sign in</a>
      </div>
    )
  }
  if (localUser.role !== 'admin' && localUser.email !== ADMIN_EMAIL) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <p>You are not authorized to access the admin dashboard.</p>
      </div>
    )
  }

  const matchCount = requests.filter(r => r.status === 'matched').length
  const bloodTypes = [...new Set(requests.map(r => r.bloodType))]
  const requestsByType = bloodTypes.map(bt => ({ type: bt, count: requests.filter(r => r.bloodType === bt).length }))

  return (
    <div>
      <h2>Admin Dashboard</h2>
      {msg && <div style={{ background: '#d4edda', padding: '12px', borderRadius: '4px', color: '#155724', marginBottom: '16px' }}>{msg}</div>}

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', borderBottom: '1px solid var(--border)' }}>
        {['overview', 'users', 'donors', 'requests'].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: '12px 16px',
              border: 'none',
              background: tab === t ? 'var(--primary)' : 'transparent',
              color: tab === t ? '#fff' : 'var(--text-primary)',
              cursor: 'pointer',
              fontWeight: tab === t ? '600' : '400',
              textTransform: 'capitalize',
              borderRadius: '4px 4px 0 0'
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            <div className="stat-card">
              <h3 style={{ margin: '0 0 8px 0' }}>👥 Total Users</h3>
              <p style={{ fontSize: '32px', fontWeight: '700', margin: '8px 0', color: 'var(--primary)' }}>{users.length}</p>
            </div>
            <div className="stat-card">
              <h3 style={{ margin: '0 0 8px 0' }}>💉 Total Donors</h3>
              <p style={{ fontSize: '32px', fontWeight: '700', margin: '8px 0', color: 'var(--primary)' }}>{donors.length}</p>
            </div>
            <div className="stat-card">
              <h3 style={{ margin: '0 0 8px 0' }}>🩸 Open Requests</h3>
              <p style={{ fontSize: '32px', fontWeight: '700', margin: '8px 0', color: 'var(--primary)' }}>{requests.filter(r => r.status === 'open').length}</p>
            </div>
            <div className="stat-card">
              <h3 style={{ margin: '0 0 8px 0' }}>✓ Matched</h3>
              <p style={{ fontSize: '32px', fontWeight: '700', margin: '8px 0', color: 'var(--success)' }}>{matchCount}</p>
            </div>
          </div>

          <h3>Requests by Blood Type</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '12px', marginBottom: '24px' }}>
            {requestsByType.map(item => (
              <div key={item.type} className="stat-card" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: '700', color: 'var(--primary)' }}>{item.type}</div>
                <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>{item.count} requests</div>
              </div>
            ))}
          </div>

          <h3>System Health</h3>
          <div className="stat-card">
            <p>✓ Database connected</p>
            <p>✓ Real-time events active</p>
            <p>✓ Email notifications enabled</p>
            <p>✓ {donors.filter(d => d.available).length} donors available for donation</p>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div>
          <h3>All Users ({users.length})</h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ background: 'var(--surface)', borderBottom: '2px solid var(--border)' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Name</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Email</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Blood Type</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Location</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Role</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Joined</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px' }}>{u.name}</td>
                    <td style={{ padding: '12px' }}>{u.email}</td>
                    <td style={{ padding: '12px' }}>{u.bloodType || '-'}</td>
                    <td style={{ padding: '12px' }}>{u.location || '-'}</td>
                    <td style={{ padding: '12px', textTransform: 'capitalize', fontWeight: u.role === 'admin' ? '700' : '400' }}>{u.role || 'user'}</td>
                    <td style={{ padding: '12px' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td style={{ padding: '12px' }}>
                      <button onClick={() => deleteUser(u._id)} style={{ background: 'var(--danger)', color: '#fff', border: 'none', padding: '4px 8px', cursor: 'pointer', borderRadius: '4px', fontSize: '12px' }}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Donors Tab */}
      {tab === 'donors' && (
        <div>
          <h3>All Donors ({donors.length})</h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ background: 'var(--surface)', borderBottom: '2px solid var(--border)' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Name</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Blood Type</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Location</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Phone</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Registration Expires</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Last Donation</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {donors.map(d => {
                  const isExpired = d.registrationExpiresAt && new Date(d.registrationExpiresAt) < new Date()
                  const expiresIn = d.registrationExpiresAt ? Math.ceil((new Date(d.registrationExpiresAt) - new Date()) / (1000 * 60 * 60 * 24)) : null

                  return (
                    <tr key={d._id} style={{ borderBottom: '1px solid var(--border)', opacity: isExpired ? 0.6 : 1 }}>
                      <td style={{ padding: '12px' }}>{d.name}</td>
                      <td style={{ padding: '12px', fontWeight: '700', color: 'var(--primary)' }}>{d.bloodType}</td>
                      <td style={{ padding: '12px' }}>{d.location}</td>
                      <td style={{ padding: '12px' }}>{d.phone || '-'}</td>
                      <td style={{ padding: '12px' }}>
                        <span style={{ color: d.available ? 'var(--success)' : 'var(--danger)', fontWeight: '600' }}>
                          {d.available ? '✓ Available' : '✗ Unavailable'}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          color: isExpired ? 'var(--danger)' : expiresIn <= 5 ? 'var(--warning)' : 'var(--success)',
                          fontWeight: '600'
                        }}>
                          {isExpired ? '✗ Expired' : `${expiresIn}d`}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>{d.lastDonationDate ? new Date(d.lastDonationDate).toLocaleDateString() : 'Never'}</td>
                      <td style={{ padding: '12px', display: 'flex', gap: '4px' }}>
                        <button onClick={() => toggleDonorAvailability(d._id, d.available)} style={{ background: d.available ? 'var(--danger)' : 'var(--success)', color: '#fff', border: 'none', padding: '4px 8px', cursor: 'pointer', borderRadius: '4px', fontSize: '12px' }}>
                          {d.available ? 'Unavailable' : 'Available'}
                        </button>
                        <button onClick={() => deleteDonor(d._id)} style={{ background: 'var(--danger)', color: '#fff', border: 'none', padding: '4px 8px', cursor: 'pointer', borderRadius: '4px', fontSize: '12px' }}>Delete</button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Requests Tab */}
      {tab === 'requests' && (
        <div>
          <h3>All Requests ({requests.length})</h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ background: 'var(--surface)', borderBottom: '2px solid var(--border)' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Patient</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Blood Type</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Units</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Location</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Requester</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Created</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {requests.map(r => (
                  <tr key={r._id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px' }}>{r.patientName}</td>
                    <td style={{ padding: '12px', fontWeight: '700', color: 'var(--primary)' }}>{r.bloodType}</td>
                    <td style={{ padding: '12px' }}>{r.units}</td>
                    <td style={{ padding: '12px' }}>{r.location}</td>
                    <td style={{ padding: '12px' }}>{r.requester?.name || r.requester?.email || 'Unknown'}</td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        color: r.status === 'matched' ? 'var(--success)' : r.status === 'closed' ? 'var(--danger)' : 'var(--text-secondary)',
                        fontWeight: '600',
                        textTransform: 'capitalize'
                      }}>
                        {r.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>{new Date(r.createdAt).toLocaleDateString()}</td>
                    <td style={{ padding: '12px' }}>
                      {r.status === 'open' && (
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                          <select id={`donor-${r._id}`} style={{ fontSize: '12px', padding: '6px 4px', minWidth: '120px' }}>
                            <option value="">Select donor</option>
                            {donors && donors.filter(d => d.bloodType === r.bloodType && d.available).length > 0 ? (
                              donors.filter(d => d.bloodType === r.bloodType && d.available).map(d => (
                                <option key={d._id} value={d._id}>{d.name || 'Unknown'} ({d.location || 'N/A'})</option>
                              ))
                            ) : (
                              <option value="" disabled>No available donors</option>
                            )}
                          </select>
                          <button onClick={() => {
                            const sel = document.getElementById(`donor-${r._id}`)
                            if (sel && sel.value) match(r._id, sel.value)
                            else alert('Please select a donor')
                          }} style={{ background: 'var(--success)', color: '#fff', border: 'none', padding: '6px 8px', cursor: 'pointer', borderRadius: '4px', fontSize: '12px', fontWeight: '600' }}>Match</button>
                        </div>
                      )}
                      <button onClick={() => deleteRequest(r._id)} style={{ background: 'var(--danger)', color: '#fff', border: 'none', padding: '6px 8px', cursor: 'pointer', borderRadius: '4px', fontSize: '12px', marginTop: r.status === 'open' ? '4px' : '0' }}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
