"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronRight,
  LogOut,
  LayoutDashboard,
  Users,
  Building2,
  FolderKanban,
  ClipboardList,
  KeyIcon,
} from "lucide-react";
import { LucideIcon } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { useAssets } from "@/data/assets";
import { useAuthStore } from "@/context/AuthContext";

interface SidebarProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

interface NavItem {
  label: string;
  icon: LucideIcon;
  href?: string;

  permission?: string;

  submenu?: boolean;
  subItems?: {
    label: string;
    icon: LucideIcon;
    href: string;
    permission?: string;
  }[];
}

// const navItems: NavItem[] = [
//   {
//     label: "Dashboard",
//     icon: LayoutDashboard,
//     href: "/dashboard",
//   },
//   {
//     label: "User",
//     icon: Users,
//     href: "/dashboard/user",
//   },
//   {
//     label: "Clients Management",
//     icon: Building2,
//     submenu: true,
//     subItems: [
//       {
//         label: "Client List",
//         icon: Users,
//         href: "/dashboard/client",
//       },
//       {
//         label: "Project List",
//         icon: FolderKanban,
//         href: "/dashboard/project",
//       },
//     ],
//   },
//   {
//     label: "Task Management",
//     icon: ClipboardList,
//     submenu: true,
//     subItems: [
//       {
//         label: "Task Board",
//         icon: FolderKanban,
//         href: "/dashboard/task",
//       },
//       {
//         label: "My Tasks",
//         icon: ClipboardList,
//         href: "/dashboard/my-task",
//       },
//     ],
//   },
//   {
//     label: "Resource Management",
//     icon: ClipboardList,
//     submenu: true,
//     subItems: [
//       {
//         label: "Resource List",
//         icon: FolderKanban,
//         href: "/dashboard/resource",
//       },
//       {
//         label: "Booking List",
//         icon: ClipboardList,
//         href: "/dashboard/booking",
//       },
//     ],
//   },
//   {
//     label: "Credentials",
//     icon: KeyIcon,
//     submenu: true,
//     subItems: [
//       {
//         label: "Credential List",
//         icon: KeyIcon,
//         href: "/dashboard/credential",
//       },
//       {
//         label: "My Credentials",
//         icon: KeyIcon,
//         href: "/dashboard/my-credential",
//       },
//     ],
//   },
// ];

const navItems: NavItem[] = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "/dashboard",
  },

  {
    label: "User",
    icon: Users,
    href: "/dashboard/user",
    permission: "create_user",
  },

  {
    label: "Clients Management",
    icon: Building2,
    submenu: true,
    subItems: [
      {
        label: "Client List",
        icon: Users,
        href: "/dashboard/client",
        permission: "create_client",
      },
      {
        label: "Project List",
        icon: FolderKanban,
        href: "/dashboard/project",
        permission: "create_project",
      },
    ],
  },

  {
    label: "Task Management",
    icon: ClipboardList,
    submenu: true,
    subItems: [
      {
        label: "Task Board",
        icon: FolderKanban,
        href: "/dashboard/task",
        permission: "create_task",
      },
      {
        label: "My Tasks",
        icon: ClipboardList,
        href: "/dashboard/my-task",
      },
    ],
  },

  {
    label: "Resource Management",
    icon: ClipboardList,
    submenu: true,
    subItems: [
      {
        label: "Resource List",
        icon: FolderKanban,
        href: "/dashboard/resource",
        permission: "create_resource",
      },
      {
        label: "Booking List",
        icon: ClipboardList,
        href: "/dashboard/booking",
        permission: "create_booking",
      },
    ],
  },

  {
    label: "Credentials",
    icon: KeyIcon,
    submenu: true,
    subItems: [
      {
        label: "Credential List",
        icon: KeyIcon,
        href: "/dashboard/credential",
        permission: "create_credential",
      },
      {
        label: "My Credentials",
        icon: KeyIcon,
        href: "/dashboard/my-credential",
      },
    ],
  },
];

