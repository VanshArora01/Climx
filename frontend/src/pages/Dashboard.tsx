import { useUser } from "@clerk/clerk-react";
import { Plus, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import StatsCards from "@/components/StatsCards";
import ProjectsGrid from "@/components/ProjectsGrid";
import { useState } from "react";
import { motion } from "framer-motion";
import ProjectCreationModal from "@/components/ProjectCreationModal";
import { useSubscription } from "@/hooks/useSubscription";

export default function Dashboard() {
  const { user } = useUser();
  const { subscription, showSubscriptionModal } = useSubscription();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const planName = subscription?.planName || 'starter';
  const isStarter = planName === 'starter';

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-[1600px] mx-auto">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-4xl font-black text-white tracking-tight text-shiny">
                Welcome back, <span className="bg-gradient-to-r from-white via-white to-white/30 bg-clip-text text-transparent animate-pulse">{user?.firstName || "Analyst"}</span>
              </h1>
              <motion.div
                animate={{ rotate: [0, 15, -10, 0], scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 4 }}
              >
                <Sparkles className="w-6 h-6 text-white/40" />
              </motion.div>
            </div>
            <div className="flex items-center gap-3">
              <p className="text-sm text-white/40 font-bold uppercase tracking-[0.2em]">
                Climate risk intelligence overview
              </p>
              <div className="h-4 w-px bg-white/10" />
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={`bg-white/5 border-white/10 text-[10px] font-black uppercase tracking-widest ${!isStarter ? 'text-blue-400 border-blue-500/20' : 'text-white/40'}`}>
                  {planName} Plan
                </Badge>
                {isStarter && (
                  <button
                    onClick={() => showSubscriptionModal('pro')}
                    className="text-[10px] font-black text-blue-400 hover:text-blue-300 uppercase tracking-widest transition-colors"
                  >
                    Upgrade →
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex gap-3">
          <Button
            onClick={() => setIsModalOpen(true)}
            className="shiny-button group h-14 px-8"
          >
            <Plus className="w-5 h-5 mr-3 group-hover:rotate-90 transition-transform duration-500" />
            New Project
            <ArrowRight className="w-4 h-4 ml-3 opacity-0 -translate-x-3 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500" />
          </Button>
        </motion.div>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        <StatsCards />
      </motion.div>

      {/* Projects */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <ProjectsGrid />
      </motion.div>

      <ProjectCreationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          window.location.reload();
        }}
      />
    </div>
  );
}
