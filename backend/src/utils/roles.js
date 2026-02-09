export const PERMISSIONS = {
  VIEW_ADMIN_DASHBOARD: "view.admin.dashboard",
  VIEW_ADMIN_USERS: "view.admin.users",
  VIEW_ADMIN_TICKETS: "view.admin.tickets",
  VIEW_ADMIN_ATTENDANCE: "view.admin.attendance",
  VIEW_ADMIN_ROLES: "view.admin.roles",
  MANAGE_USERS: "manage.users",
  MANAGE_ROLES: "manage.roles",
  MANAGE_TICKETS: "manage.tickets",
  VIEW_HR_DASHBOARD: "view.hr.dashboard",
  VIEW_HR_EMPLOYEES: "view.hr.employees",
  VIEW_HR_ATTENDANCE: "view.hr.attendance",
  VIEW_USER_DASHBOARD: "view.user.dashboard",
  VIEW_USER_TASKS: "view.user.tasks",
  ATTENDANCE_CLOCK: "attendance.clock",
};

export const ALL_PERMISSIONS = Object.values(PERMISSIONS);

export const SYSTEM_ROLES = [
  { key: "superadmin", name: "Super Admin" },
  { key: "admin", name: "Admin" },
  { key: "manager", name: "Manager" },
  { key: "hr", name: "HR" },
  { key: "user", name: "User" },
];

export const SYSTEM_ROLE_KEYS = SYSTEM_ROLES.map((role) => role.key);

export const ROLE_PERMISSIONS = {
  superadmin: ["*"],
  admin: [
    PERMISSIONS.VIEW_ADMIN_DASHBOARD,
    PERMISSIONS.VIEW_ADMIN_USERS,
    PERMISSIONS.VIEW_ADMIN_TICKETS,
    PERMISSIONS.VIEW_ADMIN_ATTENDANCE,
    PERMISSIONS.MANAGE_USERS,
    PERMISSIONS.MANAGE_TICKETS,
  ],
  manager: [
    PERMISSIONS.VIEW_ADMIN_DASHBOARD,
    PERMISSIONS.VIEW_ADMIN_TICKETS,
    PERMISSIONS.VIEW_ADMIN_USERS,
  ],
  hr: [
    PERMISSIONS.VIEW_HR_DASHBOARD,
    PERMISSIONS.VIEW_HR_EMPLOYEES,
    PERMISSIONS.VIEW_HR_ATTENDANCE,
    PERMISSIONS.ATTENDANCE_CLOCK,
  ],
  user: [
    PERMISSIONS.VIEW_USER_DASHBOARD,
    PERMISSIONS.VIEW_USER_TASKS,
    PERMISSIONS.ATTENDANCE_CLOCK,
  ],
};

export const isSystemRoleKey = (key) => SYSTEM_ROLE_KEYS.includes(key);

export const normalizeRoleKey = (value) => {
  if (!value) return "";
  return value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
};

export const roleKeyFromName = (name) => normalizeRoleKey(name);

export const expandPermissions = (permissions = []) => {
  if (permissions.includes("*")) return ALL_PERMISSIONS;
  return permissions;
};
