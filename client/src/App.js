import React from "react";
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotificationPage from "./pages/NotificationPage";
import Profile from "./pages/Profile";
import SearchUsers from "./pages/SearchUsers";
import UserProfile from "./pages/UserProfile";

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/notifications"
          element={<NotificationPage />}
        />

        <Route
          path="/profile"
          element={<Profile />}
        />

        <Route
          path="/search"
          element={<SearchUsers />}
        />

        <Route
          path="/users/:id"
          element={<UserProfile />}
        />

        <Route
          path="*"
          element={
            <div
              style={{
                minHeight: "70vh",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                padding: "40px"
              }}
            >
              <div
                style={{
                  fontSize: "80px",
                  fontWeight: "800",
                  color: "#111827",
                  marginBottom: "10px"
                }}
              >
                404
              </div>

              <h2
                style={{
                  margin: "0 0 10px",
                  fontSize: "28px",
                  color: "#111827"
                }}
              >
                Page Not Found
              </h2>

              <p
                style={{
                  margin: "0 0 25px",
                  color: "#6b7280",
                  fontSize: "16px"
                }}
              >
                The page you are looking for does not exist.
              </p>

              <a
                href="/"
                style={{
                  display: "inline-block",
                  padding: "11px 22px",
                  background: "#111827",
                  color: "#ffffff",
                  textDecoration: "none",
                  borderRadius: "8px",
                  fontWeight: "600"
                }}
              >
                ← Back to Home
              </a>
            </div>
          }
        />
      </Routes>
    </>
  );
}

export default App;