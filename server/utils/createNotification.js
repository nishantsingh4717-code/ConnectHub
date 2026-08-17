const Notification = require("../models/Notification");

const createNotification = async ({
  recipient,
  sender,
  type,
  message,
}) => {
  try {
    // Khud ko notification mat bhejo
    if (recipient.toString() === sender.toString()) {
      return null;
    }

    const notification = await Notification.create({
      recipient,
      sender,
      type,
      message,
      isRead: false,
    });

    return notification;
  } catch (error) {
    console.error(
      "Create Notification Error:",
      error
    );

    return null;
  }
};

module.exports = createNotification;