import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ShieldCheck, ChevronRight, Menu, Lock, Store, Landmark, ClipboardCheck, Phone, GraduationCap, Users } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const items = [
  { id: 'compliance', name: 'Compliance', icon: ShieldCheck },
  { id: 'security', name: 'Infosec', icon: Lock },
  { id: 'retail', name: 'Retail', icon: Store },
  { id: 'finance', name: 'Finance', icon: Landmark },
  { id: 'insurance', name: 'Insurance', icon: ClipboardCheck },
  { id: 'telecom', name: 'Telecom', icon: Phone },
  { id: 'edtech', name: 'EdTech', icon: GraduationCap }
];

export default function Sidebar() {
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { canViewDomain, isAdmin } = useAuth();
  const close = () => setIsMobileOpen(false);
  return <>
    <button className="mobile-sidebar-toggle" onClick={() => setIsMobileOpen(!isMobileOpen)} aria-label="Toggle navigation"><Menu size={24} /></button>
    <aside className={`sidebar ${isMobileOpen ? 'mobile-open' : ''}`}>
      <div className="sidebar-header"><Link to="/" className="brand-logo" onClick={close}>
        <img src="/logo.png" alt="SNS Square Logo" className="site-logo" style={{ maxHeight: '40px', width: 'auto' }} />
        <div className="brand-text"><h2>SNS Square</h2><span>Solution Hub</span></div>
      </Link></div>
      <nav className="sidebar-nav">
        <div className="nav-section"><h3 className="nav-heading">Platform</h3>
          <Link to="/" className={`nav-item ${location.pathname === '/' ? 'active' : ''}`} onClick={close}><LayoutDashboard size={20} /><span>Home</span></Link>
          {isAdmin && <Link to="/admin/users" className={`nav-item ${location.pathname === '/admin/users' ? 'active' : ''}`} onClick={close}><Users size={20} /><span>Users & Permissions</span></Link>}
        </div>
        <div className="nav-section"><h3 className="nav-heading">Solutions</h3>
          {items.filter(item => canViewDomain(item.id)).map(item => {
            const path = `/domain/${item.id}`;
            const active = location.pathname.startsWith(path);
            const Icon = item.icon;
            return <Link key={item.id} to={path} className={`nav-item ${active ? 'active' : ''}`} onClick={close}>
              <Icon size={20} /><span>{item.name}</span>{active && <ChevronRight size={16} className="ml-auto" />}
            </Link>;
          })}
        </div>
      </nav>
      <div className="sidebar-footer"><div className="version-info">v1.0.0</div></div>
    </aside>
    {isMobileOpen && <div className="sidebar-overlay" onClick={close} />}
  </>;
}
