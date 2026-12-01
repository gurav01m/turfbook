import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import api, { errMsg } from '../api.js';
import { Empty, Loading } from '../components/ui.jsx';
import TurfCard from './TurfCard.jsx';
import { gsap, ScrollTrigger, useGSAP } from '../scroll.js';

const SPORTS = ['Football', 'Cricket', 'Badminton', 'Pickleball', 'Tennis', 'Basketball', 'Volleyball'];

export default function Turfs() {
  const [params, setParams] = useSearchParams();
  const [form, setForm] = useState({
    q: params.get('q') || '',
    city: params.get('city') || '',
    sport: params.get('sport') || '',
    maxPrice: params.get('maxPrice') || '',
  });
  const [cities, setCities] = useState([]);
  const [turfs, setTurfs] = useState(null);
  const [error, setError] = useState('');
  const [limit, setLimit] = useState(24);
  const gridRef = useRef(null);

  useEffect(() => {
    api.get('/turfs/cities').then((r) => setCities(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setTurfs(null);
    setLimit(24);
    api
      .get('/turfs', { params: Object.fromEntries(params) })
      .then((r) => setTurfs(r.data))
      .catch((e) => {
        setError(errMsg(e));
        setTurfs([]);
      });
  }, [params]);

  // cards rise in as they scroll into view, including the ones "Show more" adds
  useGSAP(
    () => {
      if (!turfs?.length) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const cards = gsap.utils.toArray('.turf-card:not(.seen)');
        gsap.set(cards, { y: 80, opacity: 0, scale: 0.95 });
        ScrollTrigger.batch(cards, {
          start: 'top 95%',
          onEnter: (batch) => {
            batch.forEach((c) => c.classList.add('seen'));
            gsap.to(batch, { y: 0, opacity: 1, scale: 1, duration: 0.9, stagger: 0.07, ease: 'expo.out', overwrite: true });
          },
        });
        ScrollTrigger.refresh();
      });
      return () => mm.revert();
    },
    { scope: gridRef, dependencies: [turfs, limit] }
  );

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const apply = (e) => {
    e.preventDefault();
    setParams(Object.fromEntries(Object.entries(form).filter(([, v]) => v)));
  };

  return (
    <div className="container-app page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Find a turf</h1>
          <p>{turfs ? `${turfs.length} ${turfs.length === 1 ? 'turf' : 'turfs'} match` : ' '}</p>
        </div>
      </div>

      <form className="filters" onSubmit={apply}>
        <input className="form-control" placeholder="Turf name, area or landmark" value={form.q} onChange={set('q')} aria-label="Search" />
        <select className="form-select" value={form.city} onChange={set('city')} aria-label="City">
          <option value="">Any city</option>
          {cities.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select className="form-select" value={form.sport} onChange={set('sport')} aria-label="Sport">
          <option value="">Any sport</option>
          {SPORTS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select className="form-select" value={form.maxPrice} onChange={set('maxPrice')} aria-label="Price">
          <option value="">Any price</option>
          <option value="500">Up to ₹500</option>
          <option value="1000">Up to ₹1,000</option>
          <option value="1500">Up to ₹1,500</option>
          <option value="2000">Up to ₹2,000</option>
        </select>
        <button className="btn btn-primary">Apply</button>
      </form>

      {error && <div className="alert alert-danger">{error}</div>}
      {!turfs ? (
        <Loading />
      ) : turfs.length === 0 ? (
        <div className="surface">
          <Empty icon={SearchX} title="No turfs match these filters">
            Try another area or clear the price limit
          </Empty>
        </div>
      ) : (
        <>
          <div className="turf-grid" ref={gridRef}>
            {turfs.slice(0, limit).map((t) => (
              <TurfCard key={t._id} turf={t} />
            ))}
          </div>
          {turfs.length > limit && (
            <div className="show-more">
              <span className="small-meta">
                Showing {limit} of {turfs.length}
              </span>
              <button className="btn btn-quiet btn-lg" onClick={() => setLimit(limit + 24)}>
                Show {Math.min(24, turfs.length - limit)} more
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
