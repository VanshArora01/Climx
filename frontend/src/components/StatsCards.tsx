import { motion } from "framer-motion";
import { ShieldAlert, Activity, IndianRupee, Cpu, TrendingUp } from "lucide-react";
import { useAnimatedCounter } from "@/hooks/useAnimatedCounter";
import { useState, useEffect } from "react";
import { getStats } from "@/lib/api";
import { StatsData } from "@/lib/types";
import { LucideIcon } from "lucide-react";

const formatINR = (val: number) => {
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)} L`;
  return `₹${val.toLocaleString("en-IN")}`;
};

const LiveIndicator = () => (
  <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-sm">
    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
    <span className="text-[8px] font-bold text-emerald-300 uppercase tracking-widest leading-none">Live</span>
  </div>
);

const cardAccents = [
  { gradient: "from-cyan-500/20 to-blue-500/5", glow: "group-hover:shadow-cyan-500/5", iconBg: "group-hover:bg-cyan-500/10 group-hover:border-cyan-500/20" },
  { gradient: "from-rose-500/20 to-orange-500/5", glow: "group-hover:shadow-rose-500/5", iconBg: "group-hover:bg-rose-500/10 group-hover:border-rose-500/20" },
  { gradient: "from-amber-500/20 to-yellow-500/5", glow: "group-hover:shadow-amber-500/5", iconBg: "group-hover:bg-amber-500/10 group-hover:border-amber-500/20" },
  { gradient: "from-emerald-500/20 to-teal-500/5", glow: "group-hover:shadow-emerald-500/5", iconBg: "group-hover:bg-emerald-500/10 group-hover:border-emerald-500/20" },
];

import { useUser } from "@clerk/clerk-react";

export default function StatsCards() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const { user } = useUser();
  const userEmail = user?.primaryEmailAddress?.emailAddress;

  const fetchStats = () => {
    if (userEmail) {
      getStats(userEmail).then(setStats).catch(console.error);
    }
  };

  useEffect(() => {
    fetchStats();
    // Poll every 30 seconds for live data
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, [userEmail]);

  if (!stats) return null;

  const cards = [
    { label: "Projects Monitored", value: stats.projectsMonitored, icon: Activity, suffix: "", trend: stats.trends.projectsTrend },
    { label: "Risk Alerts", value: stats.riskAlerts, icon: ShieldAlert, suffix: "", trend: stats.trends.riskTrend },
    { label: "Expected Annual Loss", value: stats.expectedAnnualLoss, icon: IndianRupee, suffix: "", isINR: true, trend: stats.trends.lossTrend },
    {
      label: "Active Simulations",
      value: stats.activeSimulations,
      icon: Cpu,
      suffix: "",
      trend: stats.trends.simulationsTrend,
      subtitle: stats.activeSimulationNames?.length ? stats.activeSimulationNames.join(", ") : undefined
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, i) => (
        <StatCard key={card.label} card={card} index={i} accent={cardAccents[i]} />
      ))}
    </div>
  );
}

function StatCard({
  card,
  index,
  accent,
}: {
  card: { label: string; value: number; icon: LucideIcon; suffix: string; isINR?: boolean; trend?: string; subtitle?: string };
  index: number;
  accent: { gradient: string; glow: string; iconBg: string };
}) {
  const count = useAnimatedCounter(card.value, 1500);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      whileHover={{ y: -8, scale: 1.03 }}
      transition={{ duration: 0.6, delay: index * 0.1, ease: [0.23, 1, 0.32, 1] }}
      className={`relative p-6 group cursor-default overflow-hidden glass-panel transition-all duration-500 hover:shadow-[0_20px_80px_-15px_rgba(0,0,0,0.7)] ${accent.glow}`}
    >
      {/* Glossy gradient overlay on hover */}
      <div className={`absolute inset-0 bg-gradient-to-br ${accent.gradient} opacity-0 group-hover:opacity-20 transition-opacity duration-700`} />

      {/* Shine effect overlay */}
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.03] to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />

      {/* Glass highlight top edge */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.1] to-transparent group-hover:via-white/[0.3] transition-all duration-700" />

      <div className="flex items-start justify-between mb-5 relative z-10">
        <div className={`w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/[0.1] flex items-center justify-center transition-all duration-500 ${accent.iconBg}`}>
          <card.icon className="w-6 h-6 text-white/60 group-hover:text-white group-hover:scale-110 transition-all duration-500" />
        </div>
        {card.trend && (
          <div className="flex items-center gap-2">
            {card.trend === 'Live' && <LiveIndicator />}
            {card.trend !== 'Live' && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/[0.03] border border-white/[0.1] backdrop-blur-md">
                <TrendingUp className="w-3 h-3 text-emerald-400 group-hover:scale-125 transition-transform" />
                <span className="text-[10px] font-black text-white/50 group-hover:text-emerald-300 transition-colors uppercase tracking-widest">{card.trend}</span>
              </div>
            )}
          </div>
        )}
      </div>
      <div className="relative z-10">
        <p className="stat-number text-4xl text-white tracking-tighter text-shiny mb-1">
          {card.isINR ? formatINR(count) : count}
          <span className="text-xl opacity-30 ml-1">{card.suffix}</span>
        </p>

        {card.subtitle ? (
          <p className="text-[10px] text-white/40 font-black uppercase tracking-widest mt-1 truncate">
            {card.subtitle}
          </p>
        ) : (
          <p className="text-[11px] text-white/40 group-hover:text-white/80 transition-colors font-black uppercase tracking-[0.2em] mt-3">
            {card.label}
          </p>
        )}

        {card.subtitle && (
          <p className="text-[11px] text-white/20 mt-2 transition-colors font-black uppercase tracking-[0.2em]">
            {card.label}
          </p>
        )}
      </div>
    </motion.div>
  );
}

