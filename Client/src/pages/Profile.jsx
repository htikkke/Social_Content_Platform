import { useParams } from "react-router-dom";
import { useState, useEffect, useContext } from "react";
import { FormContext } from "./Home";
import ApiRequest from "../services/api";
import defaultProfile from "../assets/Defaultgirl.png";

function formatJoinedDate(dateValue) {
  if (!dateValue) return null;
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function Profile() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const { currentUser } = useContext(FormContext);

  useEffect(() => {
    let isMounted = true;

    async function fetchUserProfile() {
      setLoading(true);
      setError("");
      setNotFound(false);

      try {
        const res = await ApiRequest(`/users/${userId}`);
        if (!isMounted) return;

        const profileData = res?.data ?? res;
        if (!profileData) {
          setNotFound(true);
          setUser(null);
          return;
        }
        setUser(profileData);
      } catch (err) {
        if (!isMounted) return;
        const status = err?.status ?? err?.response?.status;
        if (status === 404) {
          setNotFound(true);
          setUser(null);
        } else {
          setError(err?.message || "Failed to load user Profile.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }
    if (userId) {
      fetchUserProfile();
    } else {
      setNotFound(true);
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [userId]);

  console.log("Profile Userid : ", userId);
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <p className="text-sm font-medium text-slate-600">Loading Profile...</p>
      </div>
    );
  }
  if (notFound) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="bg-white/80 backdrop-blur rounded-2xl p-6 shadow-sm border border-blue-100 text-center">
          <p className="text-base font-medium text-slate-800">
            User not Found!
          </p>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="bg-white/80 backdrop-blur rounded-2xl p-6 shadow-sm border border-blue-100 text-center">
          <p className="text-sm font-medium text-red-600">{error}</p>
        </div>
      </div>
    );
  }
  const displayName = user?.username || user?.name || "User";
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-3xl mx-auto bg-white/80 backdrop-blur rounded-2xl p-6 shadow-sm border border-blue-100 flex flex-col items-center gap-4">
        <img
          src={user?.photoUrl || user?.avatar || defaultProfile}
          alt={displayName}
          className="w-20 h-20 rounded-full object-cover border-2 border-white shrink-0"
        />
        <div>
          <h1 className="text-xl font-bold text-slate-900">{displayName}</h1>
          {user?.bio && (
            <p className="text-sm text-slate-600 mt-1">{user.bio}</p>
          )}
        </div>
      </div>
    </div>
  );
}
