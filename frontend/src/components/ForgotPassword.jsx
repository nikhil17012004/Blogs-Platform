import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import api from "../api";
import styles from "./AuthPage.module.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);

    try {
      const response = await api.post("/users/forgot-password", {
        email,
      });

      toast.success(response.data.message);
      setEmail("");
    } catch (err) {
      const message = err.response?.data?.detail;

      toast.error(
        typeof message === "string"
          ? message
          : "Network error. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h2>Forgot Password</h2>

      <p>
        Enter your email address and we'll send you a link to reset your
        password.
      </p>

      <label htmlFor="email">Email</label>

      <input
        type="email"
        id="email"
        name="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        autoFocus
        disabled={busy}
      />

      <button className={styles.submitButton} type="submit" disabled={busy}>
        {busy ? "Please Wait..." : "Send Reset Link"}
      </button>

      <p>
        Remember your password? <Link to="/login">Login here</Link>
      </p>
    </form>
  );
}

export default ForgotPassword;
