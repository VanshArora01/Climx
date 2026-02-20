import { useState, useEffect, useRef } from "react";
import { Search, Bell, CheckCheck, FileText, AlertTriangle, Sparkles, X } from "lucide-react";
import { UserButton } from "@clerk/clerk-react";
import { Input } from "@/components/ui/input";
import { getProjects } from "@/lib/api";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

interface Notification {
  id: string;
  type: "report_completed" | "report_generating" | "report_failed" | "ai_analysis";
  title: string;
  message: string;
  time: string;
  read: boolean;
  projectId?: string;
}

export default function TopNav() {
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchNotifications = () => {
      getProjects().then((projects) => {
        const notifs: Notification[] = [];
        projects.forEach((p) => {
          const pid = p._id || p.id || "";
          const name = p.name || p.title || "Project";
          const created = p.createdAt ? new Date(p.createdAt) : new Date();
          const timeAgo = getTimeAgo(created);

          if (p.reportStatus === "completed" && p.kimiReport) {
            notifs.push({
              id: `report-done-${pid}`,
              type: "report_completed",
              title: "Report Ready",
              message: `${name} — AI resilience report generated successfully`,
              time: timeAgo,
              read: false,
              projectId: pid,
            });
          }
          if (p.reportStatus === "generating") {
            notifs.push({
              id: `report-gen-${pid}`,
              type: "report_generating",
              title: "Generating Report",
              message: `${name} — Kimi K2.5 analysis in progress...`,
              time: "Now",
              read: false,
              projectId: pid,
            });
          }
          if (p.reportStatus === "failed") {
            notifs.push({
              id: `report-fail-${pid}`,
              type: "report_failed",
              title: "Report Failed",
              message: `${name} — Report generation encountered an error`,
              time: timeAgo,
              read: false,
              projectId: pid,
            });
          }
          if (p.kimiReport && p.reportStatus !== "completed") {
            notifs.push({
              id: `ai-${pid}`,
              type: "ai_analysis",
              title: "AI Analysis Available",
              message: `${name} — Kimi K2 spatial analysis ready for review`,
              time: timeAgo,
              read: false,
              projectId: pid,
            });
          }
        });
        setNotifications(notifs.slice(0, 10));
      }).catch(() => { });
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleNotificationClick = (notif: Notification) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
    );
    setShowNotifications(false);
    if (notif.projectId) {
      navigate(`/project/${notif.projectId}/reports`);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "report_completed":
        return <CheckCheck className="w-4 h-4 text-emerald-400" />;
      case "report_generating":
        return <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />;
      case "report_failed":
        return <AlertTriangle className="w-4 h-4 text-rose-400" />;
      default:
        return <FileText className="w-4 h-4 text-white/40" />;
    }
  };

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-white/[0.06] sticky top-0 z-[60] bg-black/60 backdrop-blur-2xl">
      {/* Search */}
      <div className="relative w-80 group">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-white/50 transition-colors" />
        <Input
          placeholder="Search projects, simulations..."
          className="pl-10 bg-white/[0.03] border-white/[0.06] h-10 text-sm placeholder:text-white/20 focus-visible:ring-1 focus-visible:ring-white/20 focus-visible:border-white/10 rounded-xl transition-all hover:bg-white/[0.05] hover:border-white/10"
        />
      </div>

      <div className="flex items-center gap-3">
        {/* Notification Bell */}
        <div className="relative" ref={panelRef}>
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.08] hover:border-white/[0.12] transition-all duration-300 group"
          >
            <Bell className="w-4.5 h-4.5 text-white/40 group-hover:text-white/70 transition-colors" />
            {unreadCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 text-[9px] font-black text-white flex items-center justify-center shadow-[0_0_12px_rgba(6,182,212,0.5)]"
              >
                {unreadCount}
              </motion.span>
            )}
          </motion.button>

          {/* Notification Panel — FIXED z-index */}
          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                className="absolute right-0 top-14 w-[400px] max-h-[500px] rounded-2xl overflow-hidden"
                style={{
                  zIndex: 99999,
                  background: 'linear-gradient(135deg, rgba(10,10,11,0.95) 0%, rgba(15,15,20,0.98) 100%)',
                  backdropFilter: 'blur(40px) saturate(180%)',
                  WebkitBackdropFilter: 'blur(40px) saturate(180%)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  boxShadow: '0 25px 60px -12px rgba(0,0,0,0.8), 0 0 1px rgba(255,255,255,0.1), inset 0 1px 0 rgba(255,255,255,0.05)'
                }}
              >
                {/* Glass highlight */}
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-white/[0.06]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-white/[0.05] border border-white/[0.08] flex items-center justify-center">
                      <Bell className="w-3.5 h-3.5 text-white/50" />
                    </div>
                    <h3 className="text-xs font-black text-white uppercase tracking-[0.15em]">Notifications</h3>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[9px] font-black">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllRead}
                        className="text-[9px] font-black text-white/20 uppercase tracking-widest hover:text-white/50 transition-colors px-2 py-1 rounded-lg hover:bg-white/[0.03]"
                      >
                        Mark all read
                      </button>
                    )}
                    <motion.button
                      whileHover={{ scale: 1.1, rotate: 90 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setShowNotifications(false)}
                      className="p-1.5 rounded-lg hover:bg-white/[0.05] transition-colors"
                    >
                      <X className="w-3.5 h-3.5 text-white/30" />
                    </motion.button>
                  </div>
                </div>

                {/* List */}
                <div className="overflow-y-auto max-h-[420px]">
                  {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <div className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-4">
                        <Bell className="w-6 h-6 text-white/10" />
                      </div>
                      <p className="text-[11px] font-bold text-white/20 uppercase tracking-widest">All clear</p>
                      <p className="text-[10px] text-white/10 mt-1.5">Run a simulation to see updates</p>
                    </div>
                  ) : (
                    notifications.map((notif, i) => (
                      <motion.button
                        key={notif.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.03 }}
                        onClick={() => handleNotificationClick(notif)}
                        className={`w-full text-left p-4 border-b border-white/[0.04] hover:bg-white/[0.04] transition-all duration-200 flex gap-3 group ${notif.read ? "opacity-40" : ""
                          }`}
                      >
                        <div className="mt-0.5 shrink-0 p-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06] group-hover:bg-white/[0.06] transition-colors">
                          {getIcon(notif.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[11px] font-bold text-white truncate">{notif.title}</p>
                            <span className="text-[8px] text-white/15 font-bold uppercase tracking-widest shrink-0">
                              {notif.time}
                            </span>
                          </div>
                          <p className="text-[10px] text-white/30 mt-1 leading-relaxed line-clamp-2">{notif.message}</p>
                        </div>
                        {!notif.read && (
                          <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-2 shrink-0 shadow-[0_0_6px_rgba(6,182,212,0.5)]" />
                        )}
                      </motion.button>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User */}
        <div className="p-1 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.12] transition-all">
          <UserButton
            appearance={{
              elements: {
                avatarBox: "w-8 h-8",
              },
            }}
          />
        </div>
      </div>
    </header>
  );
}

function getTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}
