import { useEffect, useRef } from 'react';
import { reducedMotion } from '../motion.jsx';

/*
  A field of dots that drift slightly and move out of the cursor's way, then spring back.
  mode="ambient": a sparse grid behind a whole page (fixed, full viewport)
  mode="pitch":   a football pitch traced in dots, for the home hero
*/

function pitchPoints(w, h) {
  const pts = [];
  const pad = Math.max(24, w * 0.06);
  const x0 = pad, x1 = w - pad, y0 = pad, y1 = h - pad;
  const pw = x1 - x0, ph = y1 - y0;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const gap = 7;
  const line = (ax, ay, bx, by) => {
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / gap));
    for (let i = 0; i <= n; i++) pts.push({ x: ax + ((bx - ax) * i) / n, y: ay + ((by - ay) * i) / n, line: true });
  };
  const rect = (x, y, rw, rh) => {
    line(x, y, x + rw, y); line(x + rw, y, x + rw, y + rh); line(x + rw, y + rh, x, y + rh); line(x, y + rh, x, y);
  };
  const arc = (ax, ay, r, a0, a1) => {
    const n = Math.round((Math.abs(a1 - a0) * r) / gap);
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      pts.push({ x: ax + Math.cos(a) * r, y: ay + Math.sin(a) * r, line: true });
    }
  };
  rect(x0, y0, pw, ph);
  line(cx, y0, cx, y1);
  arc(cx, cy, ph * 0.17, 0, Math.PI * 2);
  rect(x0, cy - ph * 0.28, pw * 0.13, ph * 0.56);
  rect(x1 - pw * 0.13, cy - ph * 0.28, pw * 0.13, ph * 0.56);
  rect(x0, cy - ph * 0.12, pw * 0.05, ph * 0.24);
  rect(x1 - pw * 0.05, cy - ph * 0.12, pw * 0.05, ph * 0.24);
  arc(x0 + pw * 0.13, cy, ph * 0.12, -Math.PI / 2.6, Math.PI / 2.6);
  arc(x1 - pw * 0.13, cy, ph * 0.12, Math.PI - Math.PI / 2.6, Math.PI + Math.PI / 2.6);
  // loose "turf" texture between the lines
  const step = 18;
  for (let y = y0 + step / 2; y < y1; y += step) {
    for (let x = x0 + step / 2; x < x1; x += step) {
      const j = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const r = j - Math.floor(j);
      if (r < 0.55) pts.push({ x: x + (r - 0.27) * 10, y: y + (r - 0.3) * 8, line: false });
    }
  }
  return pts;
}

function gridPoints(w, h) {
  const pts = [];
  const step = 28;
  for (let y = step / 2; y < h; y += step) for (let x = step / 2; x < w; x += step) pts.push({ x, y, line: false });
  return pts;
}

export default function DotField({ mode = 'ambient', className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const still = reducedMotion();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let dots = [];
    let w = 0, h = 0, raf = 0, t = 0;
    const mouse = { x: -9999, y: -9999, active: false };

    const lineColor = '29, 107, 69';
    const inkColor = mode === 'pitch' ? '23, 23, 23' : '23, 23, 23';
    const radius = mode === 'pitch' ? 110 : 140;
    const push = mode === 'pitch' ? 34 : 22;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const src = mode === 'pitch' ? pitchPoints(w, h) : gridPoints(w, h);
      dots = src.map((p, i) => ({ ...p, hx: p.x, hy: p.y, vx: 0, vy: 0, ph: (i * 0.618) % (Math.PI * 2) }));
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        const dist = Math.hypot(d.x - mouse.x, d.y - mouse.y);
        const near = mouse.active ? Math.max(0, 1 - dist / (radius * 1.6)) : 0;
        if (d.line) {
          ctx.fillStyle = `rgba(${lineColor}, ${0.75 + near * 0.25})`;
          ctx.fillRect(d.x - 1.25, d.y - 1.25, 2.5, 2.5);
        } else {
          const a = mode === 'pitch' ? 0.16 + near * 0.5 : 0.09 + near * 0.45;
          ctx.fillStyle = near > 0.05 && mode === 'ambient' ? `rgba(${lineColor}, ${a})` : `rgba(${inkColor}, ${a})`;
          ctx.fillRect(d.x - 1, d.y - 1, 2, 2);
        }
      }
    };

    const tick = () => {
      t += 0.016;
      let moving = false;
      for (const d of dots) {
        // a slow float, so the field never feels frozen
        const fx = d.hx + Math.sin(t * 0.8 + d.ph) * (mode === 'pitch' ? 0.8 : 0.6);
        const fy = d.hy + Math.cos(t * 0.7 + d.ph) * (mode === 'pitch' ? 0.8 : 0.6);
        if (mouse.active) {
          const dx = d.x - mouse.x, dy = d.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < radius && dist > 0.01) {
            const f = (1 - dist / radius) ** 2 * push;
            d.vx += (dx / dist) * f * 0.12;
            d.vy += (dy / dist) * f * 0.12;
          }
        }
        d.vx += (fx - d.x) * 0.06;
        d.vy += (fy - d.y) * 0.06;
        d.vx *= 0.82;
        d.vy *= 0.82;
        d.x += d.vx;
        d.y += d.vy;
        if (Math.abs(d.vx) + Math.abs(d.vy) > 0.02) moving = true;
      }
      draw();
      raf = moving || mouse.active || mode === 'pitch' ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (!raf && !still) raf = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.active = mouse.x > -radius && mouse.y > -radius && mouse.x < w + radius && mouse.y < h + radius;
      wake();
    };
    const onLeave = () => {
      mouse.active = false;
      wake();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    if (!still) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('pointerleave', onLeave);
      wake();
    }
    // pause when the tab is hidden
    const onVis = () => (document.hidden ? (cancelAnimationFrame(raf), (raf = 0)) : wake());
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [mode]);

  return <canvas ref={canvasRef} className={`dotfield dotfield-${mode} ${className}`} aria-hidden="true" />;
}
