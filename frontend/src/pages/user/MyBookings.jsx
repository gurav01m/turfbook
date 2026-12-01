import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CalendarX } from 'lucide-react';
import api, { errMsg, inr, fmtDate, isoDate } from '../../api.js';
import { Empty, Loading, Modal, StarPick, Status } from '../../components/ui.jsx';

export default function MyBookings() {
  const { state } = useLocation();
  const [list, setList] = useState(null);
  const [tab, setTab] = useState('upcoming');
  const [msg, setMsg] = useState(state?.booked ? `Booked ${state.booked}` : '');
  const [error, setError] = useState('');
  const [review, setReview] = useState(null);

  const load = () => api.get('/user/bookings').then((r) => setList(r.data));
  useEffect(() => {
    load();
  }, []);

  const today = isoDate();
  const upcoming = (list || [])
    .filter((b) => b.status === 'confirmed' && b.date >= today)
    .sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot));
  const past = (list || []).filter((b) => !(b.status === 'confirmed' && b.date >= today));
  const shown = tab === 'upcoming' ? upcoming : past;

  const cancel = async (b) => {
    if (!window.confirm(`Cancel ${b.turf?.academyName} on ${fmtDate(b.date)} at ${b.slot}?`)) return;
    try {
      await api.patch(`/user/bookings/${b._id}/cancel`);
      setMsg('Booking cancelled');
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <div className="container-app page">
      <div className="page-head">
        <div>
          <h1 className="page-title">My bookings</h1>
          <p>Cancel upcoming games or review the ones you played</p>
        </div>
        <div className="seg">
          <button className={tab === 'upcoming' ? 'on' : ''} onClick={() => setTab('upcoming')}>
            Upcoming<span className="n">{upcoming.length}</span>
          </button>
          <button className={tab === 'past' ? 'on' : ''} onClick={() => setTab('past')}>
            Past and cancelled<span className="n">{past.length}</span>
          </button>
        </div>
      </div>
      {msg && <div className="alert alert-success">{msg}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="surface">
        {!list ? (
          <Loading />
        ) : shown.length === 0 ? (
          <Empty icon={CalendarX} title={tab === 'upcoming' ? 'No upcoming games' : 'Nothing here yet'}>
            <Link to="/turfs">Find a turf</Link> to book your next slot
          </Empty>
        ) : (
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Turf</th>
                  <th>Date</th>
                  <th>Slot</th>
                  <th className="r">Players</th>
                  <th className="r">Paid</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {shown.map((b) => (
                  <tr key={b._id}>
                    <td>
                      <Link to={`/turfs/${b.turf?._id}`} className="primary d-block">{b.turf?.academyName}</Link>
                      <span className="sub">{b.sport?.sportsName}, {b.turf?.location}</span>
                    </td>
                    <td>{fmtDate(b.date)}</td>
                    <td className="mono">{b.slot}</td>
                    <td className="r num">{b.persons}</td>
                    <td className="r num">
                      {inr(b.amount)}
                      <span className="sub d-block mono">card ··{b.cardLast4}</span>
                    </td>
                    <td><Status value={b.status} /></td>
                    <td className="r">
                      {tab === 'upcoming' && (
                        <button className="btn btn-danger-quiet btn-sm" onClick={() => cancel(b)}>Cancel</button>
                      )}
                      {tab === 'past' && b.status !== 'cancelled' && !b.reviewed && (
                        <button className="btn btn-quiet btn-sm" onClick={() => setReview({ booking: b, rating: 5, comment: '' })}>
                          Write a review
                        </button>
                      )}
                      {b.reviewed && <span className="small-meta">Reviewed</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {review && (
        <ReviewSheet
          review={review}
          setReview={setReview}
          onDone={() => {
            setReview(null);
            setMsg('Thanks, your review is live on the turf page');
            load();
          }}
        />
      )}
    </div>
  );
}

function ReviewSheet({ review, setReview, onDone }) {
  const [error, setError] = useState('');
  const save = async () => {
    try {
      await api.post('/user/feedback', { booking: review.booking._id, rating: review.rating, comment: review.comment });
      onDone();
    } catch (e) {
      setError(errMsg(e));
    }
  };
  return (
    <Modal
      title={`Review ${review.booking.turf?.academyName}`}
      onClose={() => setReview(null)}
      footer={
        <>
          <button className="btn btn-quiet" onClick={() => setReview(null)}>Cancel</button>
          <button className="btn btn-primary" disabled={!review.comment.trim()} onClick={save}>Post review</button>
        </>
      }
    >
      <div className="mb-3">
        <StarPick value={review.rating} onChange={(rating) => setReview({ ...review, rating })} />
      </div>
      <label className="form-label" htmlFor="c">What was it like</label>
      <textarea
        id="c"
        rows={4}
        className="form-control"
        placeholder="Surface, lights, parking, staff"
        value={review.comment}
        onChange={(e) => setReview({ ...review, comment: e.target.value })}
      />
      {error && <div className="alert alert-danger mt-3 mb-0">{error}</div>}
    </Modal>
  );
}
