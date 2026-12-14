import { useState, useContext } from "react";
import { FormContext } from "../context/FormContext";
import ApiRequest from "../services/api";
import defaultProfile from "../assets/Defaultgirl.png";
import arrow from "../assets/location-arrow-solid.svg";

export default function CreatePost() {
  const { currentUser, posts, addPost } = useContext(FormContext);
  const activeUser = currentUser?.user ?? currentUser;

  // States for create new post
  const [content, setContent] = useState("");
  const [showPhotoInput, setShowPhotoInput] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [feeling, setFeeling] = useState("");
  const [showFeelingInput, setShowFeelingInput] = useState(false);
  const [location, setLocation] = useState("");
  const [showLocationInput, setShowLocationInput] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedContent = content.trim();
    if (!trimmedContent || isSubmitting) return;

    const extras = [
      feeling.trim() ? `Feeling ${feeling.trim()}` : "",
      location.trim() ? `at ${location.trim()}` : "",
    ]
      .filter(Boolean)
      .join("-");

    const finalContent = extras
      ? `${trimmedContent} (${extras})`
      : trimmedContent;

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      const res = await ApiRequest("/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: finalContent,
          imageUrl: imageUrl.trim() || null,
        }),
      });

      const createdPost = res?.post ?? res?.data ?? res;

      setContent("");
      setImageUrl("");
      setFeeling("");
      setLocation("");
      setShowPhotoInput(false);
      setShowFeelingInput(false);
      setShowLocationInput(false);

      if (createdPost) {
        addPost?.(createdPost);
      }
    } catch (error) {
      setErrorMsg(error?.message || "Failed to create post!");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white/80 backdrop-blur rounded-2xl p-4 shadow-sm border border-blue-100 flex flex-col gap-3"
    >
      <div className="flex items-center gap-3">
        <img
          src={defaultProfile}
          alt="User profile"
          className="w-11 h-11 rounded-full object-cover border-2 border-white/80 shrink-0 cursor-pointer hover:border-primary-blue"
        />
        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What's on your mind?"
          aria-label="What's on your mind?"
          className="flex-1 w-full bg-slate-100 hover:bg-slate-200/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-full px-4 py-2.5 text-sm transition"
        />
      </div>

      {/* optional photo-url input */}
      {showPhotoInput && (
        <div>
          <input
            type="text"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Paste image URL (https://...)"
            className="w-full bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm transition"
          />
          {imageUrl.trim() && (
            <div className="mt-2">
              <img
                src={imageUrl.trim()}
                alt="Preview"
                onError={() =>
                  console.log("Preview image failed to load:", imageUrl)
                }
                className="w-full max-h-56 object-cover rounded-xl border border-slate-200"
              />
            </div>
          )}
        </div>
      )}

      {/* Optional feeling-Input && check-in Input */}
      {(showFeelingInput || showLocationInput) && (
        <div className="flex flex-col sm:flex-row gap-2 pl-14">
          {showFeelingInput && (
            <input
              type="text"
              value={feeling}
              placeholder="Feeling happy, excited..."
              onChange={(e) => setFeeling(e.target.value)}
              className="flex-1 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 border border-slate-200 rounded-xl px-3.5 py-1.5 text-xs sm:text-sm transition"
            />
          )}
          {showLocationInput && (
            <input
              type="text"
              value={location}
              placeholder="Where are you?"
              onChange={(e) => setLocation(e.target.value)}
              className="flex-1 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 border border-slate-200 rounded-xl px-3.5 py-1.5 text-xs sm:text-sm transition"
            />
          )}
        </div>
      )}
      {/* error-msg */}
      {errorMsg && (
        <p className="text-xs font-medium text-red-600 pl-14">{errorMsg}</p>
      )}

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1 sm:gap-3 text-xs sm:text-sm text-slate-600">
          <button
            onClick={() => setShowPhotoInput((prev) => !prev)}
            type="button"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition cursor-pointer ${
              showPhotoInput || imageUrl.trim()
                ? "bg-blue-50 text-blue-600 font-medium"
                : ""
            }`}
          >
            <span>🖼️</span>
            <span>Photo</span>
          </button>
          <button
            onClick={() => setShowFeelingInput((prev) => !prev)}
            type="button"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition cursor-pointer ${
              showFeelingInput || feeling.trim()
                ? "bg-blue-50 text-blue-600 font-medium"
                : ""
            }`}
          >
            <span>😊</span>
            <span>Feeling/Activity</span>
          </button>
          <button
            onClick={() => setShowLocationInput((prev) => !prev)}
            type="button"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition cursor-pointer ${
              showLocationInput || location.trim()
                ? "bg-blue-50 text-blue-600 font-medium"
                : ""
            }`}
          >
            <span>📍</span>
            <span>Check In</span>
          </button>
        </div>
        <button
          type="submit"
          className="bg-vibrant-blue hover:bg-blue-700 text-white flex items-center justify-center gap-1.5 font-semibold text-sm px-5 py-2 rounded-xl transition cursor-pointer"
        >
          <img
            src={arrow}
            alt=""
            aria-hidden="true"
            className="w-4 h-4 shrink-0 brightness-0 invert"
          />
          <span>Post</span>
        </button>
      </div>
    </form>
  );
}
