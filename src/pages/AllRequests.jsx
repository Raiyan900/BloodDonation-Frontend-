import React, { useEffect, useState } from 'react'
// import axios from 'axios'
import api from "../api"

export default function AllRequests(){
  const [requests, setRequests] = useState([])
  const [donors, setDonors] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    bloodType: '',
    status: '',
    location: ''
  })
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 })
  const [msg, setMsg] = useState('')
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  const bloodTypes = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-']
  const statuses = ['open', 'matched', 'closed']

  const fetchRequests = async (pageNum = 1) => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: pageNum,
        limit: pagination.limit
      })
      // When filtering by "matched" status, don't ask the server for status=matched
      // because matched calculation is performed client-side using donors data.
      if (filters.bloodType) params.append('bloodType', filters.bloodType)
      if (filters.status && filters.status !== 'matched') params.append('status', filters.status)
      if (filters.location) params.append('location', filters.location)

      // const res = await axios.get(`http://localhost:5000/api/requests?${params}`)
      const res = await api.get(`/api/requests?${params}`)
      let reqs = res.data.data || []

      // Attach matchedDonors computed from local donors cache
      if (donors && donors.length > 0) {
        reqs = reqs.map(r => {
          const matched = donors.filter(d => {
            if (!d.bloodType) return false
            if (d.bloodType !== r.bloodType) return false
            if (filters.location) {
              // if a location filter is set, ensure donor location matches the requested location text
              return d.location && d.location.toLowerCase().includes(filters.location.toLowerCase())
            }
            return true
          })
          return { ...r, matchedDonors: matched }
        })
      }

      // If user requested only matched requests, filter client-side by matchedDonors
      let finalReqs = reqs
      if (filters.status) {
        if (filters.status === 'matched') {
          finalReqs = reqs.filter(r => r.matchedDonors && r.matchedDonors.length > 0)
        } else {
          finalReqs = reqs.filter(r => r.status === filters.status)
        }
      }

      setRequests(finalReqs)
      // Use server pagination when no client-side status filtering; otherwise compute total locally
      setPagination(prev => ({
        ...prev,
        page: filters.status === 'matched' ? 1 : (res.data.page || pageNum),
        total: filters.status === 'matched' ? finalReqs.length : (res.data.total || finalReqs.length)
      }))
      setMsg('')
    } catch (err) {
      setMsg('Failed to load requests')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // ensure donors are loaded first, then requests so we can compute matches client-side
    const init = async () => {
      try {
        // const dres = await axios.get('http://localhost:5000/api/donors?limit=1000')
        const dres = await api.get('/api/donors?limit=1000')
        const allDonors = dres.data.data || dres.data || []
        setDonors(allDonors)
      } catch (err) {
        console.error('Failed to load donors for matching', err)
      }
      await fetchRequests(1)
    }
    init()
  }, [filters])

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const clearFilters = () => {
    setFilters({ bloodType: '', status: '', location: '' })
  }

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
      default: return '?'
    }
  }

  const isUrgent = (createdAt) => {
    return new Date(createdAt).getTime() > Date.now() - 24*60*60*1000
  }

  const totalPages = Math.ceil(pagination.total / pagination.limit)

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
      <h1 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '24px', color: 'var(--text-primary)' }}>
        🩸 All Blood Requests
      </h1>

      {msg && (
        <div style={{
          background: 'rgba(220, 20, 60, 0.1)',
          border: '1px solid var(--primary)',
          color: 'var(--primary)',
          padding: '12px 16px',
          borderRadius: '4px',
          marginBottom: '20px'
        }}>
          {msg}
        </div>
      )}

      {/* Filters */}
      <div className="stat-card" style={{ padding: '20px', marginBottom: '24px' }}>
        <h3 style={{ margin: '0 0 16px 0', fontSize: '14px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
          Filters
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', marginBottom: '12px' }}>
          <div>
            <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
              Blood Type
            </label>
            <select 
              value={filters.bloodType}
              onChange={(e) => handleFilterChange('bloodType', e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid var(--text-secondary)',
                borderRadius: '4px',
                background: 'var(--background)',
                color: 'var(--text-primary)',
                fontSize: '13px'
              }}
            >
              <option value="">All Blood Types</option>
              {bloodTypes.map(bt => (
                <option key={bt} value={bt}>{bt}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
              Status
            </label>
            <select 
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid var(--text-secondary)',
                borderRadius: '4px',
                background: 'var(--background)',
                color: 'var(--text-primary)',
                fontSize: '13px'
              }}
            >
              <option value="">All Status</option>
              {statuses.map(s => (
                <option key={s} value={s} style={{ textTransform: 'capitalize' }}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
              Location
            </label>
            <input 
              type="text"
              value={filters.location}
              onChange={(e) => handleFilterChange('location', e.target.value)}
              placeholder="Search location..."
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid var(--text-secondary)',
                borderRadius: '4px',
                background: 'var(--background)',
                color: 'var(--text-primary)',
                fontSize: '13px'
              }}
            />
          </div>
        </div>

        <button 
          onClick={clearFilters}
          style={{
            padding: '8px 16px',
            background: 'var(--surface)',
            color: 'var(--primary)',
            border: '1px solid var(--primary)',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '13px'
          }}
        >
          Clear Filters
        </button>
      </div>

      {/* Results Count */}
      <div style={{ marginBottom: '16px', fontSize: '13px', color: 'var(--text-secondary)' }}>
        Found <strong>{pagination.total}</strong> request{pagination.total !== 1 ? 's' : ''}
      </div>

      {/* Loading State */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: '36px', marginBottom: '16px' }}>⏳</div>
          <p style={{ color: 'var(--text-secondary)' }}>Loading blood requests...</p>
        </div>
      ) : requests.length === 0 ? (
        <div className="stat-card" style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
          <h3>No Requests Found</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>Try adjusting your filters</p>
          <button 
            onClick={clearFilters}
            style={{
              display: 'inline-block',
              background: 'var(--primary)',
              color: '#fff',
              padding: '10px 24px',
              borderRadius: '4px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div>
          {/* Requests Grid */}
          <div style={{ display: 'grid', gap: '12px', marginBottom: '24px' }}>
            {requests.map(req => (
              <div key={req._id} className="stat-card" style={{
                padding: '16px',
                borderLeft: `4px solid ${getStatusColor(req.status)}`,
                opacity: req.status === 'closed' ? 0.7 : 1
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '16px' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                      <span style={{ fontSize: '24px', fontWeight: '800', color: 'var(--primary)' }}>
                        {req.bloodType}
                      </span>
                      {isUrgent(req.createdAt) && (
                        <span style={{
                          background: 'var(--primary)',
                          color: '#fff',
                          padding: '4px 8px',
                          borderRadius: '3px',
                          fontSize: '11px',
                          fontWeight: '700'
                        }}>
                          🔴 URGENT
                        </span>
                      )}
                      <span style={{
                        background: 'var(--surface)',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        color: 'var(--text-secondary)'
                      }}>
                        Patient: {req.patientName || 'Anonymous'}
                      </span>
                    </div>

                    <p style={{ margin: '8px 0', color: 'var(--text-secondary)' }}>
                      📍 {req.location} • 📦 {req.units} unit{req.units > 1 ? 's' : ''}
                    </p>

                    {req.note && (
                      <p style={{ margin: '8px 0', fontSize: '13px', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                        Note: {req.note}
                      </p>
                    )}

                    {req.matchedDonors && req.matchedDonors.length > 0 && (
                      <div style={{ marginTop: '10px', padding: '10px', background: 'var(--surface)', borderRadius: '4px' }}>
                        <p style={{ margin: '0 0 8px 0', fontSize: '13px', fontWeight: '600', color: 'var(--success)' }}>
                          ✓ {req.matchedDonors.length} donor{req.matchedDonors.length !== 1 ? 's' : ''} matched
                        </p>
                        {req.matchedDonors.slice(0, 3).map((donor, idx) => (
                          <div key={idx} style={{
                            padding: '6px',
                            background: '#fff',
                            borderLeft: '2px solid var(--success)',
                            borderRadius: '2px',
                            fontSize: '12px',
                            marginBottom: '4px'
                          }}>
                            <p style={{ margin: 0, fontWeight: '600', color: 'var(--primary)' }}>
                              {donor.name}
                            </p>
                            <p style={{ margin: '2px 0 0 0', color: 'var(--text-secondary)', fontSize: '11px' }}>
                              📍 {donor.location} • 🩸 {donor.bloodType}
                            </p>
                          </div>
                        ))}
                        {req.matchedDonors.length > 3 && (
                          <p style={{ margin: '4px 0 0 0', fontSize: '11px', color: 'var(--text-secondary)' }}>
                            +{req.matchedDonors.length - 3} more donor{req.matchedDonors.length - 3 !== 1 ? 's' : ''}
                          </p>
                        )}
                      </div>
                    )}

                    <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: 'var(--text-secondary)' }}>
                      Posted: {new Date(req.createdAt).toLocaleDateString()} • By: {req.requester?.name || 'Anonymous'}
                    </p>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{
                      color: getStatusColor(req.status),
                      fontWeight: '600',
                      padding: '8px 12px',
                      background: 'var(--surface)',
                      borderRadius: '4px',
                      whiteSpace: 'nowrap',
                      fontSize: '13px'
                    }}>
                      {getStatusIcon(req.status)} {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{
              display: 'flex',
              gap: '8px',
              justifyContent: 'center',
              alignItems: 'center',
              padding: '20px 0'
            }}>
              <button
                onClick={() => fetchRequests(Math.max(1, pagination.page - 1))}
                disabled={pagination.page === 1}
                style={{
                  padding: '8px 12px',
                  background: pagination.page === 1 ? 'var(--surface)' : 'var(--primary)',
                  color: pagination.page === 1 ? 'var(--text-secondary)' : '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: pagination.page === 1 ? 'default' : 'pointer',
                  fontWeight: '600'
                }}
              >
                ← Previous
              </button>

              <div style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                Page {pagination.page} of {totalPages}
              </div>

              <button
                onClick={() => fetchRequests(Math.min(totalPages, pagination.page + 1))}
                disabled={pagination.page === totalPages}
                style={{
                  padding: '8px 12px',
                  background: pagination.page === totalPages ? 'var(--surface)' : 'var(--primary)',
                  color: pagination.page === totalPages ? 'var(--text-secondary)' : '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: pagination.page === totalPages ? 'default' : 'pointer',
                  fontWeight: '600'
                }}
              >
                Next →
              </button>
            </div>
          )}
        </div>
      )}

      {user && (
        <div style={{ marginTop: '32px', padding: '24px', background: 'var(--surface)', borderRadius: '8px', border: '2px solid var(--primary)' }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: '16px', fontWeight: '700' }}>Need Blood?</h3>
          <p style={{ margin: '0 0 16px 0', color: 'var(--text-secondary)' }}>Create a blood request to find compatible donors in your area</p>
          <a href="/request" style={{
            display: 'inline-block',
            background: 'var(--primary)',
            color: '#fff',
            padding: '10px 24px',
            borderRadius: '4px',
            textDecoration: 'none',
            fontWeight: '600'
          }}>
            Create Request
          </a>
        </div>
      )}
    </div>
  )
}
