import { Link, NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, FolderOpen, Heart } from 'lucide-react'
import { useAuth } from '../../auth/AuthContext.jsx'

export default function Sidebar() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="sidebar">
      <Link to="/dashboard" className="sidebar-brand">
        cologger.
      </Link>

      <nav className="sidebar-nav" aria-label="Main">
        <NavLink to="/dashboard">
          <LayoutDashboard size={18} strokeWidth={1} />
          Dashboard 
        </NavLink>
        <NavLink to="/collections">
          <FolderOpen size={18} strokeWidth={1} />
          Collections
        </NavLink>
        <NavLink to="/favorites">
          <Heart size={18} strokeWidth={1} />
          Favorites
        </NavLink>
      </nav>

      <button type="button" className="logout-button" onClick={handleLogout}>
        Logout
      </button>
    </aside>
  )
}