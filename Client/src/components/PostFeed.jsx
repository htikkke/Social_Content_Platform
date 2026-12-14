import { useContext } from "react";
import { FormContext } from "../context/FormContext";
import CreatePost from "./CreatePost";
import PostCard from "./PostCard";

export default function PostFeed() {
  const { posts, postsLoading, postsError } = useContext(FormContext);
  return (
    <section
      aria-label="Post feed"
      className="col-span-1 lg:col-span-7 lg:h-full lg:min-h-0 flex flex-col gap-4 lg:overflow-y-auto pr-1 scroll-m-1"
    >
      <CreatePost />
      {/* Loading  */}
      {postsLoading && (
        <div className="bg-white/80 backdrop-blur rounded-2xl p-6 text-center text-sm text-slate-500 border border-blue-100 shadow-sm">
          Loading posts...
        </div>
      )}
      {/* Error */}
      {!postsLoading && postsError && (
        <div className="bg-red-50 rounded-2xl p-6 text-center text-sm text-red-600 border border-red-200">
          {postsError}
        </div>
      )}
      {/* No-post */}
      {!postsLoading && !postsError && (!posts || posts.length === 0) && (
        <div className="bg-white/80 backdrop-blur rounded-2xl p-6 text-center text-sm text-slate-500 border border-blue-100 shadow-sm">
          No posts yet. Be the first to share something!
        </div>
      )}
      {/* Post-feed */}
      {!postsLoading &&
        !postsError &&
        posts?.map((post, index) => (
          <PostCard key={post.id ?? post._id ?? index} post={post} />
        ))}
    </section>
  );
}
