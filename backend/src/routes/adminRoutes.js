import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { authorizePermissions } from "../middlewares/permissionMiddleware.js";
import { PERMISSIONS } from "../utils/roles.js";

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

router.use(protect);

// Dashboard
router.get(
  "/dashboard",
  authorizePermissions(PERMISSIONS.VIEW_ADMIN_DASHBOARD),
  getAdminDashboard
);

// User management
router.get(
  "/users",
  authorizePermissions(PERMISSIONS.VIEW_ADMIN_USERS),
  getAllUsers
);
router.get(
  "/users/:id",
  authorizePermissions(PERMISSIONS.VIEW_ADMIN_USERS),
  getUserById
);
router.post(
  "/users",
  authorizePermissions(PERMISSIONS.MANAGE_USERS),
  createUser
);
router.put(
  "/users/:id",
  authorizePermissions(PERMISSIONS.MANAGE_USERS),
  updateUser
);
router.delete(
  "/users/:id",
  authorizePermissions(PERMISSIONS.MANAGE_USERS),
  deleteUser
);

// Attendance
router.get(
  "/attendance",
  authorizePermissions(PERMISSIONS.VIEW_ADMIN_ATTENDANCE),
  getAllUsersAttendance
);
router.get(
  "/attendance/:id",
  authorizePermissions(PERMISSIONS.VIEW_ADMIN_ATTENDANCE),
  getUserAttendance
);

export default router;
