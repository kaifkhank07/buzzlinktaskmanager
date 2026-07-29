import { uniqueId } from "lodash";
import {
  IconLayoutDashboard,
  IconUsers,
  IconUserShield,
  IconUserCog,
  IconBriefcase,
  IconFolders,
  IconChecklist,
  IconDeviceDesktop,
  IconCalendarEvent,
  IconKey,
  IconSettings,
} from "@tabler/icons-react";

const Menuitems = [
  {
    id: uniqueId(),
    title: "Modern",
    icon: IconLayoutDashboard,
    href: "/dashboards/modern",
  },

  {
    id: uniqueId(),
    title: "Customer List",
    icon: IconUsers,
    href: "/dashboards/customer-list",
  },

  {
    id: uniqueId(),
    title: "User Management",
    icon: IconUserShield,
    href: "/admin/user-management",
    children: [
      {
        id: uniqueId(),
        title: "Roles",
        icon: IconSettings,
        href: "/dashboards/role-list",
      },
      {
        id: uniqueId(),
        title: "Users",
        icon: IconUserCog,
        href: "/dashboards/user-list",
      },
      {
        id: uniqueId(),
        title: "Permission",
        icon: IconUserCog,
        href: "/dashboards/permission-list",
      },
    ],
  },

  {
    id: uniqueId(),
    title: "Client List",
    icon: IconBriefcase,
    href: "/dashboards/client-list",
  },

  {
    id: uniqueId(),
    title: "Project List",
    icon: IconFolders,
    href: "/dashboards/project-list",
  },

  {
    id: uniqueId(),
    title: "Task List",
    icon: IconChecklist,
    href: "/dashboards/task-list",
  },

  {
    id: uniqueId(),
    title: "Resource Management",
    icon: IconDeviceDesktop,
    href: "/admin/resource-management",
    children: [
      {
        id: uniqueId(),
        title: "Resource List",
        icon: IconDeviceDesktop,
        href: "/dashboards/resource-list",
      },
      {
        id: uniqueId(),
        title: "Booking List",
        icon: IconCalendarEvent,
        href: "/dashboards/booking-list",
      },
    ],
  },

  {
    id: uniqueId(),
    title: "Credential List",
    icon: IconKey,
    href: "/dashboards/credential-list",
  },
];

export default Menuitems;