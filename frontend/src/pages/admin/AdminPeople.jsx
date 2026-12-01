import { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import api, { errMsg, fmtDate } from '../../api.js';
import { Empty, Loading, Status } from '../../components/ui.jsx';

function usePeople(path) {
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const load = () => api.get(path).then((r) => setList(r.data));
  useEffect(() => {
    load();
  }, [path]);
  const update = async (u, body) => {
    try {
      await api.patch(`/admin/users/${u._id}`, body);
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };
  const rx = q.toLowerCase();
  const shown = (list || []).filter((u) => !rx || [u.name, u.email, u.city, u.mobile, u.businessName].some((v) => (v || '').toLowerCase().includes(rx)));
  return { list, shown, error, q, setQ, update };
}

function Head({ title, text, q, setQ }) {
  return (
    <div className="page-head">
      <div>
        <h1 className="page-title">{title}</h1>
        <p>{text}</p>
      </div>
      <input className="form-control" style={{ maxWidth: 280 }} placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
    </div>
  );
}

export function AdminUsers() {
  const { list, shown, error, q, setQ, update } = usePeople('/admin/users');
  return (
    <>
      <Head title="Players" text={list ? `${list.length} registered players` : ' '} q={q} setQ={setQ} />
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="surface">
        {!list ? <Loading /> : shown.length === 0 ? <Empty icon={Users} title="No players found" /> : (
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>Name</th><th>Contact</th><th>City</th><th className="r">Bookings</th><th>Joined</th><th>Status</th><th /></tr></thead>
              <tbody>
                {shown.map((u) => (
                  <tr key={u._id}>
                    <td className="primary">{u.name}</td>
                    <td>{u.email}<span className="sub d-block mono">{u.mobile}</span></td>
                    <td>{u.city}<span className="sub d-block">{u.address}</span></td>
                    <td className="r num">{u.bookings}</td>
                    <td>{fmtDate(u.createdAt)}</td>
                    <td><Status value={u.active ? 'active' : 'blocked'} /></td>
                    <td className="r">
                      <button className={`btn btn-sm ${u.active ? 'btn-danger-quiet' : 'btn-quiet'}`} onClick={() => update(u, { active: !u.active })}>
                        {u.active ? 'Block' : 'Unblock'}
                      </button>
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

export function AdminOwners() {
  const { list, shown, error, q, setQ, update } = usePeople('/admin/owners');
  return (
    <>
      <Head title="Turf owners" text="Verify an owner after checking their business and phone number" q={q} setQ={setQ} />
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="surface">
        {!list ? <Loading /> : shown.length === 0 ? <Empty icon={Users} title="No owners found" /> : (
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>Owner</th><th>Contact</th><th>City</th><th className="r">Live</th><th className="r">Waiting</th><th>Verified</th><th>Status</th><th /></tr></thead>
              <tbody>
                {shown.map((u) => (
                  <tr key={u._id}>
                    <td><span className="primary d-block">{u.name}</span><span className="sub">{u.businessName}</span></td>
                    <td>{u.email}<span className="sub d-block mono">{u.mobile}</span></td>
                    <td>{u.city}</td>
                    <td className="r num">{u.turfs.approved}</td>
                    <td className="r num">{u.turfs.pending}</td>
                    <td>{u.verified ? 'Yes' : <span className="muted">No</span>}</td>
                    <td><Status value={u.active ? 'active' : 'blocked'} /></td>
                    <td className="r text-nowrap">
                      <button className="btn btn-quiet btn-sm me-2" onClick={() => update(u, { verified: !u.verified })}>
                        {u.verified ? 'Remove verification' : 'Verify'}
                      </button>
                      <button className={`btn btn-sm ${u.active ? 'btn-danger-quiet' : 'btn-quiet'}`} onClick={() => update(u, { active: !u.active })}>
                        {u.active ? 'Block' : 'Unblock'}
                      </button>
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
