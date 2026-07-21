import Notification from "../models/Notification.js";

// GET ALL NOTIFICATIONS FOR CURRENT USER
export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ receiver: req.user.id })
      .populate("sender", "name avatar")
      .populate("post", "caption image")
      .sort({ createdAt: -1 });

    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: "Cannot get notifications" });
  }
};

// GET UNREAD COUNT
export const getUnreadCount = async (req, res) => {
  try {
    const count = await Notification.countDocuments({
      receiver: req.user.id,
      read: false,
    });

    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: "Cannot get count" });
  }
};

// MARK ONE AS READ
export const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }
    if (notification.receiver.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }
    notification.read = true;
    await notification.save();

    res.json({ message: "Marked as read" });
  } catch (error) {
    res.status(500).json({ message: "Cannot update notification" });
  }
};

// MARK ALL AS READ
export const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { receiver: req.user.id, read: false },
      { read: true }
    );

    res.json({ message: "All marked as read" });
  } catch (error) {
    res.status(500).json({ message: "Cannot update notifications" });
  }
};
