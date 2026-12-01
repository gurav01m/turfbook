import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container-app page">
      <h1 className="page-title">Page not found</h1>
      <p className="text-2 mt-2">
        The link may be old. <Link to="/turfs">Browse turfs</Link> instead
      </p>
    </div>
  );
}
