import { Link } from "react-router-dom";

export default function ErrorPage({ message = "Something went wrong." }) {
  return (
    <div className="container text-center py-5">
      <h1 className="display-5 mb-3">Oops…</h1>
      <p className="lead mb-3">{message}</p>
      <Link to="/posts/friends" className="btn btn-primary">
        Back to Feed
      </Link>
    </div>
  );
}
