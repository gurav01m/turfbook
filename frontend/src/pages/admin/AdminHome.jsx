import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api.js';
import { Loading } from '../../components/ui.jsx';
import { TurfReviewList } from './AdminTurfs.jsx';

export default function AdminHome() {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    api.get('/admin/stats').then((r) => setStats(r.data));
  }, []);
  if (!stats) return <Loading />;

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Overview</h1>
          <p>{stats.pending ? `${stats.pending} ${stats.pending === 1 ? 'turf is' : 'turfs are'} waiting for your review` : 'No turfs waiting for review'}</p>
        </div>
      </div>
      <div className="stats">
        <Link to="/admin/turfs" className="surface stat" style={{ color: 'inherit', textDecoration: 'none' }}>
          <div className="label">Waiting for review</div>
          <div className="value" style={{ color: stats.pending ? 'var(--accent-ink)' : undefined }}>{stats.pending}</div>
          <div className="sub">{stats.approved} turfs live</div>
        </Link>
        <Link to="/admin/users" className="surface stat" style={{ color: 'inherit', textDecoration: 'none' }}>
          <div className="label">Players</div>
          <div className="value">{stats.users}</div>
          <div className="sub">registered accounts</div>
        </Link>
        <Link to="/admin/owners" className="surface stat" style={{ color: 'inherit', textDecoration: 'none' }}>
          <div className="label">Turf owners</div>
          <div className="value">{stats.owners}</div>
          <div className="sub">registered accounts</div>
        </Link>
        <div className="surface stat">
          <div className="label">Bookings</div>
          <div className="value">{stats.bookings}</div>
          <div className="sub">excluding cancellations</div>
        </div>
      </div>
      <h2 className="section-title">Review queue</h2>
      <TurfReviewList status="pending" compact />
    </>
  );
}
