import React, { useEffect, useState } from 'react'
import { Routes, Route, NavLink, Link } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'
import Donors from './pages/Donors'
import RegisterDonor from './pages/RegisterDonor'
import RequestCreate from './pages/RequestCreate'
import History from './pages/History'
import AllRequests from './pages/AllRequests'
import Admin from './pages/Admin'
import Profile from './pages/Profile'

export default function App(){
  const [user, setUser] = useState(null)

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) {
      try {
        setUser(JSON.parse(userData))
      } catch (e) {
        setUser(null)
      }
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    window.location.href = '/login'
  }

  return (
    <div>
      <header className="app-header">
        <div className="container topbar">
          <Link to="/" className="brand">
            <div className="logo">🩸</div>
            <div>
              <div className="site-title">LifeDrop</div>
              <div style={{ fontSize: 12, color: 'rgba(255, 255, 255, 0.6)', fontWeight: '500' }}>Find donors & manage requests</div>
            </div>
          </Link>
          <nav className="nav-links">
            <NavLink to="/">Home</NavLink>
            <NavLink to="/donors">Donors</NavLink>
            {user && <NavLink to="/become-donor">Become Donor</NavLink>}
            {user && <NavLink to="/request">Request</NavLink>}
            {user && <NavLink to="/history">My Requests</NavLink>}
            <NavLink to="/all-requests">All Requests</NavLink>
            {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
            {!user && <NavLink to="/login">Login</NavLink>}
            {!user && <NavLink to="/register">Register</NavLink>}
            {user && <NavLink to="/profile">Profile</NavLink>}
          </nav>
        </div>
      </header>

      <main className="container main">
        <Routes>
          <Route path="/" element={<Home/>} />
          <Route path="/donors" element={<Donors/>} />
          <Route path="/become-donor" element={<RegisterDonor/>} />
          <Route path="/request" element={<RequestCreate/>} />
          <Route path="/history" element={<History/>} />
          <Route path="/all-requests" element={<AllRequests/>} />
          <Route path="/admin" element={<Admin/>} />
          <Route path="/login" element={<Login/>} />
          <Route path="/register" element={<Register/>} />
          <Route path="/profile" element={<Profile/>} />
        </Routes>
      </main>
    </div>
  )
}
