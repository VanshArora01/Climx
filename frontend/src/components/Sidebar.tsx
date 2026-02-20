import { NavLink, useLocation, useParams, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  FileBarChart,
  Calculator,
  Zap,
  Code2,
  Settings,
  ChevronLeft,
  ChevronRight,
  Globe,
  LogOut,
  ArrowLeft,
  Map as MapIcon,
  Clock,
  CreditCard,
} from "lucide-react";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useClerk } from "@clerk/clerk-react";

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { id: projectId } = useParams();
  const navigate = useNavigate();
  const { signOut } = useClerk();

  const { mainMenuItems, bottomMenuItems } = useMemo(() => {
    const bottomItems = [
      { title: "My Plan", icon: CreditCard, path: "/my-plan" },
      { title: "API Access", icon: Code2, path: "/api" },
      { title: "Settings", icon: Settings, path: "/settings" },

    ];

    if (projectId || location.pathname.startsWith('/project/')) {
      const currentProjectId = projectId || location.pathname.split('/')[2];
      return {
        mainMenuItems: [
          { title: "Dashboard", icon: LayoutDashboard, path: `/project/${currentProjectId}/dashboard` },
          { title: "Evaluate", icon: Zap, path: `/project/${currentProjectId}/evaluate` },
          { title: "Reports", icon: FileBarChart, path: `/project/${currentProjectId}/reports` },
          { title: "ROI Calculator", icon: Calculator, path: `/project/${currentProjectId}/roi` },
          { title: "Map Simulator", icon: MapIcon, path: `/project/${currentProjectId}/map` },
          { title: "Automation", icon: Clock, path: `/project/${currentProjectId}/automation` },
          { title: "Back to Dashboard", icon: ArrowLeft, path: "/projects", special: true },
        ],
        bottomMenuItems: bottomItems
      };
    }

    return {
      mainMenuItems: [
        { title: "Dashboard", icon: LayoutDashboard, path: "/" },
        { title: "Projects", icon: FolderKanban, path: "/projects" },
        { title: "Inspiration", icon: Globe, path: "/inspiration" },
        { title: "Community", icon: Globe, path: "/community" },
        { title: "Top Project", icon: FileBarChart, path: "/top-project" },
      ],
      bottomMenuItems: bottomItems
    };
  }, [projectId, location.pathname]);

  const SidebarLink = ({ item, i, collapsed, isBottom = false }: any) => {
    const isActive = location.pathname === item.path;
    return (
      <motion.div
        key={item.path}
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: i * 0.04, ease: [0.23, 1, 0.32, 1] }}
      >
        <NavLink
          to={item.path}
          className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold tracking-widest uppercase transition-all duration-300 group overflow-hidden ${isBottom ? 'mt-0.5' : ''}`}
        >
          {/* Active glow background */}
          {isActive && (
            <motion.div
              layoutId="sidebar-active"
              className="absolute inset-0 bg-white rounded-xl"
              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            />
          )}

          {/* Hover shimmer */}
          {!isActive && !item.special && (
            <div className="absolute inset-0 bg-gradient-to-r from-white/[0.04] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl" />
          )}

          {/* Special "back" style */}
          {item.special && (
            <div className="absolute inset-0 bg-white/[0.03] border border-white/[0.06] rounded-xl" />
          )}

          <item.icon
            className={`w-[16px] h-[16px] flex-shrink-0 relative z-10 transition-all duration-300 ${isActive
              ? "text-black"
              : "text-white/20 group-hover:text-white/70 group-hover:scale-110"
              }`}
          />
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`overflow-hidden whitespace-nowrap relative z-10 transition-colors duration-300 ${isActive
                ? "text-black font-black"
                : item.special
                  ? "text-white/50"
                  : "text-white/30 group-hover:text-white/80"
                }`}
            >
              {item.title}
            </motion.span>
          )}

          {/* Active indicator dot */}
          {isActive && !collapsed && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="ml-auto w-1.5 h-1.5 rounded-full bg-black/30 relative z-10"
            />
          )}
        </NavLink>
      </motion.div>
    );
  };

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 260 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="h-screen sticky top-0 flex flex-col z-30 border-r border-white/[0.06] bg-black"
    >
      {/* Logo */}
      <div className="flex items-center justify-center px-3 h-22 border-b border-white/[0.06] overflow-hidden">
        <motion.div
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          className="cursor-pointer flex-shrink-0"
        >
          <img
            src="/logo.png"
            alt="CLIMX"
            className={`object-contain drop-shadow-[0_0_12px_rgba(255,255,255,0.15)] transition-all duration-300 ${collapsed ? "w-20 h-20" : "w-76 h-20"
              }`}
          />
        </motion.div>
      </div>

      {/* Nav */}
      <nav className="flex-1 pt-0 pb-4 px-3 space-y-1 overflow-y-auto mt-4">
        {mainMenuItems.map((item, i) => (
          <SidebarLink key={item.path} item={item} i={i} collapsed={collapsed} />
        ))}
      </nav>

      {/* Footer / Logout */}
      <div className="p-3 border-t border-white/[0.06] space-y-1">
        {bottomMenuItems.map((item, i) => (
          <SidebarLink key={item.path} item={item} i={i} collapsed={collapsed} isBottom />
        ))}

        <motion.button
          whileHover={{ x: 3 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => signOut(() => navigate("/"))}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold tracking-widest uppercase transition-all duration-300 group text-white/30 hover:text-rose-400 hover:bg-rose-500/[0.05]"
        >
          <LogOut className="w-[16px] h-[16px] flex-shrink-0 transition-colors text-white/15 group-hover:text-rose-400" />
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="overflow-hidden whitespace-nowrap"
            >
              Logout
            </motion.span>
          )}
        </motion.button>
      </div>

      {/* Collapse Toggle */}
      <motion.button
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-[#0A0A0B] border border-white/[0.1] flex items-center justify-center text-white/30 hover:text-white hover:border-white/20 transition-all z-40 shadow-lg shadow-black/50"
      >
        {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
      </motion.button>
    </motion.aside>
  );
}
