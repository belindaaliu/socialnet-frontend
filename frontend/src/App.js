import Navbar from "./components/Navbar";
import Footer from "./components/footer";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Friends from "./pages/Friends";
import Admin from "./pages/Admin";
import { useState, useEffect } from "react";
import Home from "./pages/Home";

import UserProfile from "./pages/Profile";       // read-only profile view
import EditProfile from "./pages/EditProfile";   // edit form

function App() {
  const [user, setUser] = useState(null);

  // Load user from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const logout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    setUser(null);
  };

 return (
    <Router>
      <div className="d-flex flex-column min-vh-100">
        {/* Navbar always visible */}
        <Navbar user={user} logout={logout} />

        {/* Page routes */}
        <main className="flex-grow-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login setUser={setUser} />} />
            <Route path="/register" element={<Register />} />

            <Route path="/profile/me" element={<UserProfile />} />
            <Route path="/profile/:id" element={<UserProfile />} />

            <Route path="/profile/edit" element={<EditProfile />} />

            <Route path="/friends" element={<Friends />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </Router>
  );
}

export default App;
