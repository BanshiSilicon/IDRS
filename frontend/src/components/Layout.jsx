import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Search, ShieldCheck, Calendar,
  GraduationCap, TrendingUp, FileText, Layers, UserCog, LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/employees', icon: Users, label: 'Employees' },
  { to: '/search', icon: Search, label: 'Search & Retrieve' },
  { to: '/group-check', icon: ShieldCheck, label: 'Group Check' },
  { to: '/events', icon: Calendar, label: 'Events' },
  { to: '/training', icon: GraduationCap, label: 'Training' },
  { to: '/performance', icon: TrendingUp, label: 'Performance' },
  { to: '/documents', icon: FileText, label: 'Documents' },
  { to: '/groups', icon: Layers, label: 'Org Groups' },
  { to: '/users', icon: UserCog, label: 'User Management', adminOnly: true },
];

export default function Layout() {
  const { user, logout, hasPermission } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <h1>IDRS</h1>
          <p>Institutional Digital Records System</p>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item) => {
            if (item.adminOnly && !hasPermission('manage_users')) return null;
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
        <div className="sidebar-footer">
          <div style={{ marginBottom: '0.5rem' }}>
            <strong>{user?.full_name}</strong>
            <div style={{ opacity: 0.7, textTransform: 'capitalize' }}>{user?.role?.replace('_', ' ')}</div>
          </div>
          <button className="btn btn-sm" style={{ background: 'rgba(255,255,255,0.15)', color: 'white', width: '100%' }} onClick={handleLogout}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
