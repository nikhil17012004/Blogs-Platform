import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api.js";
import authStyles from "./AuthPage.module.css";
import styles from "./NewBlog.module.css";

export default function NewPost() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    content: "",
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({
    title: false,
    content: false,
  });

  const [busy, setBusy] = useState(false);

  function validateField(name, value) {
    if (name === "title") {
      if (!value.trim()) {
        return "Title is required.";
      }

      if (value.trim().length > 100) {
        return "Title cannot exceed 100 characters.";
      }
    }

    if (name === "content") {
      if (!value.trim()) {
        return "Content is required.";
      }
    }

    return "";
  }

  function validateForm() {
    const newErrors = {
      title: validateField("title", formData.title),
      content: validateField("content", formData.content),
    };

    setErrors(newErrors);

    return !Object.values(newErrors).some(Boolean);
  }

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (touched[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: validateField(name, value),
      }));
    }
  }

  function handleBlur(e) {
    const { name, value } = e.target;

    setTouched((prev) => ({
      ...prev,
      [name]: true,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: validateField(name, value),
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setTouched({
      title: true,
      content: true,
    });

    if (!validateForm()) {
      return;
    }

    setBusy(true);

    try {
      await api.post("/posts", {
        title: formData.title.trim(),
        content: formData.content.trim(),
      });

      toast.success("Post created successfully!");

      navigate("/home");
    } catch (error) {
      const detail = error.response?.data?.detail;

      if (Array.isArray(detail)) {
        setErrors({
          title: detail.find((e) => e.loc?.at(-1) === "title")?.msg || "",
          content: detail.find((e) => e.loc?.at(-1) === "content")?.msg || "",
        });
      } else {
        toast.error(detail || "Unable to create post. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.page}>
      <form
        className={`${authStyles.form} ${styles.form}`}
        onSubmit={handleSubmit}
        noValidate
      >
        <h2 className={styles.heading}>Create a New Post</h2>

        <p className={styles.subtitle}>
          Share your thoughts with the community.
        </p>

        <label htmlFor="title">Title</label>

        <input
          type="text"
          id="title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Enter your post title"
          maxLength={100}
          className={errors.title ? styles.invalid : ""}
          disabled={busy}
        />

        <div className={styles.fieldFooter}>
          <span id="titleError" className={authStyles.error}>
            {errors.title}
          </span>

          <span className={styles.charCount}>{formData.title.length}/100</span>
        </div>

        <label htmlFor="content">Content</label>

        <textarea
          id="content"
          name="content"
          value={formData.content}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Write your post here..."
          rows={10}
          className={errors.content ? styles.invalid : ""}
          disabled={busy}
        />

        <span id="contentError" className={authStyles.error}>
          {errors.content}
        </span>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={() => navigate("/home")}
            disabled={busy}
          >
            Cancel
          </button>

          <button
            type="submit"
            className={authStyles.submitButton}
            disabled={busy}
          >
            {busy ? "Publishing..." : "Publish Post"}
          </button>
        </div>
      </form>
    </div>
  );
}
