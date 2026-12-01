import { useEffect, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import api, { errMsg, fmtDate } from '../../api.js';
import { Empty, Loading, Stars } from '../../components/ui.jsx';

export default function OwnerFeedback() {
  const [list, setList] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [error, setError] = useState('');

  const load = () => api.get('/owner/feedback').then((r) => setList(r.data));
  useEffect(() => {
    load();
  }, []);

  const reply = async (f) => {
    try {
      await api.patch(`/owner/feedback/${f._id}/reply`, { reply: drafts[f._id] });
      setDrafts({ ...drafts, [f._id]: undefined });
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  const avg = list?.length ? list.reduce((a, f) => a + f.rating, 0) / list.length : 0;

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Feedback</h1>
          <p>{list?.length ? <>Average <span className="num">{avg.toFixed(1)}</span> from {list.length} reviews. Replies show on the turf page</> : 'Reviews from players appear here'}</p>
        </div>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="surface px-4" style={{ maxWidth: 880 }}>
        {!list ? (
          <Loading />
        ) : list.length === 0 ? (
          <Empty icon={MessageSquare} title="No reviews yet">Players can review a booking after they play</Empty>
        ) : (
          list.map((f) => (
            <div className="review" key={f._id}>
              <div className="d-flex justify-content-between gap-3">
                <span>
                  <span className="who">{f.user?.name}</span>
                  <span className="small-meta ms-2">{f.turf?.academyName}</span>
                </span>
                <span className="small-meta">{fmtDate(f.createdAt)}</span>
              </div>
              <Stars value={f.rating} size={12} />
              <p>{f.comment}</p>
              {f.reply && drafts[f._id] === undefined ? (
                <div className="reply">
                  You replied: {f.reply}{' '}
                  <button className="btn btn-link btn-sm p-0 ms-2" onClick={() => setDrafts({ ...drafts, [f._id]: f.reply })}>Edit</button>
                </div>
              ) : (
                <div className="d-flex gap-2 mt-3">
                  <input
                    className="form-control"
                    placeholder="Reply to this review"
                    value={drafts[f._id] || ''}
                    onChange={(e) => setDrafts({ ...drafts, [f._id]: e.target.value })}
                    aria-label="Reply"
                  />
                  <button className="btn btn-quiet" disabled={!drafts[f._id]?.trim()} onClick={() => reply(f)}>Reply</button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </>
  );
}
