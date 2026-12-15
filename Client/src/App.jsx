import { useState, useEffect } from "react";
import { Route, Routes, useNavigate, useLocation } from "react-router-dom";
import { FormContext } from "./context/FormContext";
import ApiRequest from "./services/api";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Profile from "./pages/Profile";

export default function App() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("home");
  const [currentUser, setCurrentUser] = useState(null);
  // states for posts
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

  // LogOut
  const handleLogOut = async () => {
    try {
      await ApiRequest("/auth/logout", {
        method: "POST",
      });
    } catch (error) {
      console.warn("Logout request warning:", error);
    } finally {
      setCurrentUser(null);
      setActiveTab("home");
      navigate("/login", { replace: true });
    }
  };
  //  To fetch currentUser
  useEffect(() => {
    let isMounted = true;
    async function fetchCurrentUser() {
      try {
        const res = await ApiRequest("/auth/me");
        console.log("AUTH ME RESPONSE:", res);
        console.log("CURRENT USER:", res?.user);
        if (!isMounted) return;
        setCurrentUser(res?.user ?? res);
      } catch (err) {
        if (!isMounted) return;
        setCurrentUser(null);
        if (err?.status === 401) {
          navigate("/login", { replace: true });
        }
      }
    }
    fetchCurrentUser();
    return () => {
      isMounted = false;
    };
  }, [navigate]);

  const location = useLocation();
  // To fetch currentTab
  useEffect(() => {
    if (location.pathname === "/home") {
      setActiveTab("home");
    } else if (location.pathname.startsWith("/profile")) {
      setActiveTab("profile");
    }
  }, [location.pathname, setActiveTab]);

  // To fetch all posts for postFeed
  useEffect(() => {
    let isMounted = true;

    async function fetchPosts() {
      setPostsLoading(true);
      setPostsError("");
      try {
        const res = await ApiRequest("/posts");
        if (!isMounted) return;

        const postList = Array.isArray(res)
          ? res
          : (res?.posts ?? res?.data ?? []);

        setPosts(postList);
      } catch (err) {
        if (!isMounted) return;
        setPostsError(err?.message || "Failed to load posts.");
      } finally {
        if (isMounted) {
          setPostsLoading(false);
        }
      }
    }
    fetchPosts();
    return () => {
      isMounted = false;
    };
  }, []);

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
