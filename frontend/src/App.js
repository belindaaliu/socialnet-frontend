
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import NotFound from "./pages/NotFound";
import Navbar from "./components/Navbar";
import Footer from "./components/footer";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Admin from "./pages/Admin";
import AdminUserEdit from "./pages/AdminUserEdit";
import { useState, useEffect } from "react";
import Home from "./pages/Home";
import "./App.css";
import Post from "./pages/Post";
import FriendsFeed from "./pages/FriendsFeed";
// import Feed from "./pages/Feed";
import SearchPage from "./pages/SearchPage";
import PostView from "./pages/PostView";
import BookmarksPage from "./pages/BookmarksPage";
import CreatePost from "./pages/CreatePost";
import NotificationPage from "./pages/Notification";
import UserProfile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";
import EditPost from "./pages/EditPost";
import { SearchProvider } from "./components/SearchContext";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function PrivateRoute({ element, user }) {
  return user ? element : <Login />;
}

function App() {
  const [user, setUser] = useState(null);

  // Load user from sessionStorage
  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const logout = () => {
    sessionStorage.removeItem("accessToken");
    sessionStorage.removeItem("refreshToken");
    sessionStorage.removeItem("user");
    setUser(null);
  };

  return (
    <>
      <ToastContainer />
      <SearchProvider>
        <Router>
          <div className="d-flex flex-column min-vh-100">
            {/* Navbar always visible */}
            <Navbar user={user} logout={logout} />

            {/* Page routes */}
            <main className="flex-grow-1">
              <Routes>
                <Route path="/" element={<Home />} />
                {/* <Route path="/feed" element={<PrivateRoute user={user} element={<Feed />} />} /> */}
                <Route path="/posts/friends" element={<PrivateRoute user={user} element={<FriendsFeed />} />} />
                <Route path="/post/:postId" element={<Post user={user} />} />
                <Route path="/posts/:id" element={<PostView />} />
                <Route path="/post/create" element={ <PrivateRoute user={user} element={<CreatePost />} />} />
                <Route path="/post/create" element={<CreatePost />} />
                <Route path="/posts/edit/:id" element={<EditPost />} />
                <Route path="/comments/edit/:id" element={<EditPost isComment={true} />} />

                <Route path="/login" element={<Login setUser={setUser} />} />
                <Route path="/register" element={<Register />} />
                <Route path="/profile/me" element={<UserProfile />} />
                <Route path="/profile/:id" element={<UserProfile />} />
                <Route path="/profile/edit" element={<EditProfile />} />
                <Route path="/admin" element={<Admin user={user} />} />
                <Route path="/admin/users/:id" element={<AdminUserEdit user={user} />} />
                <Route path="/admin/edit-profile" element={<EditProfile user={user} />} />
                <Route path="/notifications" element={<NotificationPage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/bookmarks" element={<BookmarksPage />} />


                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>

            <Footer />
          </div>
        </Router>
      </SearchProvider>
    </>
  );
}

export default App;
