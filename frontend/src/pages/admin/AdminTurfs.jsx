import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import api, { errMsg, fmtDate } from '../../api.js';
import { Empty, Loading, Modal, Status } from '../../components/ui.jsx';

export default function AdminTurfs() {
  const [status, setStatus] = useState('pending');
  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Turf approvals</h1>
          <p>Check each listing against the owner's details before it goes live</p>
        </div>
        <div className="seg">
          {[['pending', 'Waiting'], ['approved', 'Approved'], ['rejected', 'Rejected'], ['', 'All']].map(([k, label]) => (
            <button key={label} className={status === k ? 'on' : ''} onClick={() => setStatus(k)}>{label}</button>
          ))}
        </div>
      </div>
      <TurfReviewList status={status} />
    </>
  );
}

export function TurfReviewList({ status, compact }) {
  const [turfs, setTurfs] = useState(null);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.get('/admin/turfs', { params: status ? { status } : {} }).then((r) => setTurfs(r.data));
  useEffect(() => {
    setTurfs(null);
    load();
  }, [status]);

  const decide = async (t, next, adminNote = '') => {
    try {
      await api.patch(`/admin/turfs/${t._id}`, { status: next, adminNote });
      setOpen(null);
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="surface">
        {!turfs ? (
          <Loading />
        ) : turfs.length === 0 ? (
          <Empty icon={ShieldCheck} title={status === 'pending' ? 'Review queue is empty' : 'No turfs in this list'} />
        ) : (
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr><th>Turf</th><th>Owner</th><th>Sports</th><th>Submitted</th>{!compact && <th>Status</th>}<th /></tr>
              </thead>
              <tbody>
                {turfs.map((t) => (
                  <tr key={t._id}>
                    <td><span className="primary d-block">{t.academyName}</span><span className="sub">{t.location}, {t.city}</span></td>
                    <td>
                      {t.owner?.name}
                      <span className="sub d-block">{t.owner?.businessName}{t.owner?.verified ? ', verified' : ', not verified'}</span>
                    </td>
                    <td>{t.sportsName}</td>
                    <td>{fmtDate(t.createdAt)}</td>
                    {!compact && <td><Status value={t.status} /></td>}
                    <td className="r"><button className="btn btn-quiet btn-sm" onClick={() => setOpen(t)}>Review</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {open && <ReviewSheet turf={open} onClose={() => setOpen(null)} onDecide={decide} />}
    </>
  );
}

function ReviewSheet({ turf: t, onClose, onDecide }) {
  const [note, setNote] = useState(t.adminNote || '');
  return (
    <Modal
      title={t.academyName}
      onClose={onClose}
      footer={
        <>
          {t.status !== 'rejected' && (
            <button className="btn btn-danger-quiet" disabled={!note.trim()} onClick={() => onDecide(t, 'rejected', note)}>Reject</button>
          )}
          {t.status !== 'approved' && (
            <button className="btn btn-primary" onClick={() => onDecide(t, 'approved', '')}>Approve and publish</button>
          )}
          {t.status === 'approved' && (
            <button className="btn btn-quiet" onClick={() => onDecide(t, 'pending', note)}>Take down for review</button>
          )}
        </>
      }
    >
      <div className="mb-3"><Status value={t.status} /></div>
      <dl className="facts mb-4">
        <dt>Sports</dt><dd>{t.sportsName}</dd>
        <dt>Address</dt><dd>{t.address}, {t.location}, {t.city}</dd>
        <dt>Landmark</dt><dd>{t.landmark || 'None given'}</dd>
        <dt>Hours</dt><dd className="mono">{t.openTime}–{t.closeTime}, {t.duration} min slots</dd>
        <dt>Opens from</dt><dd>{fmtDate(t.date)}</dd>
        <dt>Turf phone</dt><dd className="mono">{t.mobile}</dd>
        <dt>Description</dt><dd>{t.description || 'None given'}</dd>
      </dl>
      <div className="hairline pt-3 mb-4">
        <dl className="facts">
          <dt>Owner</dt><dd>{t.owner?.name}, {t.owner?.businessName}</dd>
          <dt>Owner contact</dt><dd>{t.owner?.email}, <span className="mono">{t.owner?.mobile}</span></dd>
          <dt>Verified</dt><dd>{t.owner?.verified ? 'Yes' : 'Not yet. Check the owner under Turf owners'}</dd>
        </dl>
      </div>
      <label className="form-label" htmlFor="note">Note to the owner</label>
      <textarea id="note" rows={2} className="form-control" placeholder="Required when rejecting, e.g. the phone number did not answer" value={note} onChange={(e) => setNote(e.target.value)} />
    </Modal>
  );
}
