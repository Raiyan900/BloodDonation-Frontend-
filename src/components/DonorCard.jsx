import React from 'react'

export default function DonorCard({ donor }){
  const initials = donor.name ? donor.name.split(' ').map(s=>s[0]).slice(0,2).join('') : '?'
  const lastDonation = donor.lastDonationDate ? new Date(donor.lastDonationDate).toLocaleDateString() : 'Never'
  
  return (
    <article className="donor-card">
      <div className="donor-avatar">{donor.bloodType || initials}</div>
      <div className="donor-body">
        <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
          <div className="donor-name">{donor.name || 'Donor'}</div>
          <span className="badge">{donor.bloodType || '—'}</span>
        </div>
        <div className="donor-meta">
          <div>📍 {donor.location || 'Location not specified'}</div>
          <div>📞 {donor.phone || 'No phone'}</div>
          <div>💉 Last donation: {lastDonation}</div>
        </div>
        <div className="donor-footer">
          <span className={`donor-status ${donor.available ? 'available' : 'unavailable'}`}>
            {donor.available ? '✓ Available' : '✗ Not available'}
          </span>
        </div>
      </div>
    </article>
  )
}
