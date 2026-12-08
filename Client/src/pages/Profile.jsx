import { useParams } from "react-router-dom";
import { useState, useEffect, useContext } from "react";
import { FormContext } from "../context/FormContext";
import ApiRequest from "../services/api";
import LeftSidebar from "../components/LeftSidebar";
import RightSidebar from "../components/RightSidebar";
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
  const { setCurrentUser, currentUser } = useContext(FormContext);
  // Edit & update states
  const [isEditing, setIsEditing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [updateError, setUpdateError] = useState("");
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    bio: "",
    photoUrl: "",
  });

  const handleStartEdit = () => {
    setFormData({
      username: profileUser?.username ?? profileUser?.name ?? "",
      email: profileUser?.email ?? "",
      bio: profileUser?.bio ?? "",
      photoUrl: profileUser?.photoUrl ?? profileUser?.avatar ?? "",
    });
    setUpdateError("");
    setUpdateSuccess(false);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setUpdateError("");
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profileUserId) return;

    setIsUpdating(true);
    setUpdateError("");
    setUpdateSuccess(false);

    try {
      const payload = {
        username: formData.username.trim(),
        email: formData.email.trim(),
        bio: formData.bio,
        photoUrl: formData.photoUrl.trim(),
      };

      const res = await ApiRequest(`/users/${profileUserId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });

      const updatedUser = res?.user ??
        res?.data?.user ??
        (res?.data && typeof res.data === "object" ? res.data : null) ?? {
          ...profileUser,
          ...payload,
        };

      setUser(updatedUser);
      if (setCurrentUser) {
        setCurrentUser((prev) => {
          if (!prev) return updatedUser;
          return prev?.user ? { ...prev, user: updatedUser } : updatedUser;
        });
      }
      setUpdateSuccess(true);
      setIsEditing(false);
    } catch (err) {
      setUpdateError(err?.message || "Failed to update profile.");
    } finally {
      setIsUpdating(false);
    }
  };
  useEffect(() => {
    let isMounted = true;

    async function fetchUserProfile() {
      setLoading(true);
      setError("");
      setNotFound(false);

      try {
        const res = await ApiRequest(`/users/${userId}`);
        if (!isMounted) return;

        const profileData =
          res?.user ??
          res?.data?.user ??
          (res?.data && typeof res.data === "object" ? res.data : null) ??
          (res?.id || res?._id ? res : null);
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
        <div className="bg-white/80 backdrop-blur rounded-2xl p-6 shadow-sm border border-blue-100 text-center max-w-sm w-full">
          <p className="text-base font-semibold text-slate-800">
            User not Found!
          </p>
          <p className="text-xs text-slate-500 mt-1">
            The profile you are looking for does not exist.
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
  const profileUser = user?.user ?? user;
  const activeUser = currentUser?.user ?? currentUser;

  const displayName = profileUser?.username || profileUser?.name || "User";
  const formattedDate = formatJoinedDate(
    profileUser?.createdAt ?? profileUser?.created_at,
  );

  const currentUserId = activeUser?.id ?? activeUser?._id;
  const profileUserId = profileUser?.id ?? profileUser?._id ?? userId;

  const isOwnProfile =
    currentUserId != null &&
    profileUserId != null &&
    String(currentUserId) === String(profileUserId);
  return (
    <div className="min-h-screen bg-[#eef3fb] flex flex-col">
      <div className="flex-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start py-6 px-3 sm:px-6">
        {isOwnProfile && (
          <div className="lg:col-span-2 h-full">
            <LeftSidebar />
          </div>
        )}

        <div
          className={
            isOwnProfile
              ? "lg:col-span-7 w-full"
              : "lg:col-span-12 w-full max-w-3xl mx-auto"
          }
        >
          <div className="w-full bg-white/80 backdrop-blur rounded-2xl p-6 sm:p-8 shadow-sm border border-blue-100">
{/* Top Mode Header Bar */}
            <div className="flex items-center justify-between gap-3 h-14 -mx-6 -mt-6 sm:-mx-8 sm:-mt-8 mb-6 px-6 rounded-t-2xl bg-gradient-to-r from-blue-500/15 via-indigo-500/15 to-sky-400/15 border-b border-blue-100">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                {isEditing ? "Editing Profile" : "Profile Overview"}
              </span>

              {isEditing && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-600/10 text-blue-700 border border-blue-200">
                  Editing
                </span>
              )}
            </div>

            {updateSuccess && !isEditing && (
              <div className="mb-5 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700 text-center">
                Profile updated successfully.
              </div>
            )}
            {/* Profile body */}
            {!isEditing ? (
                          <div className="flex flex-col items-center text-center gap-4 -mt-16">
              <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-sm bg-white shrink-0">
                <img
                  src={user?.photoUrl || user?.avatar || defaultProfile}
                  alt={displayName}
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <div className="space-y-1.5 max-w-md">
                <h1 className="text-2xl font-bold text-slate-900">
                  {displayName}
                </h1>

                {user?.bio && (
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {user.bio}
                  </p>
                )}
              </div>

              {/* Meta info pills */}
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1 text-xs text-slate-600">
                {user?.email && (
                  <span className="px-3 py-1.5 rounded-full bg-slate-100/90 border border-slate-200/70 font-medium text-slate-700">
                    {user.email}
                  </span>
                )}
                {formattedDate && (
                  <span className="px-3 py-1.5 rounded-full bg-blue-50/90 border border-blue-100 font-medium text-slate-600">
                    Joined {formattedDate}
                  </span>
                )}
              </div>

              {/* Action button for own profile */}
              {isOwnProfile && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleStartEdit}
                    className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#2563eb] text-white shadow-sm hover:bg-blue-700 active:scale-[0.99] transition cursor-pointer"
                  >
                    Edit Profile
                  </button>
                </div>
              )}
            </div>
            ) : (
              <div></div>
            )}
        </div>

        {isOwnProfile && (
          <div className="lg:col-span-3 w-full">
            <RightSidebar />
          </div>
        )}
      </div>
    </div>
  );
}
