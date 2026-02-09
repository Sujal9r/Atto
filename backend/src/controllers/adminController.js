import User from "../models/User.js";
import Ticket from "../models/Ticket.js";
import Role from "../models/Role.js";

// Get all users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .populate("customRole", "name key permissions")
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch users" });
  }
};

// Get single user
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password")
      .populate("customRole", "name key permissions");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch user" });
  }
};

// Create user/admin
export const createUser = async (req, res) => {
  try {
    const { name, email, password, role, customRoleId } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    const userRole = role || "user";

    if (userRole === "custom" && !customRoleId) {
      return res.status(400).json({ message: "Custom role is required" });
    }
    if (userRole === "custom") {
      const roleExists = await Role.findById(customRoleId).select("_id");
      if (!roleExists) {
        return res.status(400).json({ message: "Custom role not found" });
      }
    }

    const user = await User.create({
      name,
      email,
      password,
      role: userRole,
      customRole: userRole === "custom" ? customRoleId || null : null,
    });

    res.status(201).json({
      message: "User created successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        customRole: user.customRole,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to create user" });
  }
};

// Update user
export const updateUser = async (req, res) => {
  try {
    const { name, email, role, isActive, customRoleId } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (role) {
      if (role === "custom" && !customRoleId) {
        return res.status(400).json({ message: "Custom role is required" });
      }
      if (role === "custom") {
        const roleExists = await Role.findById(customRoleId).select("_id");
        if (!roleExists) {
          return res.status(400).json({ message: "Custom role not found" });
        }
      }
      user.role = role;
      user.customRole = role === "custom" ? customRoleId || null : null;
    }
    if (isActive !== undefined) user.isActive = isActive;

    await user.save();

    res.json({
      message: "User updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        customRole: user.customRole,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update user" });
  }
};

// Delete user
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Don't allow deleting yourself
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "Cannot delete your own account" });
    }

    await User.findByIdAndDelete(req.params.id);

    res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete user" });
  }
};

// Get admin dashboard stats
export const getAdminDashboard = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalTickets = await Ticket.countDocuments();
    const pendingTickets = await Ticket.countDocuments({ status: "pending" });
    const startedTickets = await Ticket.countDocuments({ status: "started" });
    const completedTickets = await Ticket.countDocuments({ status: "completed" });

    // Get all users with their attendance
    const users = await User.find()
      .select("name email role attendanceLogs isActive")
      .sort({ createdAt: -1 });

    // Get all tickets with details
    const tickets = await Ticket.find()
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      stats: {
        totalUsers,
        totalTickets,
        pendingTickets,
        startedTickets,
        completedTickets,
      },
      users,
      recentTickets: tickets,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch dashboard data" });
  }
};

// Get user attendance logs
export const getUserAttendance = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("attendanceLogs name email");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
      attendanceLogs: user.attendanceLogs,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch attendance" });
  }
};

// Get all users attendance
export const getAllUsersAttendance = async (req, res) => {
  try {
    const users = await User.find()
      .select("name email role attendanceLogs")
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch attendance" });
  }
};
