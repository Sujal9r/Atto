import Role from "../models/Role.js";
import User from "../models/User.js";
import {
  SYSTEM_ROLES,
  ALL_PERMISSIONS,
  ROLE_PERMISSIONS,
  expandPermissions,
  isSystemRoleKey,
  normalizeRoleKey,
  roleKeyFromName,
} from "../utils/roles.js";

const serializeRole = (roleDoc) => ({
  id: roleDoc._id.toString(),
  key: roleDoc.key,
  name: roleDoc.name,
  permissions: roleDoc.permissions || [],
  isSystem: !!roleDoc.isSystem,
});

export const listRoles = async (req, res) => {
  try {
    const [customRoles, systemOverrides] = await Promise.all([
      Role.find({ isSystem: false }).sort({ createdAt: -1 }),
      Role.find({ isSystem: true }),
    ]);

    const overridesByKey = systemOverrides.reduce((acc, role) => {
      acc[role.key] = role;
      return acc;
    }, {});
    const systemRoles = SYSTEM_ROLES.map((role) => ({
      id: role.key,
      key: role.key,
      name: overridesByKey[role.key]?.name || role.name,
      permissions: expandPermissions(
        overridesByKey[role.key]?.permissions || ROLE_PERMISSIONS[role.key] || [],
      ),
      isSystem: true,
    }));

    res.json({
      roles: [...systemRoles, ...customRoles.map(serializeRole)],
      availablePermissions: ALL_PERMISSIONS,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch roles" });
  }
};

export const createRole = async (req, res) => {
  try {
    const { name, key, permissions } = req.body;
    if (!name || !name.toString().trim()) {
      return res.status(400).json({ message: "Role name is required" });
    }

    const derivedKey = key ? normalizeRoleKey(key) : roleKeyFromName(name);
    if (!derivedKey) {
      return res.status(400).json({ message: "Role key is invalid" });
    }

    if (isSystemRoleKey(derivedKey)) {
      return res.status(400).json({ message: "Role key is reserved" });
    }

    const existing = await Role.findOne({ key: derivedKey });
    if (existing) {
      return res.status(400).json({ message: "Role already exists" });
    }

    const filteredPermissions = Array.isArray(permissions)
      ? permissions.filter((perm) => ALL_PERMISSIONS.includes(perm))
      : [];

    const role = await Role.create({
      name: name.toString().trim(),
      key: derivedKey,
      slug: derivedKey,
      permissions: filteredPermissions,
      isSystem: false,
    });

    res.status(201).json({ role: serializeRole(role) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to create role" });
  }
};

export const updateRole = async (req, res) => {
  try {
    const roleId = req.params.id;

    if (isSystemRoleKey(roleId)) {
      if (roleId === "superadmin") {
        return res.status(400).json({ message: "Cannot edit Super Admin role" });
      }

      const { name, permissions } = req.body;
      const payload = {
        name: name && name.toString().trim() ? name.toString().trim() : roleId,
        slug: roleId,
        permissions: Array.isArray(permissions)
          ? permissions.filter((perm) => ALL_PERMISSIONS.includes(perm))
          : [],
      };

      const systemRole = await Role.findOneAndUpdate(
        { key: roleId, isSystem: true },
        { $set: payload },
        { new: true, upsert: true },
      );

      return res.json({ role: serializeRole(systemRole) });
    }

    const role = await Role.findById(roleId);
    if (!role) {
      return res.status(404).json({ message: "Role not found" });
    }

    if (role.isSystem) {
      return res.status(400).json({ message: "System roles cannot be edited" });
    }

    const { name, permissions } = req.body;
    if (name && name.toString().trim()) {
      role.name = name.toString().trim();
    }

    if (!role.slug && role.key) {
      role.slug = role.key;
    }

    if (Array.isArray(permissions)) {
      role.permissions = permissions.filter((perm) => ALL_PERMISSIONS.includes(perm));
    }

    await role.save();

    res.json({ role: serializeRole(role) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update role" });
  }
};

export const deleteRole = async (req, res) => {
  try {
    const roleId = req.params.id;

    if (isSystemRoleKey(roleId)) {
      if (roleId === "superadmin") {
        return res.status(400).json({ message: "Cannot delete Super Admin role" });
      }
      await Role.findOneAndDelete({ key: roleId, isSystem: true });
      return res.json({ message: "Role reset to defaults" });
    }

    const role = await Role.findById(roleId);
    if (!role) {
      return res.status(404).json({ message: "Role not found" });
    }

    const assignedUser = await User.findOne({ customRole: role._id }).select("_id");
    if (assignedUser) {
      return res
        .status(400)
        .json({ message: "Role is assigned to users. Reassign users first." });
    }

    await Role.findByIdAndDelete(roleId);
    res.json({ message: "Role deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete role" });
  }
};
