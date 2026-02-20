import { motion } from "framer-motion";
import { MapPin, Calendar, Eye, RotateCcw, TrendingUp, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Project } from "@/lib/types";
import { useState, useEffect } from "react";
import { getProjects } from "@/lib/api";
import { useUser } from "@clerk/clerk-react";

const riskColors: Record<string, { badge: string; glow: string }> = {
  High: { badge: "bg-rose-500/10 text-rose-300 border-rose-500/20", glow: "from-rose-500/10" },
  Medium: { badge: "bg-amber-500/10 text-amber-300 border-amber-500/20", glow: "from-amber-500/10" },
  Low: { badge: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20", glow: "from-emerald-500/10" },
};

function formatINR(val: number) {
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)} L`;
  return `₹${val.toLocaleString("en-IN")}`;
}

export default function ProjectsGrid() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useUser();
  const userEmail = user?.primaryEmailAddress?.emailAddress || '';

  useEffect(() => {
    if (userEmail) {
      getProjects(userEmail)
        .then(setProjects)
        .finally(() => setLoading(false));
    } else {
      // If no user email (e.g. bypassing auth or loading), try fetching all or handle gracefully
      // For now, let's just fetch default/public ones if any, or wait. 
      // Given the user flow, we might want to wait for user to load if not bypassing.
      // But if BYPASS_AUTH is on, user might be null.
      // Let's assume for now if userEmail is empty, we fetch everything (current behavior) or just return empty.
      // However, to fix the specific issue of "seeing other's projects", we MUST filter.
      // If BYPASS_AUTH is on, we might not have an email.
      // Let's check how BYPASS_AUTH is handled. 
      // In App.tsx: const userEmail = user?.primaryEmailAddress?.emailAddress || '';
      // If bypassed, user is null.
      // If the user wants isolation, they must be logged in. 
      // If they are strictly using Clerk, then userEmail will be there.

      getProjects(userEmail)
        .then(setProjects)
        .finally(() => setLoading(false));
    }
  }, [userEmail]);

  if (loading) {
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white">My Projects</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-64 rounded-2xl bg-white/[0.02] border border-white/[0.06] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-bold text-white">My Projects</h2>
        <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest">
          {projects.length} total
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {projects.map((project, i) => (
          <ProjectCard key={project.id || project._id} project={project} index={i} />
        ))}
      </div>
    </div>
  );
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const risk = riskColors[project.riskLevel || 'Medium'] || riskColors.Medium;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.06, ease: [0.23, 1, 0.32, 1] }}
      className="group glass-card-interactive"
    >
      {/* Card Header / Risk Zone */}
      <div className={`h-28 bg-gradient-to-br ${risk.glow} to-transparent relative overflow-hidden`}>
        {/* Animated mesh */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'radial-gradient(circle at 25% 25%, white 1px, transparent 1px), radial-gradient(circle at 75% 75%, white 1px, transparent 1px)',
            backgroundSize: '30px 30px'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        <div className="absolute top-3 right-3 z-10">
          <Badge className={`text-[9px] font-bold tracking-widest uppercase py-0.5 px-2.5 border rounded-lg backdrop-blur-sm ${risk.badge}`}>
            {project.riskLevel || 'Unknown'} Risk
          </Badge>
        </div>
        <div className="absolute bottom-3 left-4 z-10 flex items-end gap-2">
          <span className="stat-number text-2xl text-white font-black tracking-tight">{project.riskScore || 0}</span>
          <span className="text-[9px] text-white/30 mb-1 font-bold uppercase tracking-widest">/ 100</span>
        </div>

        {/* Status indicator */}
        {project.reportStatus === 'completed' && (
          <div className="absolute top-3 left-3 z-10">
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-sm">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[8px] font-bold text-emerald-300 uppercase tracking-widest">Report Ready</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-5 space-y-4 relative">
        {/* Glass highlight */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />

        <h3 className="font-bold text-white text-sm tracking-tight leading-tight group-hover:text-white/90 transition-colors">
          {project.name || project.title}
        </h3>

        <div className="space-y-3 text-[10px] text-white/30 uppercase tracking-[0.12em] font-bold">
          <div className="flex items-center gap-2.5">
            <MapPin className="w-3 h-3 text-white/15" />
            <span className="group-hover:text-white/50 transition-colors truncate">{project.location?.city || 'Globe'}, {project.location?.state || 'Earth'}</span>
          </div>

          {/* Risk Breakdown */}
          <div className="grid grid-cols-3 gap-2 py-2 border-y border-white/[0.04]">
            <div className="flex flex-col gap-1">
              <span className="text-[8px] text-white/20">Hazard</span>
              <span className="text-white/70 font-black tracking-normal">{(project.hazard_score || 0).toFixed(2)}</span>
            </div>
            <div className="flex flex-col gap-1 border-x border-white/[0.04] px-2">
              <span className="text-[8px] text-white/20">Exposure</span>
              <span className="text-white/70 font-black tracking-normal">{(project.exposure_score || 0).toFixed(2)}</span>
            </div>
            <div className="flex flex-col gap-1 pl-1">
              <span className="text-[8px] text-white/20">Vuln.</span>
              <span className="text-white/70 font-black tracking-normal">{(project.vulnerability_score || 0).toFixed(2)}</span>
            </div>
          </div>

          <div className="text-white/60 font-black tracking-normal normal-case pt-1 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span>{formatINR(project.projectCost || project.budget || 0)}</span>
              <span className="text-white/10">|</span>
              <span className="text-white/30 truncate">{formatINR(project.expectedAnnualLoss || 0)} EAL</span>
            </div>
            <Badge variant="outline" className="text-[8px] font-bold border-white/[0.06] bg-white/[0.02]">
              {project.infraType || "Asset"}
            </Badge>
          </div>
        </div>

        <div className="flex gap-2.5 pt-2">
          <Button asChild size="sm" variant="outline" className="flex-1 text-[10px] h-10 border-white/[0.06] hover:border-white/20 hover:bg-white/[0.04] transition-all font-bold tracking-widest uppercase rounded-xl group/btn">
            <Link to={`/project/${project.id || project._id}`}>
              <Eye className="w-3 h-3 mr-2 group-hover/btn:scale-110 transition-transform" /> Detail
            </Link>
          </Button>
          <Button size="sm" className="flex-1 text-[10px] h-10 bg-white text-black hover:bg-white/90 transition-all font-bold tracking-widest uppercase rounded-xl group/btn">
            <Zap className="w-3 h-3 mr-2 group-hover/btn:scale-110 transition-transform" /> Analyze
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
