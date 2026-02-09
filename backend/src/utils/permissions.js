import Role from "../models/Role.js";
import { ROLE_PERMISSIONS, expandPermissions } from "./roles.js";

export const resolveUserPermissions = async (user) => {
  if (!user) return [];

  if (user.role === "superadmin") {
    return expandPermissions(["*"]);
  }

  if (user.role === "custom") {
    const roleDoc =
      user.customRole && user.customRole.permissions
        ? user.customRole
        : user.customRole
        ? await Role.findById(user.customRole).select("permissions")
        : null;

    return expandPermissions(roleDoc?.permissions || []);
  }

  return expandPermissions(ROLE_PERMISSIONS[user.role] || []);
};
