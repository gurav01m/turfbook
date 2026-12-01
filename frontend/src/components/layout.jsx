import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutGrid, MapPin, Volleyball, CalendarCheck, MessageSquare, UserRound, LogOut,
  ShieldCheck, Users, Briefcase,
} from 'lucide-react';
import { useAuth, homeFor } from '../auth.jsx';
import { BrandMark, ICON } from './ui.jsx';
import DotField from './DotField.jsx';
import { useSmoothScroll } from '../scroll.js';

export function TopNav() {
  const { user, signOut } = useAuth();
  const nav = useNavigate();
  return (
    <header className="topnav">
      <div className="container-app inner">
        <Link to="/" className="brand">
          <BrandMark /> TurfBook
        </Link>
        <nav className="navlinks">
          <NavLink to="/turfs">Find a turf</NavLink>
          {user?.role === 'user' && <NavLink to="/my-bookings">My bookings</NavLink>}
          {user?.role === 'user' && <NavLink to="/profile">Profile</NavLink>}
          {user && user.role !== 'user' && <NavLink to={homeFor(user.role)}>Dashboard</NavLink>}
        </nav>
        <div className="nav-right">
          {user ? (
            <>
              <span className="nav-user d-none d-md-inline">{user.name}</span>
              <button
                className="btn btn-quiet btn-sm"
                onClick={() => {
                  signOut();
                  nav('/');
                }}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-user">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteLayout() {
  const { pathname } = useLocation();
  useSmoothScroll();
  // start each page at the top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <>
      {pathname !== '/' && <DotField mode="ambient" className="ambient" />}
      <TopNav />
      <Outlet />
      <footer className="footer">
        <div className="container-app d-flex justify-content-between flex-wrap gap-2">
          <span>TurfBook, turf booking for players and turf owners</span>
          <span>
            Own a turf? <Link to="/register?role=owner">List it here</Link>
          </span>
        </div>
      </footer>
    </>
  );
}

const MENUS = {
  owner: [
    { to: '/owner', label: 'Overview', icon: LayoutGrid, end: true },
    { to: '/owner/turfs', label: 'My turfs', icon: MapPin },
    { to: '/owner/sports', label: 'Sports and pricing', icon: Volleyball },
    { to: '/owner/bookings', label: 'Bookings', icon: CalendarCheck },
    { to: '/owner/feedback', label: 'Feedback', icon: MessageSquare },
    { to: '/owner/profile', label: 'My profile', icon: UserRound },
  ],
  admin: [
    { to: '/admin', label: 'Overview', icon: LayoutGrid, end: true },
    { to: '/admin/turfs', label: 'Turf approvals', icon: ShieldCheck },
    { to: '/admin/users', label: 'Players', icon: Users },
    { to: '/admin/owners', label: 'Turf owners', icon: Briefcase },
  ],
};

export function DashLayout({ role }) {
  const { user, signOut } = useAuth();
  const nav = useNavigate();
  return (
    <div className="shell">
      <DotField mode="ambient" className="ambient" />
      <aside className="sidebar">
        <Link to="/" className="brand">
          <BrandMark /> TurfBook
        </Link>
        <div className="side-label">{role === 'admin' ? 'Admin' : user?.businessName || 'Turf owner'}</div>
        <nav className="side-nav">
          {MENUS[role].map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}>
              <Icon {...ICON} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="side-foot">
          <div className="who-block mb-2">
            <div className="who">{user?.name}</div>
            <div className="muted">{user?.email}</div>
          </div>
          <button
            className="btn btn-quiet btn-sm"
            onClick={() => {
              signOut();
              nav('/');
            }}
          >
            <LogOut {...ICON} /> Log out
          </button>
        </div>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
