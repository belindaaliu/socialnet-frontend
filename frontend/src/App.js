import Navbar from "./components/Navbar";
import Footer from "./components/footer";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Friends from "./pages/Friends";
import Admin from "./pages/Admin";
import { useState, useEffect } from "react";
import Home from "./pages/Home";
import "./App.css";


import UserProfile from "./pages/Profile";       // read-only profile view
import EditProfile from "./pages/EditProfile";   // edit form
import Post from "./pages/Post"; 
import Feed from "./pages/Feed";
import CreatePost from "./pages/CreatePost";


function PrivateRoute({ element, user }) {
  return user ? element : <Login />;
}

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
            <Route path="/feed" element={<PrivateRoute user={user} element={<Feed />} />} />
            <Route path="/login" element={<Login setUser={setUser} />} />
            <Route path="/register" element={<Register />} />

            <Route path="/profile/me" element={<UserProfile />} />
            <Route path="/profile/:id" element={<UserProfile />} />

            <Route path="/profile/edit" element={<EditProfile />} />

            <Route path="/friends" element={<Friends />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/post/:postId" element={<Post user={user} />} />
            <Route path="/post/create" element={<PrivateRoute user={user} element={<CreatePost />} />} />

            <Route path="/post/create" element={<CreatePost />} />

          </Routes>
        </main>

        <Footer />
      </div>
    </Router>
  );
}

export default App;
