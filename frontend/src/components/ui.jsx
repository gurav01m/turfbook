import { useId } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Star, X } from 'lucide-react';
import { useAuth, homeFor } from '../auth.jsx';

export const ICON = { size: 16, strokeWidth: 1.5 };

export function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#1d6b45" />
      <rect x="4.5" y="7" width="15" height="10" rx="0.5" fill="none" stroke="#fff" strokeWidth="1.4" />
      <line x1="12" y1="7" x2="12" y2="17" stroke="#fff" strokeWidth="1.4" />
      <circle cx="12" cy="12" r="2.2" fill="none" stroke="#fff" strokeWidth="1.4" />
    </svg>
  );
}

const kindOf = (name = '') => {
  const s = name.toLowerCase();
  if (s.includes('cricket')) return 'cricket';
  if (/badminton|pickle|tennis|volley|basket|court/.test(s)) return 'court';
  return 'football';
};

/*
  A floodlit pitch drawn in code: mown stripes, chalk lines and the light pool
  from two floodlights. The markings follow the sport.
*/
export function Pitch({ sport = 'Football', height = 300, lights = true }) {
  const id = useId().replace(/:/g, '');
  const kind = kindOf(sport);
  const W = 600;
  const H = height;
  const pad = 28;
  const x0 = pad, y0 = pad, x1 = W - pad, y1 = H - pad;
  const cx = W / 2, cy = H / 2;
  const stripes = 12;
  const chalk = { stroke: 'rgba(255,255,255,0.88)', strokeWidth: 2, fill: 'none' };

  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${sport} pitch`}>
      <defs>
        <radialGradient id={`l1${id}`} cx="0.18" cy="0" r="0.75">
          <stop offset="0" stopColor="#fffbe8" stopOpacity="0.22" />
          <stop offset="1" stopColor="#fffbe8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`l2${id}`} cx="0.82" cy="0" r="0.75">
          <stop offset="0" stopColor="#fffbe8" stopOpacity="0.18" />
          <stop offset="1" stopColor="#fffbe8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`v${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.28" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={kind === 'court' ? '#1c4b3a' : '#1f5a37'} />
      {kind !== 'court' &&
        Array.from({ length: stripes }).map((_, i) =>
          i % 2 ? <rect key={i} x={(W / stripes) * i} y="0" width={W / stripes} height={H} fill="#246640" /> : null
        )}

      {kind === 'football' && (
        <g {...chalk}>
          <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} />
          <line x1={cx} y1={y0} x2={cx} y2={y1} />
          <circle cx={cx} cy={cy} r={H * 0.17} />
          <circle cx={cx} cy={cy} r="3" fill="rgba(255,255,255,0.88)" />
          <rect x={x0} y={cy - H * 0.27} width={W * 0.13} height={H * 0.54} />
          <rect x={x0} y={cy - H * 0.12} width={W * 0.05} height={H * 0.24} />
          <rect x={x1 - W * 0.13} y={cy - H * 0.27} width={W * 0.13} height={H * 0.54} />
          <rect x={x1 - W * 0.05} y={cy - H * 0.12} width={W * 0.05} height={H * 0.24} />
          <path d={`M ${x0 + W * 0.13} ${cy - H * 0.1} A ${H * 0.13} ${H * 0.13} 0 0 1 ${x0 + W * 0.13} ${cy + H * 0.1}`} />
          <path d={`M ${x1 - W * 0.13} ${cy - H * 0.1} A ${H * 0.13} ${H * 0.13} 0 0 0 ${x1 - W * 0.13} ${cy + H * 0.1}`} />
        </g>
      )}

      {kind === 'cricket' && (
        <g>
          <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} {...chalk} strokeDasharray="0" />
          <rect x={cx - W * 0.22} y={cy - H * 0.09} width={W * 0.44} height={H * 0.18} fill="#c8b48a" opacity="0.9" />
          <g {...chalk} stroke="#fff">
            <line x1={cx - W * 0.17} y1={cy - H * 0.13} x2={cx - W * 0.17} y2={cy + H * 0.13} />
            <line x1={cx + W * 0.17} y1={cy - H * 0.13} x2={cx + W * 0.17} y2={cy + H * 0.13} />
            <line x1={cx - W * 0.21} y1={cy - H * 0.06} x2={cx - W * 0.21} y2={cy + H * 0.06} />
            <line x1={cx + W * 0.21} y1={cy - H * 0.06} x2={cx + W * 0.21} y2={cy + H * 0.06} />
          </g>
          {[-1, 1].map((s) =>
            [-6, 0, 6].map((o) => <rect key={`${s}${o}`} x={cx + s * W * 0.2 + o - 1.5} y={cy - 8} width="3" height="16" fill="#f4ecd8" />)
          )}
          <rect x={x0 + 8} y={y0 + 8} width={x1 - x0 - 16} height={y1 - y0 - 16} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1" strokeDasharray="4 6" />
        </g>
      )}

      {kind === 'court' && (
        <g {...chalk}>
          <rect x={x0 + 40} y={y0} width={x1 - x0 - 80} height={y1 - y0} fill="#2a6a52" />
          <rect x={x0 + 40} y={y0} width={x1 - x0 - 80} height={y1 - y0} />
          <line x1={x0 + 40} y1={y0 + 18} x2={x1 - 40} y2={y0 + 18} />
          <line x1={x0 + 40} y1={y1 - 18} x2={x1 - 40} y2={y1 - 18} />
          <line x1={cx - 70} y1={y0} x2={cx - 70} y2={y1} />
          <line x1={cx + 70} y1={y0} x2={cx + 70} y2={y1} />
          <line x1={x0 + 40} y1={cy} x2={cx - 70} y2={cy} />
          <line x1={cx + 70} y1={cy} x2={x1 - 40} y2={cy} />
          <line x1={cx} y1={y0 - 6} x2={cx} y2={y1 + 6} stroke="#f4f4f4" strokeWidth="3" />
        </g>
      )}

      {lights && (
        <>
          <rect width={W} height={H} fill={`url(#l1${id})`} />
          <rect width={W} height={H} fill={`url(#l2${id})`} />
        </>
      )}
      <rect width={W} height={H} fill={`url(#v${id})`} />
    </svg>
  );
}

