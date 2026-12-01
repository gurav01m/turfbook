import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Lock } from 'lucide-react';
import api, { errMsg, inr, fmtDate } from '../../api.js';
import { useAuth } from '../../auth.jsx';
import { Loading, ICON } from '../../components/ui.jsx';

const groupCard = (v) => v.replace(/\D/g, '').slice(0, 19).replace(/(.{4})/g, '$1 ').trim();
const formatExpiry = (v) => {
  const d = v.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

export default function Book() {
  const { turfId, sportId } = useParams();
  const [params] = useSearchParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const date = params.get('date');
  const slot = params.get('slot');
  const [turf, setTurf] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({
    name: user.name,
    persons: 10,
    mobile: user.mobile || '',
    address: user.address || '',
    holder: '',
    number: '',
    expiry: '',
    cvv: '',
  });

  useEffect(() => {
    api.get(`/turfs/${turfId}`).then((r) => setTurf(r.data)).catch((e) => setError(errMsg(e)));
  }, [turfId]);

  if (!date || !slot) return <div className="container-app page">Pick a slot first. <Link to={`/turfs/${turfId}`}>Back to the turf</Link></div>;
  if (!turf) return error ? <div className="container-app page alert alert-danger">{error}</div> : <Loading />;
  const sport = turf.sports.find((s) => s._id === sportId);
  const set = (k, fmt) => (e) => setF({ ...f, [k]: fmt ? fmt(e.target.value) : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api.post('/user/bookings', {
        turf: turfId,
        sport: sportId,
        name: f.name,
        persons: f.persons,
        mobile: f.mobile,
        address: f.address,
        date,
        slot,
        card: { holder: f.holder, number: f.number, expiry: f.expiry, cvv: f.cvv },
      });
      nav('/my-bookings', { state: { booked: `${turf.academyName}, ${fmtDate(date)} at ${slot}` } });
    } catch (err) {
      setError(errMsg(err));
      setBusy(false);
    }
  };

  return (
    <div className="container-app page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Confirm your booking</h1>
          <p>
            <Link to={`/turfs/${turfId}`}>{turf.academyName}</Link>, {turf.location}
          </p>
        </div>
      </div>
      <form className="detail-cols" onSubmit={submit}>
        <div className="surface surface-pad">
          <h2 className="section-title">Player details</h2>
          <div className="row g-3 mb-4">
            <div className="col-md-8">
              <label className="form-label" htmlFor="name">Name on booking</label>
              <input id="name" className="form-control" required value={f.name} onChange={set('name')} />
            </div>
            <div className="col-md-4">
              <label className="form-label" htmlFor="persons">Number of players</label>
              <input id="persons" type="number" min="1" max="50" className="form-control" required value={f.persons} onChange={set('persons')} />
            </div>
            <div className="col-md-4">
              <label className="form-label" htmlFor="mobile">Mobile</label>
              <input id="mobile" className="form-control" required inputMode="tel" pattern="[0-9 +]{10,14}" value={f.mobile} onChange={set('mobile')} />
            </div>
            <div className="col-md-8">
              <label className="form-label" htmlFor="address">Address</label>
              <input id="address" className="form-control" required value={f.address} onChange={set('address')} />
            </div>
          </div>

          <div className="hairline pt-4">
            <h2 className="section-title d-flex align-items-center gap-2">
              Card payment <Lock {...ICON} className="muted" />
            </h2>
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label" htmlFor="holder">Name on card</label>
                <input id="holder" className="form-control" required autoComplete="cc-name" value={f.holder} onChange={set('holder')} />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="num">Card number</label>
                <input id="num" className="form-control mono" required inputMode="numeric" autoComplete="cc-number" placeholder="1234 5678 9012 3456" value={f.number} onChange={set('number', groupCard)} />
              </div>
              <div className="col-md-3 col-6">
                <label className="form-label" htmlFor="exp">Expiry</label>
                <input id="exp" className="form-control mono" required placeholder="MM/YY" autoComplete="cc-exp" value={f.expiry} onChange={set('expiry', formatExpiry)} />
              </div>
              <div className="col-md-3 col-6">
                <label className="form-label" htmlFor="cvv">CVV</label>
                <input id="cvv" type="password" className="form-control mono" required inputMode="numeric" maxLength={4} autoComplete="cc-csc" value={f.cvv} onChange={set('cvv', (v) => v.replace(/\D/g, ''))} />
              </div>
            </div>
            <p className="form-text mt-2 mb-0">
              Payment is simulated in this build. Only the last four digits of the card are saved
            </p>
          </div>
        </div>

        <aside className="surface surface-pad summary">
          <h2 className="section-title">Summary</h2>
          <div className="summary-row"><span>Sport</span><span>{sport?.sportsName}</span></div>
          <div className="summary-row"><span>Surface</span><span>{sport?.floor}</span></div>
          <div className="summary-row"><span>Date</span><span>{fmtDate(date)}</span></div>
          <div className="summary-row"><span>Slot</span><span className="mono">{slot}, {turf.duration} min</span></div>
          <div className="summary-row"><span>Players</span><span className="num">{f.persons}</span></div>
          <div className="summary-total">
            <span className="text-2">Amount</span>
            <span className="price">{inr(sport?.price)}</span>
          </div>
          {error && <div className="alert alert-danger mt-3 mb-0">{error}</div>}
          <button className="btn btn-primary btn-lg w-100 mt-3" disabled={busy}>
            {busy ? 'Booking' : `Pay ${inr(sport?.price)} and book`}
          </button>
        </aside>
      </form>
    </div>
  );
}
