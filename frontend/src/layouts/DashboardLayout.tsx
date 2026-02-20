import Sidebar from "@/components/Sidebar";
import TopNav from "@/components/TopNav";
import { Outlet } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "react-router-dom";

export default function DashboardLayout() {
  const location = useLocation();

  return (
    <div className="flex h-screen w-full bg-black relative overflow-hidden">
      <div className="mesh-bg" />
      <div className="wave-bg" />

      {/* Decorative Blobs */}
      <div className="mesh-blob w-[500px] h-[500px] bg-white top-[-10%] left-[-10%] pointer-events-none" />
      <div className="mesh-blob w-[400px] h-[400px] bg-gray-500 bottom-[-5%] right-[-5%] transition-delay-1000 pointer-events-none" />
      <div className="mesh-blob w-[300px] h-[300px] bg-white top-[20%] right-[10%] transition-delay-2000 pointer-events-none" />

      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 relative z-10 overflow-hidden">
        <TopNav />
        <main className={`flex-1 min-h-0 overflow-x-hidden ${location.pathname.startsWith('/project/') ? 'overflow-y-hidden' : 'overflow-y-auto'}`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
              className={location.pathname.startsWith('/project/') ? "h-full" : ""}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
