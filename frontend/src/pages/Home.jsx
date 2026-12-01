import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight, Goal, Trophy, Timer, MapPin, Volleyball, Dumbbell } from 'lucide-react';
import api from '../api.js';
import { ICON } from '../components/ui.jsx';
import DotField from '../components/DotField.jsx';
import Bubbles from '../components/Bubbles.jsx';
import TurfCard from './TurfCard.jsx';
import { CountUp } from '../motion.jsx';
import { gsap, ScrollTrigger, useGSAP, useRefreshOn } from '../scroll.js';

const SPORTS = ['Football', 'Cricket', 'Badminton', 'Pickleball', 'Tennis', 'Basketball'];
const SLOTS = ['06:00', '07:00', '18:00', '19:00', '20:00', '21:00', '22:00'];
const HEADLINE = "Book a turf for tonight's game";
const STEPS = [
  ['01', 'Pick a turf', 'Search by area, city or sport. Every listing is checked by our team before it goes live'],
  ['02', 'Choose a free slot', 'Taken hours are struck out, so what you pick is what you get. No calls to the owner'],
  ['03', 'Pay and play', 'Pay by card, get the booking in your account and leave a review after the match'],
  ['04', 'Rate the turf', 'Tell the next team about the grass, the lights and the parking. Owners reply on the turf page'],
];
const MARQUEE_A = ['Football', 'Box cricket', 'Badminton', 'Pickleball', 'Tennis', 'Basketball', 'Volleyball', 'Cricket nets'];
const MARQUEE_B = ['18:00', '19:00', '20:00', '21:00', '22:00', '06:00', '07:00', '23:00'];

