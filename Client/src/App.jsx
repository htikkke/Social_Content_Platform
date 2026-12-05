import { useState, useEffect } from "react";
import { Route, Routes, useNavigate } from "react-router-dom";
import { FormContext } from "./context/FormContext";
import ApiRequest from "./services/api";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Profile from "./pages/Profile";

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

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

  return (
    <FormContext.Provider
      value={{ activeTab, setActiveTab, currentUser, setCurrentUser }}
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
