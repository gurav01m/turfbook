import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import api, { errMsg, fmtDate, isoDate } from '../../api.js';
import { Empty, Loading, Modal, Status } from '../../components/ui.jsx';

const BLANK = {
  academyName: '', sportsName: '', duration: 60, date: isoDate(), openTime: '06:00', closeTime: '23:00',
  address: '', city: '', location: '', landmark: '', mobile: '', description: '',
};

export default function OwnerTurfs() {
  const [params, setParams] = useSearchParams();
  const [turfs, setTurfs] = useState(null);
  const [editing, setEditing] = useState(params.get('new') ? { ...BLANK } : null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = () => api.get('/owner/turfs').then((r) => setTurfs(r.data));
  useEffect(() => {
    load();
  }, []);

  const close = () => {
    setEditing(null);
    if (params.get('new')) setParams({});
  };

  const remove = async (t) => {
    if (!window.confirm(`Remove ${t.academyName} and its sports? This cannot be undone`)) return;
    try {
      await api.delete(`/owner/turfs/${t._id}`);
      setMsg(`${t.academyName} removed`);
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">My turfs</h1>
          <p>New and edited listings go to the admin for review before players see them</p>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing({ ...BLANK })}>Post a turf</button>
      </div>
      {msg && <div className="alert alert-success">{msg}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="surface">
        {!turfs ? (
          <Loading />
        ) : turfs.length === 0 ? (
          <Empty icon={MapPin} title="No turfs yet">Post your first turf to start taking bookings</Empty>
        ) : (
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr><th>Turf</th><th>Sports</th><th>Hours</th><th>Opens for booking</th><th>Status</th><th /></tr>
              </thead>
              <tbody>
                {turfs.map((t) => (
                  <tr key={t._id}>
                    <td>
                      <span className="primary d-block">{t.academyName}</span>
                      <span className="sub">{t.location}, {t.city}</span>
                    </td>
                    <td>
                      {t.sportsName}
                      <span className="sub d-block">
                        <Link to={`/owner/sports?turf=${t._id}`}>{t.sportsCount} priced</Link>
                      </span>
                    </td>
                    <td className="mono">{t.openTime}–{t.closeTime}<span className="sub d-block">{t.duration} min slots</span></td>
                    <td>{fmtDate(t.date)}</td>
                    <td>
                      <Status value={t.status} />
                      {t.adminNote && <span className="sub d-block">{t.adminNote}</span>}
                    </td>
                    <td className="r text-nowrap">
                      <button className="btn btn-quiet btn-sm me-2" onClick={() => setEditing({ ...t, date: t.date.slice(0, 10) })}>Edit</button>
                      <button className="btn btn-danger-quiet btn-sm" onClick={() => remove(t)}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <TurfForm
          turf={editing}
          onClose={close}
          onSaved={(text) => {
            close();
            setMsg(text);
            load();
          }}
        />
      )}
    </>
  );
}

function TurfForm({ turf, onClose, onSaved }) {
  const [f, setF] = useState(turf);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const isNew = !turf._id;

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (isNew) await api.post('/owner/turfs', f);
      else await api.put(`/owner/turfs/${turf._id}`, f);
      onSaved(isNew ? `${f.academyName} sent for review. Add its sports and prices next` : `${f.academyName} saved`);
    } catch (err) {
      setError(errMsg(err));
      setBusy(false);
    }
  };

  const field = (k, label, props = {}, col = 'col-md-6') => (
    <div className={col}>
      <label className="form-label" htmlFor={`tf-${k}`}>{label}</label>
      <input id={`tf-${k}`} className="form-control" value={f[k] ?? ''} onChange={set(k)} {...props} />
    </div>
  );

  return (
    <Modal
      title={isNew ? 'Post a turf' : `Edit ${turf.academyName}`}
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-quiet" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" form="turf-form" disabled={busy}>{busy ? 'Saving' : isNew ? 'Send for review' : 'Save changes'}</button>
        </>
      }
    >
      <form id="turf-form" onSubmit={save} className="row g-3">
        {field('academyName', 'Academy name', { required: true }, 'col-12')}
        {field('sportsName', 'Sports', { required: true, placeholder: 'Football, Cricket' }, 'col-md-8')}
        <div className="col-md-4">
          <label className="form-label" htmlFor="tf-duration">Slot duration</label>
          <select id="tf-duration" className="form-select" value={f.duration} onChange={set('duration')}>
            {[30, 45, 60, 90, 120].map((m) => <option key={m} value={m}>{m} minutes</option>)}
          </select>
        </div>
        {field('date', 'Bookings open from', { type: 'date', required: true }, 'col-md-4')}
        {field('openTime', 'Opens at', { type: 'time', required: true }, 'col-md-4')}
        {field('closeTime', 'Closes at', { type: 'time', required: true }, 'col-md-4')}
        {field('address', 'Address', { required: true }, 'col-12')}
        {field('location', 'Area / location', { required: true, placeholder: 'Baner' }, 'col-md-6')}
        {field('city', 'City', { required: true }, 'col-md-6')}
        {field('landmark', 'Landmark', {}, 'col-md-6')}
        {field('mobile', 'Mobile', { required: true, inputMode: 'tel' }, 'col-md-6')}
        <div className="col-12">
          <label className="form-label" htmlFor="tf-desc">Description</label>
          <textarea id="tf-desc" rows={3} className="form-control" placeholder="Facilities, parking, changing rooms" value={f.description} onChange={set('description')} />
        </div>
        {error && <div className="col-12"><div className="alert alert-danger m-0">{error}</div></div>}
      </form>
    </Modal>
  );
}
