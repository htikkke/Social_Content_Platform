import { useContext, useEffect } from "react";
import { FormContext } from "../context/FormContext";
// Components Import
import Navbar from "../components/Navbar";
import LeftSidebar from "../components/LeftSidebar";
import PostFeed from "../components/PostFeed";
import RightSidebar from "../components/RightSidebar";

export default function Home() {
  const { fetchPosts, currentUser } = useContext(FormContext);

  useEffect(() => {
    if (!currentUser) return;
    fetchPosts();
  }, [currentUser?.id, currentUser?._id]);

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
