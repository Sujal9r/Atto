import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getAdminDashboard,
  getUserAttendance,
  getAllUsersAttendance,
} from "../controllers/adminController.js";

const router = express.Router();

// All routes require admin role 
router.use(protect);
router.use(authorizeRoles("admin", "superadmin"));

// Dashboard
router.get("/dashboard", getAdminDashboard);

// User management ka
router.get("/users", getAllUsers);
router.get("/users/:id", getUserById);
router.post("/users", createUser);
router.put("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);

// Attendance ka
router.get("/attendance", getAllUsersAttendance);
router.get("/attendance/:id", getUserAttendance);

export default router;
