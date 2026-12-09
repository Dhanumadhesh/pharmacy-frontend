import { Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Plus, X } from 'lucide-react';
import { navigation } from '../routes/navigation.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';
import { useCurrentUser } from '../hooks/useCurrentUser.js';
import { LoadingState } from '../components/common/States.jsx';
import ErrorBoundary from '../components/common/ErrorBoundary.jsx';

export default function AppLayout() {
  const { role, signOut } = useAuth();
  const { notifications, readNotifications, settings } = useData();
  const user = useCurrentUser();
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const unread = notifications.filter((n) => !readNotifications.includes(n.id)).length;

  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className={`shell ${collapsed ? 'collapsed' : ''} ${open ? 'nav-open' : ''}`}>
      <aside className="sidebar">
        <div className="brand">
          <span className="logo"><Plus size={18} strokeWidth={3.5} /></span>
          <span className="label"><b>MediTrack</b><small>{settings.pharmacyName}</small></span>
          <button className="icon-btn mobile-only" aria-label="Close menu" onClick={() => setOpen(false)}><X size={18} /></button>
        </div>
        <nav aria-label="Main">
          {navigation[role].map((g) => (
            <div key={g.group}>
              <p className="nav-group label">{g.group}</p>
              {g.items.map(([to, text, Icon]) => (
                <NavLink key={to} to={to} end={to === '/admin' || to === '/staff'} title={text} aria-label={text}>
                  <Icon size={18} /><span className="label">{text}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <button className="collapse-btn desktop-only" onClick={() => setCollapsed((c) => !c)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}<span className="label">Collapse</span>
        </button>
      </aside>
      <div className="backdrop" onClick={() => setOpen(false)} />
      <div className="main">
        <header className="topbar">
          <button className="icon-btn mobile-only" aria-label="Open menu" onClick={() => setOpen(true)}><Menu size={20} /></button>
          <span className="demo-tag">Connected to pharmacy API</span>
          <div className="spacer" />
          {role === 'ADMIN' && (
            <Link to="/admin/notifications" className="icon-btn bell" aria-label={`Alerts, ${unread} unread`}>
              <Bell size={19} />{unread > 0 && <span>{unread}</span>}
            </Link>
          )}
          <div className="user">
            <span className="avatar">{user.name.split(' ').map((p) => p[0]).join('')}</span>
            <span className="user-text"><b>{user.name}</b><small>{role === 'ADMIN' ? 'Admin · Owner' : `Staff · ${user.designation}`}</small></span>
          </div>
          <button className="icon-btn" aria-label="Log out" title="Log out" onClick={() => { signOut(); navigate('/login'); }}><LogOut size={18} /></button>
        </header>
        <main className="content"><ErrorBoundary key={pathname}><Suspense fallback={<LoadingState />}><Outlet /></Suspense></ErrorBoundary></main>
      </div>
    </div>
  );
}
