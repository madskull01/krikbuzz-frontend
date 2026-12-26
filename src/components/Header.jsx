import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    setMenuOpen(false)
    navigate('/')
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link aria-label="Krikbuzz Live home" className="brand" onClick={closeMenu} to="/">
          <span aria-hidden="true" className="brand-mark">KB</span>
          <span>Krikbuzz</span>
          <span className="brand-live">LIVE</span>
        </Link>

        <nav aria-label="Main navigation" className={`main-nav${menuOpen ? ' is-open' : ''}`}>
          <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} end onClick={closeMenu} to="/">
            Live
          </NavLink>
          {user && (
            <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={closeMenu} to="/dashboard">
              Dashboard
            </NavLink>
          )}
          {user?.role === 'ADMIN' && (
            <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={closeMenu} to="/admin">
              Admin
            </NavLink>
          )}
        </nav>

        <div className="header-actions">
          {user ? (
            <>
              <span className="header-user">{user.name || user.email}</span>
              <button className="button button-quiet button-small" onClick={handleLogout} type="button">Sign out</button>
            </>
          ) : (
            <>
              <Link className="header-link" onClick={closeMenu} to="/login">Sign in</Link>
              <Link className="header-cta" onClick={closeMenu} to="/signup">Create account</Link>
            </>
          )}
          <button
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            {menuOpen ? '×' : '☰'}
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header
