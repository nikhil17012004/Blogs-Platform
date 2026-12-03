import { Link } from "react-router-dom";
import styles from "./PostCard.module.css";
import defaultProfile from "../assets/profile_pics/default.jpg";

export default function PostCard({ post }) {
  const imageSrc =
    post.author.image_path === "../assets/profile_pics/default.jpg"
      ? defaultProfile
      : post.author.image_path;

  function formatDate(iso) {
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  return (
    <div className={styles.card}>
      <img className={styles.avatar} src={imageSrc} alt="Profile" />

      <div className={styles.content}>
        <div className={styles.author}>
          <Link to={`/users/${post.author.id}`}>{post.author.username}</Link>
          <time>{formatDate(post.date_posted)}</time>
        </div>

        <hr className={styles.divider} />

        <h1 className={styles.title}>{post.title}</h1>

        <p className={styles.postContent}>{post.content}</p>
      </div>
    </div>
  );
}
