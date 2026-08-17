const express = require("express");

const router = express.Router();

const {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  getUnreadNotificationCount,
} = require("../controllers/notificationController");

const authMiddleware = require("../middleware/authMiddleware");

// Get all notifications
router.get("/", authMiddleware, getNotifications);

// Get unread notification count
router.get(
  "/unread-count",
  authMiddleware,
  getUnreadNotificationCount
);

// Mark all as read
router.put(
  "/read-all",
  authMiddleware,
  markAllNotificationsAsRead
);

// Mark single notification as read
router.put(
  "/:id/read",
  authMiddleware,
  markNotificationAsRead
);

module.exports = router;