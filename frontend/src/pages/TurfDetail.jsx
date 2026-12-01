import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import api, { errMsg, inr, fmtDate, isoDate } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Pitch, Stars, Empty, Loading } from '../components/ui.jsx';
import { pop, useEnter } from '../motion.jsx';
import { gsap, useGSAP } from '../scroll.js';

export default function TurfDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [turf, setTurf] = useState(null);
  const [error, setError] = useState('');
  const [sportId, setSportId] = useState('');
  const [date, setDate] = useState(isoDate());
  const [avail, setAvail] = useState(null);
  const [slot, setSlot] = useState('');
  const boardRef = useEnter([avail]);
  const pageRef = useRef(null);

  // the pitch drifts slower than the page, sections rise as they arrive
  useGSAP(
    () => {
      if (!turf) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.detail-head > *', { y: 60, opacity: 0, duration: 1, stagger: 0.12, ease: 'expo.out' });
        gsap.to('.detail-head .pitch-card svg', {
          yPercent: 18, scale: 1.12, ease: 'none',
          scrollTrigger: { trigger: '.detail-head', start: 'top top', end: 'bottom top', scrub: 0.5 },
        });
        gsap.utils.toArray('.detail-cols > div > *, .review').forEach((el) =>
          gsap.from(el, { y: 50, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%' } })
        );
      });
      return () => mm.revert();
    },
    { scope: pageRef, dependencies: [!!turf] }
  );

  useEffect(() => {
    api
      .get(`/turfs/${id}`)
      .then((r) => {
        setTurf(r.data);
        setSportId(r.data.sports[0]?._id || '');
        const opens = r.data.date.slice(0, 10);
        if (opens > isoDate()) setDate(opens);
      })
      .catch((e) => setError(errMsg(e)));
  }, [id]);

  useEffect(() => {
    if (!sportId || !date) return;
    setAvail(null);
    setSlot('');
    api.get(`/turfs/${id}/availability`, { params: { sport: sportId, date } }).then((r) => setAvail(r.data));
  }, [id, sportId, date]);

  if (error) return <div className="container-app page"><div className="alert alert-danger">{error}</div></div>;
  if (!turf) return <Loading />;

  const sport = turf.sports.find((s) => s._id === sportId);
  const avg = turf.feedback.length ? turf.feedback.reduce((a, f) => a + f.rating, 0) / turf.feedback.length : 0;
  const now = new Date();
  const pastSlot = (s) => date === isoDate() && s <= `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const minDate = [isoDate(), turf.date.slice(0, 10)].sort().pop();

  const book = () => {
    const target = `/book/${turf._id}/${sportId}?date=${date}&slot=${slot}`;
    if (!user) return nav('/login', { state: { from: target } });
    nav(target);
  };

  return (
    <div className="container-app page" ref={pageRef}>
      <div className="detail-head">
        <div className="pitch-card">
          <Pitch sport={sport?.sportsName || turf.sportsName} height={320} />
        </div>
        <div className="surface surface-pad d-flex flex-column">
          <h1 className="page-title">{turf.academyName}</h1>
          <p className="text-2 mt-2 mb-3">{turf.description || `${turf.sportsName} in ${turf.location}`}</p>
          <dl className="facts">
            <dt>Address</dt>
            <dd>
              {turf.address}, {turf.location}, {turf.city}
            </dd>
            {turf.landmark && (
              <>
                <dt>Landmark</dt>
                <dd>{turf.landmark}</dd>
              </>
            )}
            <dt>Open</dt>
            <dd className="mono">
              {turf.openTime} to {turf.closeTime}
            </dd>
            <dt>Slot length</dt>
            <dd>{turf.duration} minutes</dd>
            <dt>Phone</dt>
            <dd className="mono">{turf.mobile}</dd>
            <dt>Run by</dt>
            <dd>{turf.owner?.businessName || turf.owner?.name}</dd>
          </dl>
          {turf.feedback.length > 0 && (
            <div className="mt-auto pt-3 small-meta">
              <Stars value={avg} /> <span className="num">{avg.toFixed(1)}</span> from {turf.feedback.length}{' '}
              {turf.feedback.length === 1 ? 'review' : 'reviews'}
            </div>
          )}
        </div>
      </div>

      <div className="detail-cols">
        <div>
          <h2 className="section-title">Sports and prices</h2>
          <div className="surface mb-4">
            {turf.sports.length === 0 ? (
              <Empty title="No sports listed yet">The owner has not added prices for this turf</Empty>
            ) : (
              turf.sports.map((s) => (
                <label key={s._id} className="sport-row" style={{ cursor: 'pointer', background: s._id === sportId ? '#fafaf8' : undefined }}>
                  <span>
                    <span className="s-name d-block">{s.sportsName}</span>
                    <span className="small-meta">{s.floor}</span>
                  </span>
                  <span className="price">
                    {inr(s.price)} <small>/ slot</small>
                  </span>
                  <input
                    type="radio"
                    className="form-check-input m-0"
                    name="sport"
                    checked={s._id === sportId}
                    onChange={() => setSportId(s._id)}
                    aria-label={`Choose ${s.sportsName}`}
                  />
                </label>
              ))
            )}
          </div>

          <h2 className="section-title">Reviews</h2>
          <div className="surface px-4">
            {turf.feedback.length === 0 ? (
              <Empty icon={MessageSquare} title="No reviews yet">Players can review after their booking</Empty>
            ) : (
              turf.feedback.map((f) => (
                <div className="review" key={f._id}>
                  <div className="d-flex justify-content-between">
                    <span className="who">{f.user?.name}</span>
                    <span className="small-meta">{fmtDate(f.createdAt)}</span>
                  </div>
                  <Stars value={f.rating} size={12} />
                  <p>{f.comment}</p>
                  {f.reply && <div className="reply">Owner: {f.reply}</div>}
                </div>
              ))
            )}
          </div>
        </div>

        {turf.sports.length > 0 && (
          <aside className="surface surface-pad summary">
            <h2 className="section-title">Check free slots</h2>
            <label className="form-label" htmlFor="d">Date</label>
            <input id="d" type="date" className="form-control mb-3" min={minDate} value={date} onChange={(e) => setDate(e.target.value)} />
            <div className="d-flex justify-content-between mb-2">
              <span className="form-label m-0">{sport?.sportsName}</span>
              <span className="small-meta">{fmtDate(date)}</span>
            </div>
            {!avail ? (
              <Loading />
            ) : (
              <div className="slot-board" ref={boardRef}>
                {avail.slots.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`slot ${slot === s ? 'on' : ''}`}
                    disabled={avail.taken.includes(s) || pastSlot(s)}
                    onClick={(e) => {
                      setSlot(s);
                      pop(e.currentTarget);
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div className="summary-total">
              <span className="text-2">{slot ? `${slot}, ${turf.duration} min` : 'Pick a slot'}</span>
              <span className="price">{inr(sport?.price)}</span>
            </div>
            <button className="btn btn-primary btn-lg w-100 mt-3" disabled={!slot || (user && user.role !== 'user')} onClick={book}>
              Continue to booking
            </button>
            {user && user.role !== 'user' && <p className="form-text mt-2 mb-0">Log in with a player account to book</p>}
            {!user && (
              <p className="form-text mt-2 mb-0">
                You will be asked to <Link to="/login">log in</Link> first
              </p>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
