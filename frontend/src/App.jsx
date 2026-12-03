import "./App.css";
import Navbar from "./components/Navbar";
import { useAuth } from "./AuthContext";
import { Navigate, Route, Routes } from "react-router-dom";
import AuthPage from "./components/AuthPage";
import Home from "./components/Home";
import UserPosts from "./components/UserPosts";
import AccountPage from "./components/AccountPage";
import NewBlog from "./components/NewBlog";
import ForgotPassword from "./components/ForgotPassword";

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <>
        <Navbar />
        <p>Loading...</p>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <Routes>
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/home" replace />
            ) : (
              <AuthPage key="login" mode="login" />
            )
          }
        />
        <Route
          path="/register"
          element={
            user ? (
              <Navigate to="/home" replace />
            ) : (
              <AuthPage key="register" mode="register" />
            )
          }
        />

        <Route
          path="/blogs/new"
          element={user ? <NewBlog /> : <Navigate to="/login" />}
        />

        <Route path="/home" element={<Home />} />

        <Route path="/users/:user_id" element={<UserPosts />} />

        <Route
          path="/account"
          element={user ? <AccountPage /> : <Navigate to="/login" />}
        />

        <Route
          path="/forgot-password"
          element={user ? <Navigate to="/home" replace /> : <ForgotPassword />}
        />

        <Route path="*" element={<Home />} />
      </Routes>
    </>
  );
}

export default App;