export default function Sidebar({ open, setOpen }: SidebarProps) {
  const assets = useAssets();

  const router = useRouter();
  const pathname = usePathname();

  const profile = useAuthStore((state) => state.profile);
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const logout = useAuthStore((state) => state.logout);

  const [activeItem, setActiveItem] = useState("Dashboard");
  const [activeSubItem, setActiveSubItem] = useState<string | null>(null);
  const [expandedSubmenu, setExpandedSubmenu] = useState<string | null>(null);

  useEffect(() => {
    const currentItem = navItems.find((item) => {
      if (!item.href) return false;

      // exact match for dashboard
      if (item.href === "/dashboard") {
        return pathname === "/dashboard";
      }

      return pathname.startsWith(item.href);
    });

    if (currentItem) {
      setActiveItem(currentItem.label);
    }
  }, [pathname]);

  const handleItemClick = (item: NavItem) => {
    setActiveItem(item.label);
    setActiveSubItem(null);

    if (item.submenu) {
      setExpandedSubmenu(expandedSubmenu === item.label ? null : item.label);
      return;
    }

    if (item.href) {
      router.push(item.href);
      setOpen(false);
    }
  };

  const handleSubItemClick = (
    parent: NavItem,
    sub: { label: string; href: string },
  ) => {
    setActiveItem(parent.label);
    setActiveSubItem(sub.label);
    router.push(sub.href);
    setOpen(false);
  };


  // const filteredNavItems =
  //   profile?.type === "employee"
  //     ? navItems
  //       .filter(
  //         (item) =>
  //           item.label === "Dashboard" ||
  //           (item.label === "Task Management") ||
  //           (item.label === "Credentials")
  //       )
  //       .map((item) => {
  //         if (item.label === "Task Management") {
  //           return {
  //             ...item,
  //             subItems: item.subItems?.filter(
  //               (sub) => sub.label === "My Tasks"
  //             ),
  //           };
  //         }

  //         if (item.label === "Credentials") {
  //           return {
  //             ...item,
  //             subItems: item.subItems?.filter(
  //               (sub) => sub.label === "My Credentials"
  //             ),
  //           };
  //         }

  //         return item;
  //       })
  //     : navItems;

  const filteredNavItems = navItems
    .map((item) => {
      // Admin & Super Admin
      if (
        profile?.type === "admin" ||
        profile?.type === "super-admin"
      ) {
        return item;
      }

      // Employee

      if (!item.submenu) {
        if (!item.permission) return item;

        return hasPermission(item.permission)
          ? item
          : null;
      }

      const allowedSubItems =
        item.subItems?.filter((sub) => {
          if (!sub.permission) return true;

          return hasPermission(sub.permission);
        }) || [];

      if (allowedSubItems.length === 0) {
        return null;
      }

      return {
        ...item,
        subItems: allowedSubItems,
      };
    })
    .filter(Boolean) as NavItem[];

  return (
    <>
      {/* Mobile Overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-[#161719] lg:hidden z-30"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-screen w-64 bg-[#161719] border-r border-white/10 overflow-y-auto z-40
          transform transition-transform duration-300
          ${open ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        {/* Logo */}
        <div className="w-full py-4 flex justify-center items-center border-b border-white/10">
          <Link href="/" className="flex items-center mx-auto">
            {/* <Image
              src={assets.logo}
              alt="Buzzlink Logo"
              width={180}
              height={36}
              priority
            /> */}
            <span className="font-bold text-2xl sm:text-3xl uppercase text-white font">Task Manager</span>
          </Link>
        </div>

        {/* Navigation */}
        <div className="px-0 py-4">
          <nav className="space-y-2 px-3">
            {/* {navItems.map((item, index) => { */}
            {filteredNavItems.map((item, index) => {
              const Icon = item.icon;

              return (
                <div key={index}>
                  <button
                    onClick={() => handleItemClick(item)}
                    className={`w-full px-4 py-3 rounded-lg flex items-center gap-3 text-sm hover:hover:bg-white/5 transition cursor-pointer ${activeItem === item.label
                      ? "text-white"
                      : "text-white/80  hover:text-white"
                      }`}
                  >
                    <Icon size={18} className="shrink-0" />
                    <span className="flex-1 text-left">{item.label}</span>

                    {item.submenu && (
                      <ChevronRight
                        size={16}
                        className={`transition-transform ${expandedSubmenu === item.label ? "rotate-90" : ""
                          }`}
                      />
                    )}
                  </button>

                  {/* Submenu */}
                  {item.submenu && expandedSubmenu === item.label && (
                    <div className="mt-1 space-y-1">
                      {item.subItems?.map((sub) => {
                        const SubIcon = sub.icon;

                        return (
                          <button
                            key={sub.label}
                            onClick={() => handleSubItemClick(item, sub)}
                            className={`w-full px-4 py-2 rounded-lg flex items-center gap-3 text-sm transition cursor-pointer ${activeSubItem === sub.label
                              ? "bg-black text-white"
                              : "text-white/80 hover:bg-black hover:text-white"
                              }`}
                          >
                            <SubIcon size={16} className="shrink-0" />
                            <span className="flex-1 text-left">
                              {sub.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* User Profile Section */}
        <div
          onClick={logout}
          className="absolute bottom-0 left-0 w-full border-t border-white/10 p-4 group flex items-center gap-3 transition cursor-pointer"
        >
          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-black font-bold text-sm group-hover:opacity-90 capitalize overflow-hidden">
            <h3 className="text-sm">{profile?.name?.[0] || "C"}</h3>
          </div>

          <div className="flex-1">
            <p className="text-sm font-semibold text-white group-hover:text-red-400 transition">
              {profile?.name || "Customer"}
            </p>
            <p className="text-xs text-white/60 group-hover:text-red-400 transition">
              Customer
            </p>
          </div>

          <LogOut
            size={18}
            className="text-white/60 group-hover:text-red-400 transition"
          />
        </div>
      </aside>
    </>
  );
}