export function Stars({ value = 0, size = 14 }) {
  return (
    <span className="stars" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} strokeWidth={1.5} className={n <= Math.round(value) ? 'f' : ''} fill="currentColor" />
      ))}
    </span>
  );
}

export function StarPick({ value, onChange }) {
  return (
    <span className="star-pick stars" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button type="button" key={n} className={n <= value ? 'f' : ''} onClick={() => onChange(n)} aria-label={`${n} stars`}>
          <Star size={22} strokeWidth={1.5} fill="currentColor" />
        </button>
      ))}
    </span>
  );
}

const STATUS_TEXT = {
  approved: 'Approved',
  pending: 'Waiting for review',
  rejected: 'Rejected',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
  completed: 'Played',
  active: 'Active',
  blocked: 'Blocked',
};
export const Status = ({ value }) => <span className={`status ${value}`}>{STATUS_TEXT[value] || value}</span>;

export function Empty({ icon: Icon, title, children }) {
  return (
    <div className="empty">
      {Icon && <Icon size={24} strokeWidth={1.5} />}
      <div className="t">{title}</div>
      {children && <div className="small-meta">{children}</div>}
    </div>
  );
}

export function Modal({ title, onClose, children, footer }) {
  return (
    <div className="sheet-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet surface" role="dialog" aria-modal="true" aria-label={title}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <X {...ICON} />
          </button>
        </div>
        <div className="sheet-body">{children}</div>
        {footer && <div className="sheet-foot">{footer}</div>}
      </div>
    </div>
  );
}

export const Loading = () => <div className="small-meta py-5 text-center">Loading</div>;

export function RequireRole({ role, children }) {
  const { user, ready } = useAuth();
  const loc = useLocation();
  if (!ready) return <Loading />;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (role && user.role !== role) return <Navigate to={homeFor(user.role)} replace />;
  return children;
}
