import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { inr, fmtDate, isoDate } from '../api.js';
import { growBars } from '../motion.jsx';

const H = 260;
const PAD = { top: 12, right: 8, bottom: 28, left: 56 };

// Rounded top corners only, flat on the baseline
function barPath(x, y, w, h, r = 4) {
  if (h <= 0) return '';
  const rr = Math.min(r, w / 2, h);
  return `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h}Z`;
}

function niceMax(v) {
  if (v <= 0) return 1000;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

export default function RevenueChart({ days }) {
  const wrap = useRef(null);
  const barsRef = useRef(null);
  const [width, setWidth] = useState(800);
  const [hover, setHover] = useState(null);

  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(320, e.contentRect.width)));
    ro.observe(wrap.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (barsRef.current) growBars([...barsRef.current.querySelectorAll('path')]);
  }, [days]);

  const max = niceMax(Math.max(...days.map((d) => d.revenue)));
  const plotW = width - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const step = plotW / days.length;
  const barW = Math.max(2, step - 2); // 2px gap between bars
  const y = (v) => PAD.top + plotH - (v / max) * plotH;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const today = isoDate();
  const labelEvery = width < 560 ? 10 : 5;
  const active = hover !== null ? days[hover] : null;

  return (
    <div ref={wrap} className="chart" onMouseLeave={() => setHover(null)}>
      <svg width={width} height={H} role="img" aria-label="Revenue per day for the last 30 days">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} className={t === 0 ? 'axis' : 'grid'} />
            <text x={PAD.left - 8} y={y(t)} className="tick" textAnchor="end" dominantBaseline="middle">
              {t >= 1000 ? `₹${t / 1000}k` : `₹${t}`}
            </text>
          </g>
        ))}
        <g ref={barsRef}>
          {days.map((d, i) => (
            <path
              key={d.date}
              d={barPath(PAD.left + i * step + 1, y(d.revenue), barW, PAD.top + plotH - y(d.revenue))}
              className={`bar ${hover !== null && hover !== i ? 'dim' : ''}`}
            />
          ))}
        </g>
        {days.map((d, i) =>
          i % labelEvery === 0 || d.date === today ? (
            <text key={d.date} x={PAD.left + i * step + step / 2} y={H - 8} className="tick" textAnchor="middle">
              {d.date === today ? 'Today' : new Date(`${d.date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </text>
          ) : null
        )}
        {/* hit targets: the whole column, wider than the bar */}
        {days.map((d, i) => (
          <rect
            key={d.date}
            x={PAD.left + i * step}
            y={PAD.top}
            width={step}
            height={plotH}
            fill="transparent"
            onMouseEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            tabIndex={-1}
          />
        ))}
        {active && (
          <line
            x1={PAD.left + hover * step + step / 2}
            x2={PAD.left + hover * step + step / 2}
            y1={PAD.top}
            y2={PAD.top + plotH}
            className="crosshair"
          />
        )}
      </svg>
      {active && (
        <div
          className="chart-tip"
          style={{
            left: Math.min(Math.max(PAD.left + hover * step + step / 2, 80), width - 80),
            top: Math.max(y(active.revenue) - 8, 8),
          }}
        >
          <div className="d">{fmtDate(active.date)}</div>
          <div className="v">{inr(active.revenue)}</div>
          <div className="d">
            {active.bookings} {active.bookings === 1 ? 'booking' : 'bookings'}
          </div>
        </div>
      )}
      <table className="visually-hidden">
        <caption>Revenue per day</caption>
        <thead>
          <tr><th>Date</th><th>Revenue</th><th>Bookings</th></tr>
        </thead>
        <tbody>
          {days.map((d) => (
            <tr key={d.date}><td>{d.date}</td><td>{d.revenue}</td><td>{d.bookings}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
