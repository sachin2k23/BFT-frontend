import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../api/api"; // axios client

const AuthContext = createContext(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  // Auto-login from localStorage (JWT)
  useEffect(() => {
    const savedUser = localStorage.getItem("finance_user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // LOGIN (REAL BACKEND)
  const login = async (email, password) => {
    try {
      // fetch("http://127.0.0.1:8000/api/auth/login", {
    //   method: "POST",
    //   headers: { "Content-Type": "application/x-www-form-urlencoded" },
    //   body: new URLSearchParams({
    //     username: email,
    //     password: password
    //   })
    // });
    
      // const res = await api.post("/auth/token", {
      //   username: email,
      //   password: password,
      // });
      const res = await api.post("/auth/login", {
        username: email,
        password: password,
      });

      // const { access_token, user: userData } = res.data;

      // // Save token + user info
      // localStorage.setItem("finance_token", access_token);
      // localStorage.setItem("finance_user", JSON.stringify(userData));

      setUser(userData);
      return true;
    } catch (err) {
      console.error("Login failed:", err);
      return false;
    }
  };

  // SIGNUP (REAL BACKEND)
  const signup = async (email, password, username) => {
    console.log(email,password,username)
    try {
      const res = await api.post("/auth/register", {
        email,
        password,
        username,   // ✅ matches schema
      });
  
      return await login(username, password);
    } catch (err) {
      console.error("Signup error:", err);
      return false;
    }
  };
  

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("finance_token");
    localStorage.removeItem("finance_user");
    setUser(null);
  };

  // UPDATE USER (profile / settings)
  const updateUser = (userData) => {
    const updated = { ...user, ...userData };
    localStorage.setItem("finance_user", JSON.stringify(updated));
    setUser(updated);
  };

  return (
    <AuthContext.Provider
      value={{ user, login, signup, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};
