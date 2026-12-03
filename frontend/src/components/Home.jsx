import { useCallback, useEffect, useState } from "react";
import api from "../api.js";
import toast from "react-hot-toast";
import PostCard from "./PostCard.jsx";
import styles from "./Home.module.css";
import stylesAuthPage from "./AuthPage.module.css";

const LIMIT = 10;

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [posts, setPosts] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchPage = useCallback(async (skip, signal) => {
    const { data } = await api.get("/posts", {
      params: { skip, limit: LIMIT },
      signal,
    });

    return data;
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadingFirstPage() {
      setLoading(true);

      try {
        const data = await fetchPage(0, controller.signal);
        setPosts(data.posts);
        setHasMore(data.has_more);
      } catch (err) {
        if (controller.signal.aborted) return;

        toast.error(err.response?.data?.detail || "Something went wrong");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadingFirstPage();
    return () => controller.abort();
  }, [fetchPage]);

  const loadMore = async () => {
    setLoadingMore(true);

    try {
      const data = await fetchPage(posts.length);
      setPosts((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, ...data.posts.filter((post) => !seen.has(post.id))];
      });

      setHasMore(data.has_more);
    } catch (error) {
      toast.error(err.response?.data?.detail || "Something went wrong");
    } finally {
      setLoadingMore(false);
    }
  };

  if (loading) return <p>Loading Posts...</p>;

  return (
    <main>
      {posts.length === 0 ? (
        <p>No posts yet. Be the first to write one!</p>
      ) : (
        <ul className={styles.list}>
          {posts.map((post) => (
            <li key={post.id}>
              <PostCard post={post} />
            </li>
          ))}
        </ul>
      )}

      {hasMore && (
        <button
          onClick={loadMore}
          disabled={loadingMore}
          className={stylesAuthPage.submitButton}
          style={{ marginLeft: "90px", marginBottom: "10px" }}
        >
          {loadingMore ? "Loading..." : "Load more"}
        </button>
      )}
    </main>
  );
}
