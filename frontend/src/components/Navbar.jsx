import React from "react";
import styles from "./Navbar.module.css";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Navbar() {
  const { user, loading, logout } = useAuth();

  return (
    <header className={styles.navbar}>
      <nav className={styles.container}>
        <div className={styles.left}>
          <Link to="/" className={styles.brand}>
            FastAPI Blogs
          </Link>
          <Link to="/home" className={styles.link}>
            Home
          </Link>
        </div>

        <div className={styles.right}>
          {loading ? (
            <span>Loading...</span>
          ) : user ? (
            <>
              <Link to="/account" className={styles.username}>
                {user.username}
              </Link>

              <Link
                to="/blogs/new"
                className={`${styles.link} ${styles.newPost}`}
              >
                New Post
              </Link>

              <button className={styles.logout} onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={styles.link}>
                Login
              </Link>
              <Link to="/register" className={styles.link}>
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
