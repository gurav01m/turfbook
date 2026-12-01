import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck } from 'lucide-react';
import api, { inr, fmtDate, isoDate } from '../../api.js';
import { useAuth } from '../../auth.jsx';
import { Empty, Loading } from '../../components/ui.jsx';

export default function OwnerHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState(null);

  useEffect(() => {
    api.get('/owner/stats').then((r) => setStats(r.data));
    api.get('/owner/bookings').then((r) => setBookings(r.data));
  }, []);

  if (!stats || !bookings) return <Loading />;
  const today = isoDate();
  const upcoming = bookings
    .filter((b) => b.status === 'confirmed' && b.date >= today)
    .sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot))
    .slice(0, 8);

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Overview</h1>
          <p>{user.businessName || user.name}{user.verified ? '' : ', the admin has not verified your account yet'}</p>
        </div>
        <Link to="/owner/turfs?new=1" className="btn btn-primary">Post a turf</Link>
      </div>

      <div className="stats">
        <div className="surface stat">
          <div className="label">Revenue from bookings</div>
          <div className="value">{inr(stats.revenue)}</div>
          <div className="sub">all time, excluding cancellations</div>
        </div>
        <div className="surface stat">
          <div className="label">Bookings</div>
          <div className="value">{stats.bookings}</div>
          <div className="sub">{upcoming.length} upcoming</div>
        </div>
        <div className="surface stat">
          <div className="label">Turfs</div>
          <div className="value">{stats.turfs}</div>
          <div className="sub">{stats.pending ? `${stats.pending} waiting for review` : 'all reviewed'}</div>
        </div>
        <div className="surface stat">
          <div className="label">Average rating</div>
          <div className="value">{stats.rating ?? 'None'}</div>
          <div className="sub">from {stats.reviews} {stats.reviews === 1 ? 'review' : 'reviews'}</div>
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-baseline">
        <h2 className="section-title">Next games</h2>
        <Link to="/owner/bookings" className="small">All bookings</Link>
      </div>
      <div className="surface">
        {upcoming.length === 0 ? (
          <Empty icon={CalendarCheck} title="No upcoming bookings">New bookings show up here as players pay</Empty>
        ) : (
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr><th>When</th><th>Turf</th><th>Booked by</th><th className="r">Players</th><th className="r">Amount</th></tr>
              </thead>
              <tbody>
                {upcoming.map((b) => (
                  <tr key={b._id}>
                    <td><span className="primary">{fmtDate(b.date)}</span> <span className="mono text-2 ms-2">{b.slot}</span></td>
                    <td>{b.turf?.academyName}<span className="sub d-block">{b.sport?.sportsName}</span></td>
                    <td>{b.name}<span className="sub d-block mono">{b.mobile}</span></td>
                    <td className="r num">{b.persons}</td>
                    <td className="r num">{inr(b.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
