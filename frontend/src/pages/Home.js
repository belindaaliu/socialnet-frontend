import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div
      className="hero d-flex align-items-center text-center text-white"
      style={{
        backgroundImage: "url('/Hero.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        height: "100vh",
        position: "relative",
      }}
    >
      {/* Overlay for better text readability */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.5)",
        }}
      ></div>

      {/* Content */}
      <div className="container position-relative">
        <h1 className="fw-bold display-4 mb-3">Welcome to Hangout</h1>
        <p className="lead mb-4">
          Connect with friends, share your moments, and discover new communities.
        </p>

        {/* Call to action buttons */}
        <div className="d-flex justify-content-center gap-3">
          <Link to="/login" className="btn btn-primary btn-lg px-4">
            Log In
          </Link>
          <Link to="/register" className="btn btn-success btn-lg px-4">
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}
