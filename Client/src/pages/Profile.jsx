import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import ApiRequest from "../services/api";

export default function Profile() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function fetchUserProfile() {
      setLoading(true);
      setError("");
      try {
        const res = await ApiRequest(`/users/${userId}`);
        if (!isMounted) return;
        setUser(res?.data ?? res);
      } catch (err) {
        if (!isMounted) return;
        setError(err?.message || "Failed to load user Profile.");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }
    if (userId) {
      fetchUserProfile();
    } else {
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [userId]);

  console.log("Profile Userid : ", userId);
  return <div></div>;
}
