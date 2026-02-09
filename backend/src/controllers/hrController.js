import User from "../models/User.js";

export const getEmployees = async (req, res) => {
  try {
    const users = await User.find()
      .select("name email role customRole isActive createdAt")
      .populate("customRole", "name key")
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch employees" });
  }
};

export const getAttendance = async (req, res) => {
  try {
    const users = await User.find()
      .select("name email role customRole attendanceLogs isActive")
      .populate("customRole", "name key")
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch attendance" });
  }
};
