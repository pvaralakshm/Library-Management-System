import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, ChartNoAxesCombined, ChevronDown, CircleHelp, LayoutDashboard, LogOut, Menu, Search, Settings, Users, X } from 'lucide-react';
import { API_BASE_URL } from '../services/api';

const links = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Books', path: '/books', icon: BookOpen },
  { label: 'Students', path: '/students', icon: Users },
  { label: 'Circulation', path: '/circulation', icon: BookOpen },
  { label: 'Reports', path: '/reports', icon: ChartNoAxesCombined },
];
const titleByPath = { '/': 'Dashboard', '/books': 'Book collection', '/students': 'Students', '/circulation': 'Circulation', '/reports': 'Reports' };

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const logout = () => {
    const token = localStorage.getItem('library_token');
    localStorage.removeItem('library_token');
    navigate('/login');
    if (token) {
      fetch(`${API_BASE_URL}/auth/logout`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } })
        .catch((error) => console.error('Could not invalidate the server session during logout.', error));
    }
  };
  return (
    <div className="app-shell">
      {open && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand"><span className="brand-mark"><BookOpen size={20} /></span><span>bookwise<span className="brand-dot">.</span></span><button className="icon-btn sidebar-close" onClick={() => setOpen(false)} aria-label="Close menu"><X size={18} /></button></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav">
          {links.map(({ label, path, icon: Icon }) => <NavLink key={path} to={path} end={path === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={18} strokeWidth={1.8} /><span>{label}</span></NavLink>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="workspace-label">PREFERENCES</div>
          <button className="nav-link" onClick={() => window.alert('Settings are managed by your administrator.')}><Settings size={18} /><span>Settings</span></button>
          <button className="nav-link" onClick={() => window.alert('Contact your library administrator for support.')}><CircleHelp size={18} /><span>Help & support</span></button>
          <div className="plan-card"><div className="plan-icon"><BookOpen size={17} /></div><div><strong>Library workspace</strong><span>Manage your collection</span></div></div>
          <button className="profile-row" onClick={logout}><span className="avatar">A</span><span className="profile-text"><strong>Administrator</strong><small>Library admin</small></span><LogOut className="logout-icon" size={17} /><span className="profile-chevron"><ChevronDown size={16} /></span></button>
        </div>
      </aside>
      <main className="main-panel">
        <header className="topbar">
          <button className="icon-btn menu-toggle" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={21} /></button>
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>{titleByPath[location.pathname] || 'Dashboard'}</strong></div>
          <div className="topbar-actions"><div className="search-wrap"><Search size={17} /><input placeholder="Search anything..." aria-label="Search" /><kbd>⌘ K</kbd></div><span className="topbar-divider" /><span className="top-avatar">A</span></div>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}
