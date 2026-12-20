import { useState, useEffect, useCallback } from "react";
import { Route, Routes, useNavigate, useLocation } from "react-router-dom";
import { FormContext } from "./context/FormContext";
import ApiRequest from "./services/api";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Profile from "./pages/Profile";

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState("home");
  const [currentUser, setCurrentUser] = useState(null);

  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsError, setPostsError] = useState("");

  const addPost = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  const handleProfileClick = () => {
    setActiveTab("profile");
    const targetUserId = currentUser?.id ?? currentUser?._id;
    if (targetUserId) {
      navigate(`/profile/${targetUserId}`);
    } else {
      navigate("/login");
    }
  };

  const handleLogOut = async () => {
    try {
      await ApiRequest("/auth/logout", {
        method: "POST",
      });
    } catch (error) {
      console.warn("Logout request warning:", error);
    } finally {
      setCurrentUser(null);
      setPosts([]);
      setPostsError("");
      setActiveTab("home");
      navigate("/login", { replace: true });
    }
  };

  const fetchPosts = useCallback(async () => {
    setPostsLoading(true);
    setPostsError("");
    try {
      const res = await ApiRequest("/posts");
      const postList = Array.isArray(res)
        ? res
        : (res?.posts ?? res?.post ?? res?.data ?? []);

      setPosts(postList);
    } catch (err) {
      setPostsError(err?.message || "Failed to load posts.");
    } finally {
      setPostsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function fetchCurrentUser() {
      try {
        const res = await ApiRequest("/auth/me");
        if (!isMounted) return;
        setCurrentUser(res?.user ?? res);
      } catch (err) {
        if (!isMounted) return;
        setCurrentUser(null);
        setPosts([]);
        setPostsLoading(false);
        const path = location.pathname.toLowerCase();
        if (
          err?.status === 401 &&
          path !== "/login" &&
          path !== "/register" &&
          path !== "/"
        ) {
          navigate("/login", { replace: true });
        }
      }
    }

    fetchCurrentUser();
    return () => {
      isMounted = false;
    };
  }, [navigate, location.pathname]);

  useEffect(() => {
    const path = location.pathname.toLowerCase();
    if (path === "/home") {
      setActiveTab("home");
    } else if (path.startsWith("/profile")) {
      setActiveTab("profile");
    }
  }, [location.pathname]);

  return (
    <FormContext.Provider
      value={{
        activeTab,
        setActiveTab,
        currentUser,
        setCurrentUser,
        handleProfileClick,
        posts,
        addPost,
        postsLoading,
        setPostsLoading,
        postsError,
        setPostsError,
        handleLogOut,
        fetchPosts,
      }}
    >
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/home" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/profile/:userId" element={<Profile />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </FormContext.Provider>
  );
}
