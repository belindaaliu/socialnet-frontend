import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="container text-center py-5">
      <h1 className="display-4 mb-3">404</h1>
      <p className="lead mb-4">The page you are looking for does not exist.</p>
      <Link to="/posts/friends" className="btn btn-primary">
        Go to Feed
      </Link>
    </div>
  );
}
