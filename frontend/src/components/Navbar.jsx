import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import iconHamburger from '../assets/icon-hamburger.svg'
import logoItNav from '../assets/logo-it-nav.svg'
import { useApp } from '../context/appContext'
import '../css/Navbar.css'

/**
 * Top navigation bar matching the Figma desktop & mobile header designs.
 */
export function Navbar() {
  const { isLoggedIn, logout } = useApp()
  const [menuOpen, setMenuOpen] = useState(false)
  const navRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!menuOpen) return
    const handleClickOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [menuOpen])

  const handleLogout = async () => {
    await logout()
    setMenuOpen(false)
    navigate('/')
  }

  const getLinkClass = ({ isActive }) =>
    isActive ? 'navbar-link is-active' : 'navbar-link'

  const getMobileClass = ({ isActive }) =>
    isActive ? 'navbar-mobile-item is-active' : 'navbar-mobile-item'

  return (
    <header className="site-header" ref={navRef}>
      <nav className="navbar" aria-label="Main navigation">
        <Link to="/" className="navbar-brand" aria-label="Vlog IT Home">
          <span>Vlog</span>
          <img src={logoItNav} alt="" className="navbar-brand-logo" />
        </Link>

        <div className="navbar-links">
          <NavLink to="/vlogs" className={getLinkClass}>
            Search
          </NavLink>
          {isLoggedIn ? (
            <>
              <NavLink to="/profile" className={getLinkClass}>
                Profil
              </NavLink>
              <button
                type="button"
                className="navbar-link"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={getLinkClass}>
                Login
              </NavLink>
              <NavLink to="/register" className={getLinkClass}>
                Register
              </NavLink>
            </>
          )}
        </div>

        <button
          type="button"
          className="navbar-hamburger"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <img src={iconHamburger} alt="" />
        </button>

        {menuOpen && (
          <div className="navbar-mobile-menu" role="menu">
            {isLoggedIn ? (
              <>
                <NavLink
                  to="/profile"
                  className={getMobileClass}
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                >
                  Profil
                </NavLink>
                <NavLink
                  to="/vlogs"
                  className={getMobileClass}
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                >
                  Search
                </NavLink>
                <button
                  type="button"
                  className="navbar-mobile-item"
                  role="menuitem"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  className={getMobileClass}
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                >
                  Login
                </NavLink>
                <NavLink
                  to="/register"
                  className={getMobileClass}
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                >
                  Register
                </NavLink>
                <NavLink
                  to="/vlogs"
                  className={getMobileClass}
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                >
                  Search
                </NavLink>
              </>
            )}
          </div>
        )}
      </nav>
    </header>
  )
}
