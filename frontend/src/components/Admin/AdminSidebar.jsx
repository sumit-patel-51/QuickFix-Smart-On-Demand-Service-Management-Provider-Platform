
import React from "react";

import {
  LayoutDashboard,
  Users,
  UserCog,
  Wrench,
  ClipboardList,
  Settings,
  LogOut,
  X,
  ChevronRight,
  Star,
  ChevronLeft,
  HelpCircle,
  Headset,
  ChevronRight as ExpandIcon,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const AdminSidebar = ({
  isOpen,
  onClose,
  onLogout,
  collapsed = false,
  onToggle,
}) => {
  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Customers",
      path: "/admin/users",
      icon: Users,
    },
    {
      name: "Service Providers",
      path: "/admin/providers",
      icon: UserCog,
    },
    {
      name: "Services",
      path: "/admin/services",
      icon: Wrench,
    },
    {
      name: "Service Requests",
      path: "/admin/requests",
      icon: ClipboardList,
    },
  ];

  const managementItems = [
    {
      name: "Feedback",
      path: "/admin/feedback",
      icon: Star,
    },
    {
      name: "FAQ Management",
      path: "/admin/faqs",
      icon: HelpCircle,
    },
    {
      name: "Support Requests",
      path: "/admin/support-requests",
      icon: Headset,
    },
  ];

  const accountItems = [
    {
      name: "My Profile",
      path: "/admin/profile",
      icon: Settings,
    },
  ];

  const renderMenu = (items) =>
    items.map((item) => {
      const Icon = item.icon;

      return (
        <NavLink
          key={item.name}
          to={item.path}
          onClick={onClose}
          title={collapsed ? item.name : ""}
          className={({ isActive }) =>
            `group flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
              isActive
                ? "bg-blue-600 text-white shadow-sm shadow-blue-200"
                : "text-slate-600 hover:bg-blue-50 hover:text-blue-600"
            } ${collapsed ? "justify-center" : "justify-between"}`
          }
        >
          {({ isActive }) => (
            <>
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    isActive
                      ? "bg-white/15"
                      : "bg-slate-50 group-hover:bg-blue-100"
                  }`}
                >
                  <Icon
                    size={17}
                    strokeWidth={isActive ? 2.3 : 2}
                    className={
                      isActive
                        ? "text-white"
                        : "text-slate-400 group-hover:text-blue-600"
                    }
                  />
                </div>

                {!collapsed && (
                  <span className="truncate">{item.name}</span>
                )}
              </div>

              {!collapsed && (
                <ChevronRight
                  size={15}
                  className={`shrink-0 transition-all duration-200 ${
                    isActive
                      ? "text-white/80 opacity-100"
                      : "-translate-x-1 text-blue-500 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                  }`}
                />
              )}
            </>
          )}
        </NavLink>
      );
    });

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen flex-col border-r border-slate-200 bg-white transition-all duration-300
          ${collapsed ? "w-20" : "w-64"}
          ${
            isOpen
              ? "translate-x-0 shadow-2xl"
              : "-translate-x-full"
          }
          lg:translate-x-0
        `}
      >
        {/* Brand / Admin Logo */}
        <div
          className={`flex h-20 shrink-0 items-center border-b border-slate-100 ${
            collapsed
              ? "justify-center px-2"
              : "justify-between px-4"
          }`}
        >
          <div className="flex min-w-0 items-center justify-center">
            <img
              src="/Quick_Admin_Logos/admintext.png"
              alt="QuickService Admin Logo"
              title="QuickService Admin Portal"
              className={`object-contain transition-all duration-300 ${
                collapsed
                  ? "h-10 w-10"
                  : "h-14 w-full max-w-[195px]"
              }`}
            />
          </div>

          {/* Mobile Close */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* Desktop Collapse / Expand Button */}
        <button
          type="button"
          onClick={onToggle}
          title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute -right-3 top-[88px] z-50 hidden h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-md transition hover:bg-blue-50 hover:text-blue-600 lg:flex"
        >
          {collapsed ? (
            <ExpandIcon size={15} />
          ) : (
            <ChevronLeft size={15} />
          )}
        </button>

        {/* Portal Status */}
        <div className={collapsed ? "px-3 pt-5" : "px-4 pt-5"}>
          <div
            title={collapsed ? "Portal is active" : ""}
            className={`rounded-xl border border-blue-100 bg-blue-50/70 px-3 py-2.5 ${
              collapsed ? "flex justify-center" : ""
            }`}
          >
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />

              {!collapsed && (
                <span className="text-[11px] font-semibold text-blue-700">
                  Portal is active
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-5">

          {!collapsed && (
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
              Main Menu
            </p>
          )}

          <div className="space-y-1">
            {renderMenu(menuItems)}
          </div>

          {!collapsed && (
            <p className="mb-2 mt-7 px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
              Management
            </p>
          )}

          {collapsed && (
            <div className="my-4 border-t border-slate-100" />
          )}

          <div className="space-y-1">
            {renderMenu(managementItems)}
          </div>

          {!collapsed && (
            <p className="mb-2 mt-7 px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
              Account
            </p>
          )}

          {collapsed && (
            <div className="my-4 border-t border-slate-100" />
          )}

          <div className="space-y-1">
            {renderMenu(accountItems)}
          </div>
        </nav>

       
      </aside>
    </>
  );
};

export default AdminSidebar;
