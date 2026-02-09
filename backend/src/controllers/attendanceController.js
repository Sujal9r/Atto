import User from "../models/User.js";

export const clockIn = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (!user.isActive) {
      return res.status(403).json({ message: "Account is disabled" });
    }

    const lastLog = user.attendanceLogs[user.attendanceLogs.length - 1];
    if (lastLog && !lastLog.checkOut) {
      return res.status(400).json({ message: "Already clocked in" });
    }

    user.attendanceLogs.push({ checkIn: new Date() });
    await user.save();

    res.json({ message: "Clocked in", attendanceLogs: user.attendanceLogs });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to clock in" });
  }
};

export const clockOut = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const lastLog = user.attendanceLogs[user.attendanceLogs.length - 1];
    if (!lastLog || lastLog.checkOut) {
      return res.status(400).json({ message: "No active clock-in" });
    }

    const checkOutTime = new Date();
    lastLog.checkOut = checkOutTime;
    const duration = Math.floor((checkOutTime - lastLog.checkIn) / (1000 * 60));
    lastLog.duration = duration;

    await user.save();

    res.json({ message: "Clocked out", attendanceLogs: user.attendanceLogs });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to clock out" });
  }
};