export default function Home() {
  const nav = useNavigate();
  const root = useRef(null);
  const [q, setQ] = useState('');
  const [city, setCity] = useState('');
  const [cities, setCities] = useState([]);
  const [turfs, setTurfs] = useState([]);
  const [seenFigures, setSeenFigures] = useState(false);

  useEffect(() => {
    api.get('/turfs/cities').then((r) => setCities(r.data)).catch(() => {});
    api.get('/turfs').then((r) => setTurfs(r.data)).catch(() => {});
  }, []);
  useRefreshOn([turfs.length, cities.length]);

  const submit = (e) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (city) p.set('city', city);
    nav(`/turfs?${p}`);
  };

  const byCity = cities.map((c) => ({ city: c, count: turfs.filter((t) => t.city === c).length }));
  const sportsOffered = new Set(turfs.flatMap((t) => t.sportsName.split(',').map((s) => s.trim())));
  const prices = turfs.map((t) => t.minPrice).filter((p) => p !== null && p !== undefined);
  const cheapest = prices.length ? Math.min(...prices) : 0;

  const bubbles = useMemo(() => {
    const icons = [Goal, Trophy, Timer, MapPin, Volleyball, Dumbbell];
    return [
      ...SPORTS.map((s, i) => ({ key: s, content: s, size: 104 + (i % 3) * 8, tone: i === 0 ? 'accent' : 'ink', sport: s })),
      ...SLOTS.map((s) => ({ key: s, content: <span className="mono">{s}</span>, size: 76, tone: 'light' })),
      ...icons.map((I, i) => ({ key: `i${i}`, content: <I size={22} strokeWidth={1.5} />, size: 64, tone: 'light' })),
    ];
  }, []);

  // Scenes that only depend on the page structure
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        { ok: '(prefers-reduced-motion: no-preference)', desktop: '(min-width: 992px)' },
        (ctx) => {
          const { ok, desktop } = ctx.conditions;
          if (!ok) {
            setSeenFigures(true);
            return;
          }

          // reading progress line
          gsap.to('.scroll-progress', {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 0.3 },
          });

          // hero: words rise in, then the hero is pinned and comes apart as you scroll
          gsap.from('.hero-word', { yPercent: 120, rotate: 6, opacity: 0, duration: 1.1, stagger: 0.07, ease: 'expo.out' });
          gsap.from('.hero-rest', { y: 30, opacity: 0, duration: 1, stagger: 0.1, delay: 0.45, ease: 'expo.out' });
          const hero = gsap.timeline({
            scrollTrigger: { trigger: '.hero2', start: 'top top', end: '+=80%', scrub: 0.6, pin: true },
          });
          hero
            .to('.hero-word', { yPercent: (i) => -140 - (i % 3) * 40, xPercent: (i) => (i % 2 ? 18 : -18), rotate: (i) => (i % 2 ? 10 : -10), opacity: 0, stagger: 0.03 }, 0)
            .to('.hero-rest', { y: -80, opacity: 0, stagger: 0.04 }, 0)
            .to('.hero2-field', { scale: 1.6, opacity: 0.12, ease: 'none' }, 0);

          // figures slide in from both sides and start counting
          gsap.from('.figures > div', {
            x: (i) => (i % 2 ? 160 : -160),
            opacity: 0,
            stagger: 0.08,
            scrollTrigger: { trigger: '.figures', start: 'top 85%', end: 'top 45%', scrub: 0.8, onEnter: () => setSeenFigures(true) },
          });

          // giant marquee rows move against each other with scroll
          gsap.fromTo('.marquee-a', { xPercent: 0 }, { xPercent: -45, ease: 'none', scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: 0.4 } });
          gsap.fromTo('.marquee-b', { xPercent: -45 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: 0.4 } });

          // section headings rise as they enter
          gsap.utils.toArray('.reveal-head').forEach((el) =>
            gsap.from(el, { y: 70, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } })
          );

          // steps: pinned horizontal run on desktop, simple rise on small screens
          if (desktop) {
            const track = document.querySelector('.steps-track');
            const distance = () => track.scrollWidth - track.parentElement.clientWidth;
            gsap.to(track, {
              x: () => -distance(),
              ease: 'none',
              scrollTrigger: { trigger: '.steps-pin', start: 'top top', end: () => `+=${distance() + 200}`, scrub: 0.8, pin: true, invalidateOnRefresh: true },
            });
            gsap.from('.step-card .step-n', {
              scale: 0.4, opacity: 0, stagger: 0.2,
              scrollTrigger: { trigger: '.steps-pin', start: 'top 60%', end: 'top top', scrub: 0.6 },
            });
          } else {
            gsap.utils.toArray('.step-card').forEach((el) =>
              gsap.from(el, { y: 60, opacity: 0, duration: 0.9, scrollTrigger: { trigger: el, start: 'top 90%' } })
            );
          }

          // owner panel opens out from a smaller window
          // (plays once on entry: it sits at the page end, where a scrubbed end point may never be reached)
          const cta = gsap.timeline({
            scrollTrigger: { trigger: '.owner-cta', start: 'top 85%', toggleActions: 'play none none reverse' },
          });
          cta
            .fromTo('.owner-cta', { clipPath: 'inset(14% 22% 14% 22% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.1, ease: 'expo.inOut' })
            .from('.owner-cta > *', { y: 50, opacity: 0, stagger: 0.1, duration: 0.8, ease: 'expo.out' }, 0.45);
        }
      );
      return () => mm.revert();
    },
    { scope: root }
  );

  // Scenes for content that arrives from the API
  useGSAP(
    () => {
      if (!turfs.length) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.city-chip', {
          y: 90,
          rotate: () => gsap.utils.random(-14, 14),
          opacity: 0,
          duration: 1,
          stagger: { each: 0.04, from: 'random' },
          ease: 'back.out(1.6)',
          scrollTrigger: { trigger: '.city-row', start: 'top 88%' },
        });
        const cards = gsap.utils.toArray('.home-grid .turf-card');
        gsap.set(cards, { y: 100, opacity: 0, scale: 0.94, rotateX: 12, transformPerspective: 900 });
        ScrollTrigger.batch(cards, {
          start: 'top 92%',
          onEnter: (batch) => gsap.to(batch, { y: 0, opacity: 1, scale: 1, rotateX: 0, duration: 1, stagger: 0.1, ease: 'expo.out', overwrite: true }),
        });
        ScrollTrigger.refresh();
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [turfs.length, cities.length] }
  );

  return (
    <div ref={root}>
      <div className="scroll-progress" aria-hidden="true" />

      <section className="hero2">
        <DotField mode="pitch" className="hero2-field" />
        <div className="hero2-inner container-app">
          <h1 className="display" aria-label={HEADLINE}>
            {HEADLINE.split(' ').map((w, i) => (
              <span className="word-mask" key={i} aria-hidden="true">
                <span className="hero-word">{w}</span>
              </span>
            ))}
          </h1>
          <p className="lede hero-rest">
            Football, box cricket and court sports in {cities.length || 'your'} {cities.length === 1 ? 'city' : 'cities'}. See the free
            slots, pay for the hour and show up with your team
          </p>
          <form className="searchbar pill hero-rest" onSubmit={submit}>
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
          <div className="hero2-actions hero-rest">
            <Link to="/turfs" className="btn btn-quiet btn-lg">Browse all turfs</Link>
            <Link to="/register?role=owner" className="link-arrow">
              List your turf <ArrowRight {...ICON} />
            </Link>
          </div>
        </div>
        <div className="scroll-hint hero-rest" aria-hidden="true">Scroll</div>
      </section>

      <section className="container-app band">
        <div className="figures">
          <div>
            <div className="fig"><CountUp value={seenFigures ? turfs.length : 0} /></div>
            <div className="cap">turfs live and checked by our team</div>
          </div>
          <div>
            <div className="fig"><CountUp value={seenFigures ? cities.length : 0} /></div>
            <div className="cap">cities across India</div>
          </div>
          <div>
            <div className="fig"><CountUp value={seenFigures ? sportsOffered.size : 0} /></div>
            <div className="cap">sports, from 5-a-side to pickleball</div>
          </div>
          <div>
            <div className="fig">₹<CountUp value={seenFigures ? cheapest : 0} /></div>
            <div className="cap">cheapest slot right now</div>
          </div>
        </div>
      </section>

      <section className="marquee" aria-hidden="true">
        <div className="marquee-row marquee-a">
          {[...MARQUEE_A, ...MARQUEE_A].map((w, i) => (
            <span key={i}>{w}<i className="dot" /></span>
          ))}
        </div>
        <div className="marquee-row marquee-b mono">
          {[...MARQUEE_B, ...MARQUEE_B].map((w, i) => (
            <span key={i}>{w}<i className="dot" /></span>
          ))}
        </div>
      </section>

      <section className="container-app band">
        <div className="band-head reveal-head">
          <h2 className="display-sm">Pick a sport, grab a slot</h2>
          <p className="text-2">Push them around. Click a sport to see where you can play it</p>
        </div>
        <div className="surface bubbles-wrap">
          <Bubbles items={bubbles} height={340} onPick={(it) => it.sport && nav(`/turfs?sport=${it.sport}`)} />
        </div>
      </section>

      <section className="steps-pin">
        <div className="container-app steps-frame">
          <div className="band-head reveal-head">
            <h2 className="display-sm">From search to kickoff in four steps</h2>
          </div>
          <div className="steps-track">
            {STEPS.map(([n, t, d]) => (
              <div key={n} className="step-card">
                <span className="step-n mono">{n}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {byCity.length > 0 && (
        <section className="container-app band">
          <div className="band-head reveal-head">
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
          <div className="band-head row-head reveal-head">
            <h2 className="display-sm">Recently listed</h2>
            <Link to="/turfs" className="link-arrow">
              See all {turfs.length} turfs <ArrowRight {...ICON} />
            </Link>
          </div>
          <div className="turf-grid home-grid">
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
    </div>
  );
}
