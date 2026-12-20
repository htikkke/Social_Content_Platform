import { useContext, useEffect, useRef } from "react";
import { FormContext } from "../context/FormContext";
import Navbar from "../components/Navbar";
import LeftSidebar from "../components/LeftSidebar";
import PostFeed from "../components/PostFeed";
import RightSidebar from "../components/RightSidebar";

export default function Home() {
  const { fetchPosts, currentUser } = useContext(FormContext);
  const lastFetchedUserIdRef = useRef(null);

  const userId = currentUser?.id ?? currentUser?._id ?? null;

  useEffect(() => {
    if (!userId) {
      lastFetchedUserIdRef.current = null;
      return;
    }

    if (lastFetchedUserIdRef.current === userId) return;
    lastFetchedUserIdRef.current = userId;
    fetchPosts();
  }, [userId, fetchPosts]);

  return (
    <div
      id="homepage-main-container"
      className="min-h-screen lg:h-screen lg:overflow-hidden bg-[#eef3fb] flex flex-col"
    >
      <Navbar currentUser={currentUser} />
      <main className="flex-1 min-h-0 w-full grid grid-cols-1 lg:grid-cols-12">
        <LeftSidebar />
        <PostFeed />
        <RightSidebar />
      </main>
    </div>
  );
}
