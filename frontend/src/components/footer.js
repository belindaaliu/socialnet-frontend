import React from "react";

export default function Footer() {
  return (
    <footer className="bg-dark text-light py-4">
      <div className="container text-center">
        <p className="mb-1">
          &copy; {new Date().getFullYear()} Hangout. All rights reserved.
        </p>
        <div>
          <a href="/about" className="text-light mx-2">
            About
          </a>
          <a href="/contact" className="text-light mx-2">
            Contact
          </a>
          <a href="/privacy" className="text-light mx-2">
            Privacy Policy
          </a>
        </div>
      </div>
    </footer>
  );
}
