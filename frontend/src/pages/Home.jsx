import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight, Goal, Trophy, Timer, MapPin, Volleyball, Dumbbell } from 'lucide-react';
import api from '../api.js';
import { ICON } from '../components/ui.jsx';
import DotField from '../components/DotField.jsx';
import Bubbles from '../components/Bubbles.jsx';
import TurfCard from './TurfCard.jsx';
import { CountUp, useEnter } from '../motion.jsx';

const SPORTS = ['Football', 'Cricket', 'Badminton', 'Pickleball', 'Tennis', 'Basketball'];
const SLOTS = ['06:00', '07:00', '18:00', '19:00', '20:00', '21:00', '22:00'];

export default function Home() {
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [city, setCity] = useState('');
  const [cities, setCities] = useState([]);
  const [turfs, setTurfs] = useState([]);
  const gridRef = useEnter([turfs.length]);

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

  const byCity = cities.map((c) => ({ city: c, count: turfs.filter((t) => t.city === c).length }));
  const sportsOffered = new Set(turfs.flatMap((t) => t.sportsName.split(',').map((s) => s.trim())));
  const cheapest = turfs.length ? Math.min(...turfs.map((t) => t.minPrice ?? Infinity)) : 0;

  const bubbles = useMemo(() => {
    const icons = [Goal, Trophy, Timer, MapPin, Volleyball, Dumbbell];
    return [
      ...SPORTS.map((s, i) => ({ key: s, content: s, size: 104 + (i % 3) * 8, tone: i === 0 ? 'accent' : 'ink', sport: s })),
      ...SLOTS.map((s) => ({ key: s, content: <span className="mono">{s}</span>, size: 76, tone: 'light' })),
      ...icons.map((I, i) => ({ key: `i${i}`, content: <I size={22} strokeWidth={1.5} />, size: 64, tone: 'light' })),
    ];
  }, []);

  return (
    <>
      <section className="hero2">
        <DotField mode="pitch" className="hero2-field" />
        <div className="hero2-inner container-app">
          <h1 className="display enter">Book a turf for tonight's game</h1>
          <p className="lede enter" style={{ animationDelay: '60ms' }}>
            Football, box cricket and court sports in {cities.length || 'your'} {cities.length === 1 ? 'city' : 'cities'}. See the free
            slots, pay for the hour and show up with your team
          </p>
          <form className="searchbar pill enter" style={{ animationDelay: '120ms' }} onSubmit={submit}>
            <Search {...ICON} className="muted ms-3" />
            <input className="form-control" placeholder="Turf, area or sport" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Turf, area or sport" />
            <select className="form-select" value={city} onChange={(e) => setCity(e.target.value)} aria-label="City">
              <option value="">Any city</option>
              {cities.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <button className="btn btn-dark">Search</button>
          </form>
          <div className="hero2-actions enter" style={{ animationDelay: '180ms' }}>
            <Link to="/turfs" className="btn btn-quiet btn-lg">Browse all turfs</Link>
            <Link to="/register?role=owner" className="link-arrow">
              List your turf <ArrowRight {...ICON} />
            </Link>
          </div>
        </div>
      </section>

      <section className="container-app band">
        <div className="figures">
          <div>
            <div className="fig"><CountUp value={turfs.length} /></div>
            <div className="cap">turfs live and checked by our team</div>
          </div>
          <div>
            <div className="fig"><CountUp value={cities.length} /></div>
            <div className="cap">cities, from Pune to Delhi</div>
          </div>
          <div>
            <div className="fig"><CountUp value={sportsOffered.size} /></div>
            <div className="cap">sports, from 5-a-side to pickleball</div>
          </div>
          <div>
            <div className="fig">₹<CountUp value={Number.isFinite(cheapest) ? cheapest : 0} /></div>
            <div className="cap">cheapest slot right now</div>
          </div>
        </div>
      </section>

      <section className="container-app band">
        <div className="band-head">
          <h2 className="display-sm">Pick a sport, grab a slot</h2>
          <p className="text-2">Push them around. Click a sport to see where you can play it</p>
        </div>
        <div className="surface bubbles-wrap">
          <Bubbles items={bubbles} height={340} onPick={(it) => it.sport && nav(`/turfs?sport=${it.sport}`)} />
        </div>
      </section>

      <section className="container-app band">
        <div className="steps">
          {[
            ['01', 'Pick a turf', 'Search by area, city or sport. Every listing is checked by our team before it goes live'],
            ['02', 'Choose a free slot', 'Taken hours are struck out, so what you pick is what you get. No calls to the owner'],
            ['03', 'Pay and play', 'Pay by card, get the booking in your account and leave a review after the match'],
          ].map(([n, t, d]) => (
            <div key={n} className="step-card">
              <span className="step-n mono">{n}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>

      {byCity.length > 0 && (
        <section className="container-app band">
          <div className="band-head">
            <h2 className="display-sm">Play in your city</h2>
          </div>
          <div className="city-row">
            {byCity.map(({ city: c, count }) => (
              <Link key={c} to={`/turfs?city=${c}`} className="city-chip">
                <span>{c}</span>
                <span className="mono muted">{count}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {turfs.length > 0 && (
        <section className="container-app band">
          <div className="band-head row-head">
            <h2 className="display-sm">Recently listed</h2>
            <Link to="/turfs" className="link-arrow">
              See all {turfs.length} turfs <ArrowRight {...ICON} />
            </Link>
          </div>
          <div className="turf-grid" ref={gridRef}>
            {turfs.slice(0, 6).map((t) => (
              <TurfCard key={t._id} turf={t} />
            ))}
          </div>
        </section>
      )}

      <section className="container-app band">
        <div className="owner-cta">
          <div>
            <h2>Own a turf?</h2>
            <p>List it free, set your own prices per sport and see every booking and review in one place</p>
          </div>
          <Link to="/register?role=owner" className="btn btn-light btn-lg">List your turf</Link>
        </div>
      </section>
    </>
  );
}
