import { createContext, useContext, useState, useEffect } from "react";
import { loginUser, logoutUser } from "../api/authApi";
import { getMe } from "../api/userApi";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("access_token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      const decoded = jwtDecode(token);
      const roles = decoded?.realm_access?.roles || [];
      getMe()
        .then((res) =>
          setUser({
            ...res.data,
            roles,
          }),
        )
        .catch(() => {
          setToken(null);
          localStorage.removeItem("access_token");
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (email, password) => {
    const res = await loginUser(email, password);
    const { access_token } = res.data;

    localStorage.setItem("access_token", access_token);
    setToken(access_token);

    const decoded = jwtDecode(access_token);

    const roles = decoded?.realm_access?.roles || [];

    const userRes = await getMe();

    setUser({
      ...userRes.data,
      roles,
    });
  };

  const logout = () => {
    logoutUser().catch(() => {});
    localStorage.removeItem("access_token");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
