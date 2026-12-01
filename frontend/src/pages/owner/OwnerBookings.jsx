import { useEffect, useState } from 'react';
import { CalendarCheck } from 'lucide-react';
import api, { errMsg, inr, fmtDate, isoDate } from '../../api.js';
import { Empty, Loading, Status } from '../../components/ui.jsx';

export default function OwnerBookings() {
  const [list, setList] = useState(null);
  const [tab, setTab] = useState('upcoming');
  const [error, setError] = useState('');

  const load = () => api.get('/owner/bookings').then((r) => setList(r.data));
  useEffect(() => {
    load();
  }, []);

  const today = isoDate();
  const groups = {
    upcoming: (list || []).filter((b) => b.status === 'confirmed' && b.date >= today).sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot)),
    past: (list || []).filter((b) => b.status !== 'cancelled' && !(b.status === 'confirmed' && b.date >= today)),
    cancelled: (list || []).filter((b) => b.status === 'cancelled'),
  };

  const setStatus = async (b, status) => {
    if (status === 'cancelled' && !window.confirm(`Cancel ${b.name}'s booking on ${fmtDate(b.date)} at ${b.slot}?`)) return;
    try {
      await api.patch(`/owner/bookings/${b._id}`, { status });
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Bookings</h1>
          <p>Mark games as played once they are over, or cancel a slot you cannot host</p>
        </div>
        <div className="seg">
          {[['upcoming', 'Upcoming'], ['past', 'Past'], ['cancelled', 'Cancelled']].map(([k, label]) => (
            <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
              {label}<span className="n">{groups[k].length}</span>
            </button>
          ))}
        </div>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="surface">
        {!list ? (
          <Loading />
        ) : groups[tab].length === 0 ? (
          <Empty icon={CalendarCheck} title="Nothing in this list" />
        ) : (
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr><th>When</th><th>Turf and sport</th><th>Booked by</th><th>Contact</th><th className="r">Players</th><th className="r">Amount</th><th>Status</th><th /></tr>
              </thead>
              <tbody>
                {groups[tab].map((b) => (
                  <tr key={b._id}>
                    <td className="text-nowrap"><span className="primary">{fmtDate(b.date)}</span><span className="sub d-block mono">{b.slot}</span></td>
                    <td>{b.turf?.academyName}<span className="sub d-block">{b.sport?.sportsName}</span></td>
                    <td>{b.name}<span className="sub d-block">{b.user?.email}</span></td>
                    <td><span className="mono">{b.mobile}</span><span className="sub d-block">{b.address}</span></td>
                    <td className="r num">{b.persons}</td>
                    <td className="r num">{inr(b.amount)}<span className="sub d-block mono">card ··{b.cardLast4}</span></td>
                    <td><Status value={b.status} /></td>
                    <td className="r text-nowrap">
                      {b.status === 'confirmed' && b.date <= today && (
                        <button className="btn btn-quiet btn-sm me-2" onClick={() => setStatus(b, 'completed')}>Mark played</button>
                      )}
                      {b.status === 'confirmed' && b.date >= today && (
                        <button className="btn btn-danger-quiet btn-sm" onClick={() => setStatus(b, 'cancelled')}>Cancel</button>
                      )}
                    </td>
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
