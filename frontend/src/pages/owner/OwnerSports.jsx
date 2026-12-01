import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Volleyball } from 'lucide-react';
import api, { errMsg, inr } from '../../api.js';
import { Empty, Loading, Modal } from '../../components/ui.jsx';

const FLOORS = ['Artificial grass', 'Natural grass', 'Synthetic', 'Wooden', 'Acrylic hard court', 'Concrete', 'Clay'];

export default function OwnerSports() {
  const [params, setParams] = useSearchParams();
  const turfFilter = params.get('turf') || '';
  const [turfs, setTurfs] = useState([]);
  const [sports, setSports] = useState(null);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.get('/owner/sports', { params: turfFilter ? { turf: turfFilter } : {} }).then((r) => setSports(r.data));
  useEffect(() => {
    api.get('/owner/turfs').then((r) => setTurfs(r.data));
  }, []);
  useEffect(() => {
    load();
  }, [turfFilter]);

  const remove = async (s) => {
    if (!window.confirm(`Remove ${s.sportsName} from ${s.turf?.academyName}?`)) return;
    try {
      await api.delete(`/owner/sports/${s._id}`);
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Sports and pricing</h1>
          <p>Each sport has its own price per slot and playing surface</p>
        </div>
        <div className="d-flex gap-2">
          <select className="form-select" value={turfFilter} onChange={(e) => setParams(e.target.value ? { turf: e.target.value } : {})} aria-label="Filter by turf">
            <option value="">All turfs</option>
            {turfs.map((t) => <option key={t._id} value={t._id}>{t.academyName}</option>)}
          </select>
          <button
            className="btn btn-primary text-nowrap"
            disabled={!turfs.length}
            onClick={() => setEditing({ turf: turfFilter || turfs[0]?._id, sportsName: '', price: '', floor: FLOORS[0] })}
          >
            Add sport
          </button>
        </div>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="surface">
        {!sports ? (
          <Loading />
        ) : sports.length === 0 ? (
          <Empty icon={Volleyball} title="No sports yet">
            {turfs.length ? 'Add a sport so players can see prices and book' : <><Link to="/owner/turfs?new=1">Post a turf</Link> first</>}
          </Empty>
        ) : (
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr><th>Sport</th><th>Turf</th><th>Surface</th><th className="r">Price per slot</th><th /></tr>
              </thead>
              <tbody>
                {sports.map((s) => (
                  <tr key={s._id}>
                    <td className="primary">{s.sportsName}</td>
                    <td>{s.turf?.academyName}</td>
                    <td>{s.floor}</td>
                    <td className="r num">{inr(s.price)}</td>
                    <td className="r text-nowrap">
                      <button className="btn btn-quiet btn-sm me-2" onClick={() => setEditing({ ...s, turf: s.turf?._id })}>Edit</button>
                      <button className="btn btn-danger-quiet btn-sm" onClick={() => remove(s)}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <SportForm
          sport={editing}
          turfs={turfs}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </>
  );
}

function SportForm({ sport, turfs, onClose, onSaved }) {
  const [f, setF] = useState(sport);
  const [error, setError] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const isNew = !sport._id;

  const save = async (e) => {
    e.preventDefault();
    try {
      if (isNew) await api.post('/owner/sports', f);
      else await api.put(`/owner/sports/${sport._id}`, f);
      onSaved();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <Modal
      title={isNew ? 'Add a sport' : `Edit ${sport.sportsName}`}
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-quiet" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" form="sport-form">{isNew ? 'Add sport' : 'Save changes'}</button>
        </>
      }
    >
      <form id="sport-form" className="row g-3" onSubmit={save}>
        <div className="col-12">
          <label className="form-label" htmlFor="sf-t">Turf</label>
          <select id="sf-t" className="form-select" disabled={!isNew} value={f.turf} onChange={set('turf')}>
            {turfs.map((t) => <option key={t._id} value={t._id}>{t.academyName}</option>)}
          </select>
        </div>
        <div className="col-12">
          <label className="form-label" htmlFor="sf-n">Sport name</label>
          <input id="sf-n" className="form-control" required placeholder="Football 5-a-side" value={f.sportsName} onChange={set('sportsName')} />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="sf-p">Price per slot (₹)</label>
          <input id="sf-p" type="number" min="0" step="50" className="form-control" required value={f.price} onChange={set('price')} />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="sf-f">Floor</label>
          <select id="sf-f" className="form-select" value={f.floor} onChange={set('floor')}>
            {FLOORS.map((x) => <option key={x}>{x}</option>)}
          </select>
        </div>
        {error && <div className="col-12"><div className="alert alert-danger m-0">{error}</div></div>}
      </form>
    </Modal>
  );
}
