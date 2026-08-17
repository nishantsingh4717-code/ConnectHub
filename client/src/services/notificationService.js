import axios from "axios";

const API_URL = "http://localhost:5000/api/notifications";

// ==========================================
// AUTH CONFIG
// ==========================================
const getAuthConfig = () => {
  const token = localStorage.getItem("token");

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// ==========================================
// GET ALL NOTIFICATIONS
// ==========================================
export const getNotifications = async () => {
  const response = await axios.get(
    API_URL,
    getAuthConfig()
  );

  return response.data;
};

// ==========================================
// GET UNREAD NOTIFICATION COUNT
// ==========================================
export const getUnreadNotificationCount = async () => {
  const response = await axios.get(
    `${API_URL}/unread-count`,
    getAuthConfig()
  );

  return response.data;
};

// ==========================================
// MARK ONE NOTIFICATION AS READ
// ==========================================
export const markNotificationAsRead = async (id) => {
  const response = await axios.put(
    `${API_URL}/${id}/read`,
    {},
    getAuthConfig()
  );

  return response.data;
};

// ==========================================
// MARK ALL NOTIFICATIONS AS READ
// ==========================================
export const markAllNotificationsAsRead = async () => {
  const response = await axios.put(
    `${API_URL}/read-all`,
    {},
    getAuthConfig()
  );

  return response.data;
};