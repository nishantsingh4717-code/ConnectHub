import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:5000/api";

function Navbar() {
  const navigate = useNavigate();

  const [unreadCount, setUnreadCount] = useState(0);

  const token = localStorage.getItem("token");

  // ==========================================
  // GET UNREAD NOTIFICATIONS
  // ==========================================
  const fetchUnreadNotifications = useCallback(async () => {
    if (!token) {
      setUnreadCount(0);
      return;
    }

    try {
      const response = await axios.get(
        `${API_URL}/notifications`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setUnreadCount(response.data.unreadCount || 0);
      }
    } catch (error) {
      console.error(
        "Unread Notification Error:",
        error
      );

      if (error.response?.status === 401) {
        setUnreadCount(0);
      }
    }
  }, [token]);

  // ==========================================
  // LOAD NOTIFICATIONS
  // ==========================================
  useEffect(() => {
    fetchUnreadNotifications();

    const interval = setInterval(() => {
      fetchUnreadNotifications();
    }, 30000);

    return () => {
      clearInterval(interval);
    };
  }, [fetchUnreadNotifications]);

  // ==========================================
  // LOGOUT
  // ==========================================
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUnreadCount(0);

    navigate("/login");
  };

  return (
    <nav style={styles.navbar}>
      <div style={styles.container}>

        {/* LOGO */}
        <Link to="/" style={styles.logo}>
          ConnectHub
        </Link>

        {/* NAVIGATION LINKS */}
        <div style={styles.navLinks}>

          {/* HOME */}
          <Link to="/" style={styles.link}>
            Home
          </Link>

          {/* LOGGED IN USER */}
          {token && (
            <>
              {/* PROFILE */}
              <Link
                to="/profile"
                style={styles.link}
              >
                Profile
              </Link>

              {/* NOTIFICATIONS */}
              <Link
                to="/notifications"
                style={styles.notificationLink}
                title="Notifications"
              >
                🔔

                {unreadCount > 0 && (
                  <span style={styles.badge}>
                    {unreadCount > 99
                      ? "99+"
                      : unreadCount}
                  </span>
                )}
              </Link>

              {/* LOGOUT */}
              <button
                onClick={handleLogout}
                style={styles.logoutButton}
              >
                Logout
              </button>
            </>
          )}

          {/* LOGGED OUT USER */}
          {!token && (
            <>
              <Link
                to="/login"
                style={styles.link}
              >
                Login
              </Link>

              <Link
                to="/register"
                style={styles.registerButton}
              >
                Register
              </Link>
            </>
          )}

        </div>
      </div>
    </nav>
  );
}

// ==========================================
// STYLES
// ==========================================

const styles = {
  navbar: {
    width: "100%",
    background: "#111827",
    color: "#fff",
    position: "sticky",
    top: 0,
    zIndex: 1000,
    boxShadow:
      "0 4px 15px rgba(0,0,0,0.1)",
  },

  container: {
    maxWidth: "1100px",
    margin: "0 auto",
    padding: "15px 20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },

  logo: {
    color: "#fff",
    textDecoration: "none",
    fontSize: "24px",
    fontWeight: "800",
  },

  navLinks: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
  },

  link: {
    color: "#fff",
    textDecoration: "none",
    fontSize: "15px",
    fontWeight: "600",
  },

  notificationLink: {
    position: "relative",
    color: "#fff",
    textDecoration: "none",
    fontSize: "22px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },

  badge: {
    position: "absolute",
    top: "-9px",
    right: "-12px",
    minWidth: "18px",
    height: "18px",
    padding: "0 4px",
    borderRadius: "20px",
    background: "#ef4444",
    color: "#fff",
    fontSize: "10px",
    fontWeight: "700",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  logoutButton: {
    border: "none",
    background: "#ef4444",
    color: "#fff",
    padding: "9px 15px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },

  registerButton: {
    background: "#4f46e5",
    color: "#fff",
    textDecoration: "none",
    padding: "9px 15px",
    borderRadius: "8px",
    fontWeight: "600",
  },
};

export default Navbar;