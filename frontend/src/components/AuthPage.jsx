import { useState } from "react";
import { useAuth } from "../AuthContext";
import styles from "./AuthPage.module.css";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

export default function AuthPage({ mode }) {
  const { login, register } = useAuth();
  const isRegister = mode === "register";
  const [password, setPassword] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const passwordMatch = password === confirmPass;
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const data = new URLSearchParams({
      username: formData.get("email"),
      password: formData.get("password"),
    });

    if (isRegister && password !== confirmPass) {
      toast.error("Passwords do not match");
      return;
    }

    setBusy(true);

    try {
      if (isRegister) await register(formData);
      else await login(data);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Something went wrong");
      setBusy(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className={styles.form}>
        <form onSubmit={submit}>
          <h1 style={{ marginBottom: "34px" }}>
            {isRegister ? "Register" : "Login"}
          </h1>
          {isRegister && (
            <>
              <label htmlFor="username">Username: </label>
              <input type="text" id="username" name="username" required></input>
            </>
          )}

          <label htmlFor="email">Email: </label>
          <input type="email" id="email" name="email" required></input>

          <label htmlFor="password">Password: </label>
          <input
            type="password"
            id="password"
            name="password"
            minLength={8}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {isRegister && (
            <>
              <p className={styles.helpText}>Must be at least 8 characters.</p>
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                required
              />

              {confirmPass.length > 0 && !passwordMatch && (
                <>
                  <p className={styles.error}>Password do not match</p>
                </>
              )}
            </>
          )}

          <button className={styles.submitButton} type="submit" disabled={busy}>
            {busy ? "Please Wait..." : isRegister ? "Register" : "Login"}
          </button>
          <br />
          {!isRegister && (
            <>
              <Link
                to="/forgot-password"
                style={{ marginTop: "20px", display: "inline-block" }}
              >
                Forgot Your Password?
              </Link>
            </>
          )}
        </form>
      </div>
    </>
  );
}
