import { useCallback, useEffect, useState } from "react";
import api from "../api.js";
import toast from "react-hot-toast";
import PostCard from "./PostCard.jsx";
import styles from "./Home.module.css";
import userStyles from "./UserPosts.module.css";
import { useParams } from "react-router-dom";

const LIMIT = 10;

export default function UserPosts() {
  const { user_id } = useParams();
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(false);
  const [loading, setLoading] = useState(false);
  const [posts, setPosts] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchPage = useCallback(
    async (skip, signal) => {
      const { data } = await api.get(`users/${user_id}/posts`, {
        params: { skip, limit: LIMIT },
        signal,
      });

      return data;
    },
    [user_id],
  );

  useEffect(() => {
    const controller = new AbortController();

    async function loadUser(signal) {
      setLoadingUser(true);

      try {
        const { data } = await api.get(`users/${user_id}`, { signal });
        setUser(data);
      } catch (err) {
        if (controller.signal.aborted) return;

        toast.error(err.response?.data?.detail || "Something went wrong");
      } finally {
        if (!controller.signal.aborted) setLoadingUser(false);
      }
    }

    async function loadingFirstPage() {
      setLoading(true);

      try {
        const data = await fetchPage(0, controller.signal);
        setPosts(data.posts);
        setHasMore(data.hasMore);
      } catch (err) {
        if (controller.signal.aborted) return;

        toast.error(err.response?.data?.detail || "Something went wrong");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadUser(controller.signal);
    loadingFirstPage();
    return () => controller.abort();
  }, [fetchPage, user_id]);

  const loadMore = async () => {
    setLoadingMore(true);

    try {
      const data = await fetchPage(posts.length);
      setPosts((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, data.posts.filter((post) => !seen.has(post.id))];
      });
    } catch (error) {
      toast.error(error.response?.data?.detail || "Something went wrong");
    }
  };

  if (loading || loadingUser) return <p>Loading Posts...</p>;

  return (
    <main>
      {posts.length === 0 ? (
        <p>No posts yet.</p>
      ) : (
        <>
          {user && (
            <h1 className={userStyles.title}>Posts by {user.username}</h1>
          )}
          <ul className={styles.list}>
            {posts.map((post) => (
              <li key={post.id}>
                <PostCard post={post} />
              </li>
            ))}
          </ul>
          
        </>
      )}
    </main>
  );
}
