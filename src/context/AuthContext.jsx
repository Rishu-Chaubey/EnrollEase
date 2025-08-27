import React, { createContext, useContext, useMemo, useState, useEffect } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // { email, role }

  // 🚀 Load user from localStorage on first render
  useEffect(() => {
    const storedUser = localStorage.getItem("authUser");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // 📌 Sign in function (saves to state + localStorage)
  const signin = (payload) => {
    setUser(payload);
    localStorage.setItem("authUser", JSON.stringify(payload)); 
  };

  // 📌 Sign out function (remove from state + localStorage)
  const signout = () => {
    setUser(null);
    localStorage.removeItem("authUser");
  };

  const value = useMemo(() => ({ user, signin, signout }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
