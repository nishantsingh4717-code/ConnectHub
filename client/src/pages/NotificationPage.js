import React, { useCallback, useEffect, useState } from "react";
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../services/notificationService";

const NotificationPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ============================
  // GET NOTIFICATIONS
  // ============================

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getNotifications();

      if (data.success) {
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      } else {
        setNotifications([]);
        setUnreadCount(0);
      }
    } catch (err) {
      console.error("Notification Error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load notifications"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // ============================
  // LOAD ON PAGE OPEN
  // ============================

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // ============================
  // MARK SINGLE AS READ
  // ============================

  const handleMarkAsRead = async (id) => {
    try {
      await markNotificationAsRead(id);

      setNotifications((prev) =>
        prev.map((notification) =>
          notification._id === id
            ? { ...notification, isRead: true }
            : notification
        )
      );

      setUnreadCount((prev) =>
        prev > 0 ? prev - 1 : 0
      );
    } catch (err) {
      console.error("Mark Read Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to mark notification as read"
      );
    }
  };

  // ============================
  // MARK ALL AS READ
  // ============================

  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead();

      setNotifications((prev) =>
        prev.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      console.error("Mark All Read Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to mark all notifications as read"
      );
    }
  };

  // ============================
  // GET NOTIFICATION ICON
  // ============================

  const getNotificationIcon = (type) => {
    switch (type) {
      case "follow":
        return "👤";

      case "like":
        return "❤️";

      case "comment":
        return "💬";

      case "mention":
        return "📢";

      default:
        return "🔔";
    }
  };

  // ============================
  // LOADING
  // ============================

  if (loading) {
    return (
      <div style={styles.page}>
        <div style={styles.container}>
          <div style={styles.loadingCard}>
            <div style={styles.loadingIcon}>⏳</div>
            <h2>Loading notifications...</h2>
            <p>Please wait a moment.</p>
          </div>
        </div>
      </div>
    );
  }

  // ============================
  // PAGE
  // ============================

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* HEADER */}

        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>
              🔔 Notifications
            </h1>

            <p style={styles.subtitle}>
              {unreadCount} unread notification
              {unreadCount !== 1 ? "s" : ""}
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              style={styles.markAllButton}
            >
              ✓ Mark all as read
            </button>
          )}
        </div>

        {/* ERROR */}

        {error && (
          <div style={styles.errorBox}>
            <span>⚠️</span>

            <p>{error}</p>

            <button
              onClick={fetchNotifications}
              style={styles.retryButton}
            >
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY */}

        {!error && notifications.length === 0 && (
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>🔔</div>

            <h2>No notifications yet</h2>

            <p>
              When someone likes, comments, or follows
              you, you'll see notifications here.
            </p>
          </div>
        )}

        {/* NOTIFICATIONS */}

        {!error && notifications.length > 0 && (
          <div style={styles.notificationList}>
            {notifications.map((notification) => (
              <div
                key={notification._id}
                style={{
                  ...styles.notification,
                  backgroundColor: notification.isRead
                    ? "#ffffff"
                    : "#eef5ff",
                  borderLeft: notification.isRead
                    ? "4px solid transparent"
                    : "4px solid #4f46e5",
                }}
              >
                {/* ICON */}

                <div style={styles.iconWrapper}>
                  {getNotificationIcon(
                    notification.type
                  )}
                </div>

                {/* CONTENT */}

                <div style={styles.content}>
                  <div style={styles.messageRow}>
                    <p style={styles.message}>
                      {notification.sender?.name ? (
                        <>
                          <strong>
                            {notification.sender.name}
                          </strong>{" "}
                          {notification.message}
                        </>
                      ) : (
                        notification.message ||
                        "You have a new notification."
                      )}
                    </p>

                    {!notification.isRead && (
                      <span style={styles.unreadDot} />
                    )}
                  </div>

                  <small style={styles.date}>
                    {notification.createdAt
                      ? new Date(
                          notification.createdAt
                        ).toLocaleString()
                      : ""}
                  </small>

                  {/* MARK READ */}

                  {!notification.isRead && (
                    <button
                      onClick={() =>
                        handleMarkAsRead(
                          notification._id
                        )
                      }
                      style={styles.readButton}
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ============================
// STYLES
// ============================

const styles = {
  page: {
    minHeight: "100vh",
    background:
      "linear-gradient(135deg, #f5f7fb, #eef2ff)",
    padding: "35px 20px",
  },

  container: {
    maxWidth: "850px",
    margin: "0 auto",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    marginBottom: "25px",
    background: "#ffffff",
    padding: "25px",
    borderRadius: "16px",
    boxShadow:
      "0 8px 25px rgba(0,0,0,0.06)",
  },

  title: {
    margin: 0,
    fontSize: "28px",
    fontWeight: "800",
    color: "#111827",
  },

  subtitle: {
    margin: "7px 0 0",
    color: "#777",
    fontSize: "14px",
  },

  markAllButton: {
    border: "none",
    background:
      "linear-gradient(90deg, #4f46e5, #9333ea)",
    color: "#ffffff",
    padding: "11px 17px",
    borderRadius: "9px",
    cursor: "pointer",
    fontWeight: "700",
  },

  notificationList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },

  notification: {
    display: "flex",
    alignItems: "flex-start",
    gap: "15px",
    padding: "18px",
    borderRadius: "14px",
    boxShadow:
      "0 7px 20px rgba(0,0,0,0.05)",
    transition: "0.2s",
  },

  iconWrapper: {
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    background: "#eef2ff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
    flexShrink: 0,
  },

  content: {
    flex: 1,
    minWidth: 0,
  },

  messageRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
  },

  message: {
    margin: 0,
    fontSize: "15px",
    lineHeight: "1.5",
    color: "#333",
  },

  unreadDot: {
    width: "9px",
    height: "9px",
    borderRadius: "50%",
    background: "#4f46e5",
    flexShrink: 0,
  },

  date: {
    display: "block",
    marginTop: "5px",
    color: "#888",
    fontSize: "11px",
  },

  readButton: {
    marginTop: "10px",
    padding: "7px 11px",
    border: "1px solid #d1d5db",
    borderRadius: "7px",
    cursor: "pointer",
    background: "#ffffff",
    color: "#4f46e5",
    fontWeight: "600",
    fontSize: "12px",
  },

  empty: {
    background: "#ffffff",
    borderRadius: "16px",
    padding: "65px 25px",
    textAlign: "center",
    boxShadow:
      "0 8px 25px rgba(0,0,0,0.06)",
  },

  emptyIcon: {
    fontSize: "50px",
    marginBottom: "10px",
  },

  loadingCard: {
    background: "#ffffff",
    borderRadius: "16px",
    padding: "70px 25px",
    textAlign: "center",
    boxShadow:
      "0 8px 25px rgba(0,0,0,0.06)",
  },

  loadingIcon: {
    fontSize: "40px",
  },

  errorBox: {
    background: "#fff1f2",
    border: "1px solid #fecdd3",
    color: "#be123c",
    borderRadius: "12px",
    padding: "15px",
    marginBottom: "20px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  retryButton: {
    marginLeft: "auto",
    border: "none",
    background: "#4f46e5",
    color: "#ffffff",
    padding: "8px 14px",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "600",
  },
};

export default NotificationPage;