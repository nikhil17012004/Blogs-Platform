import { useState } from "react";
import { useAuth } from "../AuthContext";
import defaultProfile from "../assets/profile_pics/default.jpg";
import api from "../api";
import styles from "./AccountPage.module.css";
import stylesForm from "./AuthPage.module.css";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function AccountPage() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate;

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const imgSrc =
    user.image_path === "../assets/profile_pics/default.jpg"
      ? defaultProfile
      : user.image_path;

  const updateProfile = async (e) => {
    e.preventDefault();

    const form = e.currentTarget;

    const formData = new FormData(form);
    const updateData = {
      username: formData.get("username"),
      email: formData.get("email"),
    };

    try {
      const { data } = await api.patch(`/users/${user.id}`, updateData);
      setUser(data);

      toast.success("Profile updates successfully");
      form.reset();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Something went wrong");
    }
  };

  const updatePic = async (e) => {
    e.preventDefault();

    const form = e.currentTarget;

    const formData = new FormData(form);

    try {
      const { data } = await api.patch(`users/${user.id}/picture`, formData);

      setUser(data);
      toast.success("Profile picture updated successfully");

      form.reset();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Something went wrong");
    }
  };

  const changePass = async (e) => {
    e.preventDefault();

    const form = e.currentTarget;

    const formData = new FormData(form);

    const newPassword = formData.get("newPass");
    const confirmPassword = formData.get("confNewPass");

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    const updateData = {
      current_password: formData.get("currPass"),
      new_password: formData.get("newPass"),
    };

    try {
      const { data } = await api.patch("users/me/password", updateData);

      toast.success(data.message);
      form.reset();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Something went wrong");
    }
  };

  const deleteAcc = async (e) => {
    setDeleting(true);

    try {
      await api.delete(`/users/${user.id}`);

      toast.success("Account deleted successfully");

      setShowDeleteModal(false);

      logout();
      navigate("/login", { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.detail || "Something went wrong");
    } finally {
      setDeleting(false);
    }
  };

  if (!user) return null;

  return (
    <>
      <div className={styles.container}>
        <h1>Account Settings</h1>
        <div className={styles.profile}>
          <img src={imgSrc} className={styles.profilePic} />
          <span>
            {user.username}
            <br />
            {user.email}
          </span>
        </div>

        <h2>Update Profile</h2>

        <form onSubmit={updateProfile}>
          <label htmlFor="username">Username</label>
          <input type="text" id="username" name="username" required />
          <br />
          <label htmlFor="email">Email</label>
          <input type="email" id="email" name="email" required />
          <br />
          <button type="submit" className={stylesForm.submitButton}>
            Update Profile
          </button>
        </form>

        <hr />

        <h2>Profile Picture</h2>
        <form onSubmit={updatePic}>
          <input type="file" name="file" accept="image/png, image/jpeg" />
          <button type="submit" className={stylesForm.submitButton}>
            Upload
          </button>
        </form>

        <hr />

        <h2>Change Password</h2>
        <form onSubmit={changePass}>
          <label htmlFor="currPass">Current Password</label>
          <input type="password" id="currPass" name="currPass" required />
          <br />
          <label htmlFor="newPass">New Password</label>
          <input type="password" id="newPass" name="newPass" required />
          <br />
          <label htmlFor="confNewPass">Confirm New Password</label>
          <input type="password" id="confNewPass" name="confNewPass" required />
          <br />
          <button type="submit" className={stylesForm.submitButton}>
            Change Password
          </button>
        </form>

        <hr />

        <h2 style={{ color: "red" }}>Danger Zone</h2>
        <p>
          Once you delete your account, there is no going back. All your posts
          will be deleted
        </p>
        <button
          type="button"
          className={stylesForm.submitButton}
          onClick={() => setShowDeleteModal(true)}
        >
          Delete Account
        </button>

        {showDeleteModal && (
          <div className={styles.modalOverlay}>
            <div
              className={styles.modal}
              role="dialog"
              aria-modal="true"
              aria-labelledby="deleteTitle"
            >
              <h2 id="deleteTitle">Delete Account?</h2>

              <p>
                Are you sure you want to delete your account? This action cannot
                be undone. All your posts and account information will be
                permanently deleted.
              </p>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  disabled={deleting}
                >
                  Cancel
                </button>

                <button type="button" onClick={deleteAcc} disabled={deleting}>
                  {deleting ? "Deleting..." : "Yes, Delete Account"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
