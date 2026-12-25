/* eslint-disable react-hooks/rules-of-hooks */
import { useState } from "react";
import ApiRequest from "../services/api";
import defaultProfile from "../assets/Defaultgirl.png";
import earthIcon from "../assets/earth-americas-solid.svg";

export default function PostCard({ post }) {
  if (!post) return null;
  const postId = post.id ?? post._id;
  const initialLikes = Number(post.likesCount ?? post.likes ?? 0);
  const initialComments = Array.isArray(post.comments) ? post.comments : [];
  const initialsShare = Number(post.sharesCount ?? post.shares ?? 0);

  // states for likes
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(initialLikes);
  const [isLiking, setIsLiking] = useState(false);

  // states for comments
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState(initialComments);
  const [commentText, setCommentText] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState("");
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [hasLoadedComments, setHasLoadedComments] = useState(false);

  // states for share
  const [sharesCount, setShareCount] = useState(initialsShare);
  const [isSharing, setIsSharing] = useState(false);
  const [shareFeedback, setShareFeedback] = useState("");

  // Name for post
  const authorName =
    post.author?.username ??
    post.user?.username ??
    post.username ??
    "Anonymous";

  // Text and img for post
  const bodyText = post.content ?? post.message ?? "";
  const imgSrc = post.imageUrl ?? post.image_url ?? "";

  // Upload Time
  const formattedTime = post.createdAt
    ? new Date(post.createdAt).toLocaleString()
    : "Just now";

  // handle for like-process
  const handleLikeClick = async () => {
    if (!postId || isLiking) return;

    const prevLiked = liked;
    const prevCount = likesCount;
    const nextLiked = !prevLiked;

    setLiked(nextLiked);
    setLikesCount((c) => (nextLiked ? c + 1 : Math.max(0, c - 1)));
    setIsLiking(true);

    try {
      const res = await ApiRequest(`/posts/${postId}/like`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ liked: nextLiked }),
      });

      const serverLikes = res?.likesCount ?? res?.post?.likesCount;
      if (typeof serverLikes === "number") {
        setLikesCount(serverLikes);
      }
    } catch (err) {
      setLiked(prevLiked);
      setLikesCount(prevCount);
      console.error("Failed to update like:", err);
    } finally {
      setIsLiking(false);
    }
  };

  // To fetch all comments
  const fetchComments = async () => {
    if (!postId || isLoadingComments) return;

    setIsLoadingComments(true);
    setCommentError("");

    try {
      const res = await ApiRequest(`/posts/${postId}/comments`);
      const list = Array.isArray(res)
        ? res
        : (res?.comments ?? res?.data ?? []);

      setComments(list);
      setHasLoadedComments(true);
    } catch (err) {
      setCommentError(err?.message || "Failed to load comments.");
    } finally {
      setIsLoadingComments(false);
    }
  };

  // To toggle comments
  const handleToggleComments = () => {
    const nextShow = !showComments;
    setShowComments(nextShow);

    if (nextShow && !hasLoadedComments) {
      fetchComments();
    }
  };

  // handle for comment-submit
  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed || !postId || isSubmittingComment) return;

    setIsSubmittingComment(true);
    setCommentError("");

    try {
      const res = await ApiRequest(`/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: trimmed }),
      });

      const createdComment = res?.comment ??
        res?.data ?? {
          id: Date.now(),
          content: trimmed,
          createdAt: new Date().toISOString(),
          author: { username: "You" },
        };

      setComments((prev) => [createdComment, ...prev]);
      setHasLoadedComments(true);
      setCommentText("");
    } catch (err) {
      setCommentError(err?.message || "Failed to post comment.");
    } finally {
      setIsSubmittingComment(false);
    }
  };

  // handle Share Click
  const handleShareClick = async () => {
    if (!postId || isSharing) return;

    setIsSharing(true);
    setShareFeedback("");

    const shareUrl = `${window.location.origin}/home?post=${postId}`;
    const shareTitle = `${authorName}'s post on SocialBook`;
    const shareText = bodyText ? bodyText.slice(0, 120) : shareTitle;

    const prevShares = sharesCount;
    setShareCount((c) => c + 1);

    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        setShareFeedback("Shared!");
      } else if (
        typeof navigator !== "undefined" &&
        navigator.clipboard?.writeText
      ) {
        await navigator.clipboard.writeText(shareUrl);
        setShareFeedback("Link copied!");
      } else {
        setShareFeedback("Ready to share!");
      }
    } catch (err) {
      if (err?.name !== "AboutError") {
        setShareFeedback("Could not share!");
      }
      setShareCount(prevShares);
    } finally {
      setIsSharing(false);
      setTimeout(() => setShareFeedback(""), 2500);
    }
  };

  return (
    <article className="bg-white/80 backdrop-blur rounded-2xl p-4 shadow-sm border border-blue-100 flex flex-col gap-3">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={post.author?.avatar || post.user?.avatar || defaultProfile}
            alt="User profile"
            className="w-11 h-11 rounded-full object-cover border-2 border-white/80 shrink-0 cursor-pointer hover:border-primary-blue"
          />
          <div className="flex flex-col items-start">
            <p className="text-sm font-semibold text-slate-900 leading-tight">
              {authorName}
            </p>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
              <span>{formattedTime}</span>
              <span>•</span>
              <img
                src={earthIcon}
                alt="Public post"
                className="w-3.5 h-3.5 opacity-75 shrink-0"
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          aria-label="More post options"
          className="px-2 py-1 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 font-semibold tracking-widest transition cursor-pointer"
        >
          •••
        </button>
      </header>

      <div className="flex flex-col gap-2.5">
        {bodyText && (
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
            {bodyText}
          </p>
        )}
        {imgSrc && (
          <img
            src={imgSrc}
            alt="Post attachment"
            className="w-full max-h-96 object-cover rounded-xl"
          />
        )}
      </div>

      {/* Like Count and Comment Count */}
      {(likesCount > 0 || comments.length > 0 || sharesCount > 0) && (
        <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
          <span>
            {likesCount} {likesCount === 1 ? "like" : "likes"}
          </span>
          <span>
            {comments.length > 0
              ? `${comments.length} ${comments.length === 1 ? "comment" : "comments"}`
              : ""}
          </span>
          {sharesCount > 0 && (
            <span>
              {sharesCount}
              {sharesCount === 1 ? "share" : "shares"}
            </span>
          )}
        </div>
      )}
      {/* Like,share and comment buttons */}
      <footer className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-1 text-xs sm:text-sm font-medium text-slate-600">
        <button
          type="button"
          onClick={handleLikeClick}
          disabled={isLiking}
          aria-pressed={liked}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg transition cursor-pointer disabled:opacity-60 ${
            liked
              ? "bg-blue-500/15 text-blue-600 font-semibold hover:bg-blue-500/25 ring-1 ring-blue-500/30"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <span
            className={`transition-transform duration-200 ${liked ? "scale-110" : ""}`}
          >
            👍
          </span>
          <span>{liked ? "Liked" : "Like"}</span>
        </button>

        <button
          type="button"
          onClick={handleToggleComments}
          aria-expanded={showComments}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg transition cursor-pointer ${
            showComments
              ? "bg-blue-500/15 text-blue-600 font-semibold hover:bg-blue-500/25 ring-1 ring-blue-500/30"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <span>💬</span>
          <span>Comment</span>
        </button>

        <button
          type="button"
          onClick={handleShareClick}
          disabled={isSharing}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg hover:bg-slate-100 transition cursor-pointer"
        >
          <span>↗️</span>
          <span>Share</span>
        </button>
      </footer>
      {/* Show other comments */}
      {showComments && (
        <section
          aria-label="Comments"
          className="pt-2.5 border-t border-slate-100 flex flex-col gap-3"
        >
          <div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-1">
            {isLoadingComments ? (
              <p className="text-xs text-slate-400">Loading comments...</p>
            ) : comments.length === 0 ? (
              <p className="text-xs text-slate-400">No comments yet.</p>
            ) : (
              comments.map((comment, idx) => {
                const commentAuthor =
                  comment.author?.username ??
                  comment.user?.username ??
                  comment.username ??
                  "User";
                const commentBody = comment.content ?? comment.text ?? "";

                return (
                  <div
                    key={comment.id ?? comment._id ?? idx}
                    className="bg-slate-50 rounded-xl px-3 py-2 text-xs sm:text-sm"
                  >
                    <p className="font-semibold text-slate-800">
                      {commentAuthor}
                    </p>
                    <p className="text-slate-700 whitespace-pre-line mt-0.5">
                      {commentBody}
                    </p>
                  </div>
                );
              })
            )}
          </div>
          {/* Show comment error */}
          {commentError && (
            <p className="text-xs text-red-600">{commentError}</p>
          )}
          {/* Comment-input */}
          <form
            onSubmit={handleCommentSubmit}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              disabled={isSubmittingComment}
              placeholder="Write a comment..."
              className="flex-1 text-sm bg-slate-100/80 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-400"
            />
            <button
              type="submit"
              disabled={isSubmittingComment || !commentText.trim()}
              className="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-medium hover:bg-blue-700 transition cursor-pointer disabled:opacity-50"
            >
              {isSubmittingComment ? "Posting..." : "Post"}
            </button>
          </form>
        </section>
      )}
    </article>
  );
}
