import { createContext, useState, useContext, useCallback } from "react";

export const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const getStoredUser = () => {
  try {
    const saved = localStorage.getItem("grievance_user");
    return saved ? JSON.parse(saved) : null;
  } catch {
    localStorage.removeItem("grievance_user");
    localStorage.removeItem("grievance_token");
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getStoredUser);

  const login = useCallback(({ user: userData, token }) => {
    if (!userData || !token) throw new Error("Invalid login response");
    localStorage.setItem("grievance_user", JSON.stringify(userData));
    localStorage.setItem("grievance_token", token);
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("grievance_user");
    localStorage.removeItem("grievance_token");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
