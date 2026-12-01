import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { useAuth, homeFor } from '../auth.jsx';

const DEMO = [
  ['Player', 'user@turfbook.local', 'demo123'],
  ['Owner', 'owner@turfbook.local', 'demo123'],
  ['Admin', 'admin@turfbook.local', 'admin123'],
];

export function Login() {
  const { signIn } = useAuth();
  const nav = useNavigate();
  const { state } = useLocation();
  const [f, setF] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const r = await api.post('/auth/login', f);
      signIn(r.data);
      const from = state?.from;
      nav(from && r.data.user.role === 'user' ? from : homeFor(r.data.user.role), { replace: true });
    } catch (err) {
      setError(errMsg(err));
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <h1 className="page-title mb-1">Log in</h1>
        <p className="text-2 mb-4">Players, turf owners and admins use the same form</p>
        <form className="surface surface-pad" onSubmit={submit}>
          <label className="form-label" htmlFor="le">Email</label>
          <input id="le" type="email" className="form-control mb-3" required autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          <label className="form-label" htmlFor="lp">Password</label>
          <input id="lp" type="password" className="form-control" required autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
          {error && <div className="alert alert-danger mt-3 mb-0">{error}</div>}
          <button className="btn btn-primary w-100 mt-4" disabled={busy}>{busy ? 'Logging in' : 'Log in'}</button>
          <p className="small-meta text-center mt-3 mb-0">
            New here? <Link to="/register">Create an account</Link>
          </p>
        </form>
        <div className="demo-box">
          Demo accounts:{' '}
          {DEMO.map(([label, email, password], i) => (
            <span key={label}>
              {i > 0 && ', '}
              <button type="button" onClick={() => setF({ email, password })}>{label}</button>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Register() {
  const { signIn } = useAuth();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [role, setRole] = useState(params.get('role') === 'owner' ? 'owner' : 'user');
  const [f, setF] = useState({ name: '', email: '', password: '', mobile: '', city: '', address: '', businessName: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const r = await api.post('/auth/register', { ...f, role });
      signIn(r.data);
      nav(homeFor(role), { replace: true });
    } catch (err) {
      setError(errMsg(err));
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card" style={{ maxWidth: 520 }}>
        <h1 className="page-title mb-4">Create an account</h1>
        <div className="role-pick">
          <button type="button" className={role === 'user' ? 'on' : ''} onClick={() => setRole('user')}>
            <span className="t">I want to play</span>
            <span className="d">Search turfs and book slots</span>
          </button>
          <button type="button" className={role === 'owner' ? 'on' : ''} onClick={() => setRole('owner')}>
            <span className="t">I own a turf</span>
            <span className="d">List turfs and take bookings</span>
          </button>
        </div>
        <form className="surface surface-pad" onSubmit={submit}>
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label" htmlFor="rn">Full name</label>
              <input id="rn" className="form-control" required value={f.name} onChange={set('name')} />
            </div>
            {role === 'owner' && (
              <div className="col-12">
                <label className="form-label" htmlFor="rb">Business name</label>
                <input id="rb" className="form-control" required value={f.businessName} onChange={set('businessName')} />
              </div>
            )}
            <div className="col-md-6">
              <label className="form-label" htmlFor="re">Email</label>
              <input id="re" type="email" className="form-control" required autoComplete="email" value={f.email} onChange={set('email')} />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="rp">Password</label>
              <input id="rp" type="password" className="form-control" required minLength={6} autoComplete="new-password" value={f.password} onChange={set('password')} />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="rm">Mobile</label>
              <input id="rm" className="form-control" required inputMode="tel" value={f.mobile} onChange={set('mobile')} />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="rc">City</label>
              <input id="rc" className="form-control" required value={f.city} onChange={set('city')} />
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="ra">Address</label>
              <input id="ra" className="form-control" value={f.address} onChange={set('address')} />
            </div>
          </div>
          {error && <div className="alert alert-danger mt-3 mb-0">{error}</div>}
          <button className="btn btn-primary w-100 mt-4" disabled={busy}>
            {busy ? 'Creating account' : role === 'owner' ? 'Create owner account' : 'Create account'}
          </button>
          <p className="small-meta text-center mt-3 mb-0">
            Have an account? <Link to="/login">Log in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
