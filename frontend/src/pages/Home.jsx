import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import api, { inr } from '../api.js';
import { Pitch, ICON } from '../components/ui.jsx';
import TurfCard from './TurfCard.jsx';

export default function Home() {
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [city, setCity] = useState('');
  const [cities, setCities] = useState([]);
  const [turfs, setTurfs] = useState([]);

  useEffect(() => {
    api.get('/turfs/cities').then((r) => setCities(r.data)).catch(() => {});
    api.get('/turfs').then((r) => setTurfs(r.data)).catch(() => {});
  }, []);

  const submit = (e) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (city) p.set('city', city);
    nav(`/turfs?${p}`);
  };

  const feature = turfs[0];
  const cheapest = feature?.sports?.length ? Math.min(...feature.sports.map((s) => s.price)) : null;

  return (
    <>
      <section className="hero">
        <div className="container-app hero-grid">
          <div className="enter">
            <h1>Book a turf for tonight's game</h1>
            <p className="lede">
              Football, box cricket and court sports near you. See the free slots, pay for the hour and show up
              with your team
            </p>
            <form className="searchbar" onSubmit={submit}>
              <input
                className="form-control"
                placeholder="Turf, area or sport"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Turf, area or sport"
              />
              <select className="form-select" value={city} onChange={(e) => setCity(e.target.value)} aria-label="City">
                <option value="">Any city</option>
                {cities.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <button className="btn btn-primary">
                <Search {...ICON} /> Search
              </button>
            </form>
            <p className="hero-note">
              {turfs.length ? `${turfs.length} approved turfs in ${cities.length} ${cities.length === 1 ? 'city' : 'cities'}` : 'Turfs appear here once approved'}
            </p>
          </div>

          <div className="pitch-card enter" style={{ animationDelay: '60ms' }}>
            <Pitch sport={feature?.sports?.[0]?.sportsName || 'Football'} height={420} />
            {feature && (
              <Link to={`/turfs/${feature._id}`} className="pitch-overlay" style={{ color: 'inherit', textDecoration: 'none' }}>
                <div>
                  <div className="t">{feature.academyName}</div>
                  <div className="m">
                    {feature.location}, {feature.city}
                  </div>
                </div>
                {cheapest !== null && (
                  <div className="price">
                    <small>from</small> {inr(cheapest)} <small>/ slot</small>
                  </div>
                )}
                <div className="slot-strip">
                  {['18:00', '19:00', '20:00', '21:00', '22:00'].map((s, i) => (
                    <span key={s} className={`slot-chip ${i === 1 ? 'off' : ''} ${i === 2 ? 'on' : ''}`}>
                      {s}
                    </span>
                  ))}
                </div>
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="container-app">
        <div className="how">
          <div>
            <span className="step">01</span>
            <h3>Pick a turf</h3>
            <p>Search by area, city or sport. Every listing is checked by our team before it goes live</p>
          </div>
          <div>
            <span className="step">02</span>
            <h3>Choose a free slot</h3>
            <p>Taken hours are struck out, so what you pick is what you get. No calls to the owner</p>
          </div>
          <div>
            <span className="step">03</span>
            <h3>Pay and play</h3>
            <p>Pay by card, get the booking in your account and leave a review after the match</p>
          </div>
        </div>
      </section>

      {turfs.length > 0 && (
        <section className="container-app page">
          <div className="d-flex justify-content-between align-items-baseline mb-3">
            <h2 className="section-title m-0">Recently listed</h2>
            <Link to="/turfs">See all turfs</Link>
          </div>
          <div className="turf-grid">
            {turfs.slice(0, 3).map((t) => (
              <TurfCard key={t._id} turf={t} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
