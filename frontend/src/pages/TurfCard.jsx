import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { inr } from '../api.js';
import { Pitch, Stars } from '../components/ui.jsx';

export default function TurfCard({ turf }) {
  return (
    <Link to={`/turfs/${turf._id}`} className="surface turf-card">
      <div className="thumb">
        <Pitch sport={turf.sports?.[0]?.sportsName || turf.sportsName} height={220} lights={false} />
      </div>
      <div className="body">
        <div className="name">{turf.academyName}</div>
        <div className="where">
          <MapPin size={14} strokeWidth={1.5} /> {turf.location}, {turf.city}
        </div>
        <div className="tags">
          {(turf.sports?.length ? turf.sports.map((s) => s.sportsName) : turf.sportsName.split(',')).map((s) => (
            <span className="tag" key={s}>
              {s.trim()}
            </span>
          ))}
        </div>
        <div className="foot">
          <span className="price">
            {turf.minPrice !== null && turf.minPrice !== undefined ? (
              <>
                <small>from</small> {inr(turf.minPrice)} <small>/ slot</small>
              </>
            ) : (
              <small>Prices coming soon</small>
            )}
          </span>
          <span className="small-meta">
            {turf.rating ? (
              <>
                <Stars value={turf.rating} size={12} /> <span className="num">{turf.rating}</span> ({turf.reviews})
              </>
            ) : (
              'No reviews yet'
            )}
          </span>
        </div>
      </div>
    </Link>
  );
}
