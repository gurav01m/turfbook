import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck } from 'lucide-react';
import api, { inr, fmtDate, isoDate } from '../../api.js';
import { useAuth } from '../../auth.jsx';
import { Empty, Loading } from '../../components/ui.jsx';
import RevenueChart from '../../components/RevenueChart.jsx';
import { CountUp, useEnter } from '../../motion.jsx';

export default function OwnerHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState(null);
  const [daily, setDaily] = useState(null);
  const statsRef = useEnter([!!(stats && bookings && daily)]);

  useEffect(() => {
    api.get('/owner/stats').then((r) => setStats(r.data));
    api.get('/owner/stats/daily', { params: { days: 30 } }).then((r) => setDaily(r.data));
    api.get('/owner/bookings').then((r) => setBookings(r.data));
  }, []);

  if (!stats || !bookings || !daily) return <Loading />;
  const today = isoDate();
  const upcoming = bookings
    .filter((b) => b.status === 'confirmed' && b.date >= today)
    .sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot))
    .slice(0, 8);
  const change = daily.previousTotal ? Math.round(((daily.total - daily.previousTotal) / daily.previousTotal) * 100) : null;

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Overview</h1>
          <p>{user.businessName || user.name}{user.verified ? '' : ', the admin has not verified your account yet'}</p>
        </div>
        <Link to="/owner/turfs?new=1" className="btn btn-primary">Post a turf</Link>
      </div>

      <div className="stats" ref={statsRef}>
        <div className="surface stat">
          <div className="label">Revenue from bookings</div>
          <div className="value"><CountUp value={stats.revenue} format={inr} /></div>
          <div className="sub">all time, excluding cancellations</div>
        </div>
        <div className="surface stat">
          <div className="label">Bookings</div>
          <div className="value"><CountUp value={stats.bookings} /></div>
          <div className="sub">{upcoming.length} upcoming</div>
        </div>
        <div className="surface stat">
          <div className="label">Turfs</div>
          <div className="value"><CountUp value={stats.turfs} /></div>
          <div className="sub">{stats.pending ? `${stats.pending} waiting for review` : 'all reviewed'}</div>
        </div>
        <div className="surface stat">
          <div className="label">Average rating</div>
          <div className="value">{stats.rating ?? 'None'}</div>
          <div className="sub">from {stats.reviews} {stats.reviews === 1 ? 'review' : 'reviews'}</div>
        </div>
      </div>

      <section className="surface chart-panel">
        <div className="chart-head">
          <div>
            <div className="label">Revenue, last 30 days</div>
            <div className="big"><CountUp value={daily.total} format={inr} /></div>
            <div className="delta">
              {change === null ? (
                'No bookings in the 30 days before'
              ) : (
                <>
                  <span className={change >= 0 ? 'up' : 'down'}>{change >= 0 ? '+' : ''}{change}%</span> vs previous 30 days ({inr(daily.previousTotal)})
                </>
              )}
            </div>
          </div>
          <div className="small-meta">{daily.days.reduce((a, d) => a + d.bookings, 0)} bookings played or confirmed</div>
        </div>
        <RevenueChart days={daily.days} />
      </section>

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
