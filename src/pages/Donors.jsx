import React, { useEffect, useState } from 'react'
// import axios from 'axios'
import api from "../api"
import DonorCard from '../components/DonorCard'

export default function Donors(){
  const [filters, setFilters] = useState({ bloodType: '', location: '' })
  const [donors, setDonors] = useState([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [limit, setLimit] = useState(20)
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)

  const fetch = async (p = 1) => {
    setLoading(true)
    try{
      const q = new URLSearchParams()
      if (filters.bloodType) q.set('bloodType', filters.bloodType)
      if (filters.location) q.set('location', filters.location)
      q.set('page', p)
      q.set('limit', limit)
      // const res = await axios.get('http://localhost:5000/api/donors?' + q.toString())
       const res = await api.get('/api/donors?' + q.toString())
      setDonors(res.data.data || res.data)
      setTotal(res.data.total || 0)
      setPage(res.data.page || p)
      setMsg('')
    }catch(err){ 
      setMsg('Failed to load donors') 
    }finally{
      setLoading(false)
    }
  }

  useEffect(() => { 
    fetch(1) 
  }, [limit, filters])

  const handleFilterChange = (field, value) => {
    setFilters({...filters, [field]: value})
  }

  const handleSearch = () => {
    fetch(1)
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div className="stat-card" style={{ marginBottom: '24px', padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <span style={{ fontSize: '28px' }}>🔍</span>
          <h2 style={{ margin: 0 }}>Find Blood Donors</h2>
        </div>
        <p style={{ color: 'var(--text-secondary)', margin: '8px 0 0 0' }}>Search for available donors by blood type and location</p>
      </div>

      {/* Filters */}
      <div className="filters" style={{ 
        display: 'grid',
        gridTemplateColumns: '1fr 1fr auto auto',
        gap: '16px',
        alignItems: 'end'
      }}>
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>🩸 Blood Type</label>
          <select 
            value={filters.bloodType} 
            onChange={e=>handleFilterChange('bloodType', e.target.value)}
            style={{ margin: 0 }}
          >
            <option value="">All blood types</option>
            <option value="O+">O+ (Universal Donor)</option>
            <option value="O-">O-</option>
            <option value="A+">A+</option>
            <option value="A-">A-</option>
            <option value="B+">B+</option>
            <option value="B-">B-</option>
            <option value="AB+">AB+</option>
            <option value="AB-">AB-</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>📍 Location</label>
          <input 
            placeholder="Search by city" 
            value={filters.location} 
            onChange={e=>handleFilterChange('location', e.target.value)}
            style={{ margin: 0 }}
          />
        </div>

        <button 
          onClick={handleSearch}
          disabled={loading}
          style={{ margin: 0 }}
        >
          {loading ? '⏳ Searching...' : '🔎 Search'}
        </button>

        <button 
          onClick={() => {
            setFilters({ bloodType: '', location: '' })
          }}
          style={{
            background: 'transparent',
            color: 'var(--text-primary)',
            border: '2px solid var(--border)',
            boxShadow: 'none',
            margin: 0
          }}
        >
          ↻ Clear Filters
        </button>
      </div>

      {msg && <div style={{ background: '#f8d7da', color: '#721c24', padding: '12px 16px', borderRadius: '6px', marginBottom: '20px', border: '1px solid #f5c6cb' }}>{msg}</div>}
      
      {/* Donor Grid */}
      <div>
        {loading && (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
            <p>Loading donors...</p>
          </div>
        )}

        {!loading && donors.length > 0 && (
          <div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px', textTransform: 'uppercase', fontWeight: '600' }}>
              Found {total} donor{total !== 1 ? 's' : ''}
            </p>
            <div className="donor-list">
              {donors.map(d => <DonorCard key={d._id} donor={d} />)}
            </div>
          </div>
        )}

        {!loading && donors.length === 0 && (
          <div className="stat-card" style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>😶</div>
            <h3>No Donors Found</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Try adjusting your filters to find available donors
            </p>
            <button
              onClick={() => {
                setFilters({ bloodType: '', location: '' })
              }}
              style={{
                background: 'var(--primary)',
                color: '#fff',
                padding: '10px 20px',
                border: 'none',
                borderRadius: '4px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Pagination */}
      {total > limit && !loading && (
        <div className="pagination" style={{ marginTop: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
          <button 
            disabled={page<=1} 
            onClick={()=>{ const p = page-1; fetch(p); }}
            style={{
              padding: '10px 16px',
              border: '1px solid var(--border)',
              background: page <= 1 ? 'var(--surface)' : '#fff',
              borderRadius: '4px',
              cursor: page <= 1 ? 'not-allowed' : 'pointer',
              opacity: page <= 1 ? 0.5 : 1,
              fontWeight: '600'
            }}
          >
            ← Previous
          </button>
          <span style={{ color: 'var(--text-secondary)', fontWeight: '600', minWidth: '120px', textAlign: 'center' }}>
            Page {page} of {Math.ceil(total/limit)}
          </span>
          <button 
            disabled={page*limit>=total} 
            onClick={()=>{ const p = page+1; fetch(p); }}
            style={{
              padding: '10px 16px',
              border: '1px solid var(--border)',
              background: page*limit >= total ? 'var(--surface)' : '#fff',
              borderRadius: '4px',
              cursor: page*limit >= total ? 'not-allowed' : 'pointer',
              opacity: page*limit >= total ? 0.5 : 1,
              fontWeight: '600'
            }}
          >
            Next →
          </button>
          <select 
            value={limit} 
            onChange={e=>setLimit(Number(e.target.value))}
            style={{
              padding: '8px 12px',
              border: '1px solid var(--border)',
              borderRadius: '4px',
              fontSize: '14px',
              marginLeft: '12px',
              cursor: 'pointer'
            }}
          >
            <option value={10}>10 per page</option>
            <option value={20}>20 per page</option>
            <option value={50}>50 per page</option>
          </select>
        </div>
      )}
    </div>
  )
}
