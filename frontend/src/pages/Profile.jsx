import { useState } from 'react';
import api, { errMsg, fmtDate } from '../api.js';
import { useAuth } from '../auth.jsx';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [f, setF] = useState({
    name: user.name,
    mobile: user.mobile || '',
    city: user.city || '',
    address: user.address || '',
    businessName: user.businessName || '',
    password: '',
  });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      const body = { ...f };
      if (!body.password) delete body.password;
      const r = await api.put('/auth/me', body);
      setUser(r.data);
      setF({ ...f, password: '' });
      setMsg('Profile saved');
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">My profile</h1>
          <p>
            {user.email}, member since {fmtDate(user.createdAt)}
            {user.role === 'owner' && (user.verified ? ', verified owner' : ', verification pending')}
          </p>
        </div>
      </div>
      <form className="surface surface-pad" style={{ maxWidth: 720 }} onSubmit={save}>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label" htmlFor="pn">Full name</label>
            <input id="pn" className="form-control" required value={f.name} onChange={set('name')} />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="pm">Mobile</label>
            <input id="pm" className="form-control" value={f.mobile} onChange={set('mobile')} />
          </div>
          {user.role === 'owner' && (
            <div className="col-md-6">
              <label className="form-label" htmlFor="pb">Business name</label>
              <input id="pb" className="form-control" value={f.businessName} onChange={set('businessName')} />
            </div>
          )}
          <div className="col-md-6">
            <label className="form-label" htmlFor="pc">City</label>
            <input id="pc" className="form-control" value={f.city} onChange={set('city')} />
          </div>
          <div className="col-12">
            <label className="form-label" htmlFor="pa">Address</label>
            <input id="pa" className="form-control" value={f.address} onChange={set('address')} />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="pp">New password</label>
            <input id="pp" type="password" className="form-control" autoComplete="new-password" value={f.password} onChange={set('password')} />
            <div className="form-text">Leave empty to keep the current one</div>
          </div>
        </div>
        {msg && <div className="alert alert-success mt-3 mb-0">{msg}</div>}
        {error && <div className="alert alert-danger mt-3 mb-0">{error}</div>}
        <div className="mt-4">
          <button className="btn btn-primary">Save changes</button>
        </div>
      </form>
    </>
  );
}
