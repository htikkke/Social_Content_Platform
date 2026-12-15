import { useContext, useState } from "react";
import { FormContext } from "../context/FormContext";
import defaultProfile from "../assets/Defaultgirl.png";
import homeIcon from "../assets/house-solid.svg";
import profileIcon from "../assets/user-solid.svg";
import logoutIcon from "../assets/logout.png";

export default function Navbar() {
  const {
    activeTab,
    setActiveTab,
    currentUser,
    handleProfileClick,
    handleLogout,
  } = useContext(FormContext);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const onLogOutClick = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await handleLogout();
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-20 bg-vibrant-blue px-4 sm:px-6 py-3 shadow-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            SocialBook
          </h1>
        </div>

        <nav className="flex items-center gap-3 sm:gap-6">
          <button
            type="button"
            onClick={() => setActiveTab("home")}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium text-sm sm:text-base transition cursor-pointer ${
              activeTab === "home"
                ? "bg-white/20 text-white font-semibold"
                : "text-white/80 hover:text-white hover:bg-white/10"
            }`}
          >
            <img
              src={homeIcon}
              alt="Home"
              className="w-5 h-5 brightness-0 invert"
            />
            <span className="max-md:hidden">Home</span>
          </button>

          <button
            type="button"
            onClick={handleProfileClick}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium text-sm sm:text-base transition cursor-pointer ${
              activeTab === "profile"
                ? "bg-white/20 text-white font-semibold"
                : "text-white/80 hover:text-white hover:bg-white/10"
            }`}
          >
            <img
              src={profileIcon}
              alt="My Profile"
              className="w-5 h-5 brightness-0 invert"
            />
            <span className="max-md:hidden">My Profile</span>
          </button>
        </nav>

        <div className="flex items-center gap-3">
          <img
            src={currentUser?.photoUrl || defaultProfile}
            alt="User profile"
            className="w-9 h-9 rounded-full object-cover border-2 border-white/80 cursor-pointer hover:border-primary-blue"
          />
          <button
            type="button"
            onClick={onLogOutClick}
            disabled={isLoggingOut}
            className="bg-white text-primary-blue hover:bg-white/90 font-semibold text-sm px-4 py-1.5 rounded-full transition cursor-pointer flex items-center gap-2"
          >
            <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
            <img
              src={logoutIcon}
              alt="Logout"
              className="w-4 h-4 object-contain"
            />
          </button>
        </div>
      </div>
    </header>
  );
}
