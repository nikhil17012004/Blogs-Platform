import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import api from "./api";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadUser() {
      if (!localStorage.getItem("token")) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await api.get("/users/me");
        setUser(data);
      } catch (err) {
        if (err.response?.status === 401) localStorage.removeItem("token");
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem("token");
  }, []);

  const login = useCallback(
    async (formData) => {
      const { data } = await api.post("/users/token", formData);
      localStorage.setItem("token", data.access_token);
      try {
        const { data: me } = await api.get("users/me");
        setUser(me);

        navigate("/home");

        return me;
      } catch (err) {
        localStorage.removeItem("token");
        throw err;
      }
    },
    [navigate],
  );

  const register = useCallback(
    async (formData) => {
      const reg_data = {
        username: formData.get("username"),
        email: formData.get("email"),
        password: formData.get("password"),
      };
      const { data } = await api.post("/users/", reg_data);
      navigate("/login");
      return data;
    },
    [navigate],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        isAuthenticated: !!user,
        login,
        logout,
        register,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
