import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import {
    Zap,
    Shield,
    Globe,
    Cpu,
    Layers,
    Activity,
    Compass,
    Waves,
    Database
} from "lucide-react";

export default function BentoFeatures() {
    const sectionRef = useRef<HTMLDivElement>(null);
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    const springX = useSpring(mouseX, { damping: 25, stiffness: 200 });
    const springY = useSpring(mouseY, { damping: 25, stiffness: 200 });

    function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
        const { left, top } = currentTarget.getBoundingClientRect();
        mouseX.set(clientX - left);
        mouseY.set(clientY - top);
    }

    return (
        <section
            ref={sectionRef}
            onMouseMove={handleMouseMove}
            className="relative z-10 px-6 py-32 md:px-12 group/section"
        >
            {/* Global Spotlight Effect */}
            <motion.div
                className="pointer-events-none absolute -inset-px opacity-0 group-hover/section:opacity-100 transition-opacity duration-500 z-0 bg-radial-gradient"
                style={{
                    background: `radial-gradient(1200px circle at ${springX}px ${springY}px, rgba(255,255,255,0.06), transparent 80%)`
                }}
            />

            <div className="mx-auto max-w-7xl relative z-10">
                <div className="mb-20 text-center">
                    <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="mb-4 text-xs font-bold uppercase tracking-[0.4em] text-cyan-400"
                    >
                        Foundation of Intelligence
                    </motion.p>
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl font-extrabold tracking-tighter text-white md:text-6xl lg:text-7xl"
                    >
                        Built for <span className="text-premium-gradient">Resilience</span>
                    </motion.h2>
                    <motion.div
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3, duration: 0.8 }}
                        className="mx-auto mt-6 h-1 w-24 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-4 gap-6 h-auto">
                    {/* Primary Feature: Planet Engine */}
                    <motion.div
                        whileHover={{ y: -5 }}
                        className="md:col-span-2 md:row-span-4 relative group/card overflow-hidden rounded-[3rem] border border-white/10 bg-black/40 backdrop-blur-3xl p-12 flex flex-col justify-between h-[600px] md:h-full transition-all duration-700 hover:border-cyan-500/40 hover:shadow-[0_0_100px_-20px_rgba(6,182,212,0.2)]"
                    >
                        {/* Shimmer Effect */}
                        <div className="absolute inset-0 opacity-0 group-hover/card:opacity-100 transition-opacity duration-1000 pointer-events-none">
                            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-shimmer" />
                        </div>

                        <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none overflow-hidden">
                            <Globe size={800} className="absolute -right-40 -top-40 text-cyan-400 group-hover/card:scale-110 group-hover/card:rotate-12 transition-all duration-[3000ms] ease-out" />
                        </div>

                        <div className="relative">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.8 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                className="p-5 w-fit rounded-[2rem] bg-cyan-500/10 border border-cyan-500/20 mb-10 group-hover/card:shadow-[0_0_40px_rgba(6,182,212,0.3)] transition-all"
                            >
                                <Compass className="text-cyan-400 h-10 w-10" />
                            </motion.div>
                            <h3 className="text-4xl font-black text-white mb-8 leading-[1.1] tracking-tighter">Precision Planetary<br />Simulation Engine</h3>
                            <p className="text-xl text-white/40 max-w-sm leading-relaxed font-medium">
                                Processing petabytes of multi-spectral telemetry to model urban stress in sub-meter resolution.
                            </p>
                        </div>

                        <div className="relative pt-12">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="p-6 rounded-[2rem] bg-white/[0.03] border border-white/[0.05] hover:bg-white/[0.08] transition-all group/sub">
                                    <Waves className="text-cyan-400 h-6 w-6 mb-3 group-hover/sub:animate-bounce" />
                                    <div className="text-white font-black text-2xl tracking-tighter">Floods</div>
                                    <div className="text-[10px] text-white/30 uppercase tracking-[0.2em] mt-2 font-bold">Hydro-Modeling</div>
                                </div>
                                <div className="p-6 rounded-[2rem] bg-white/[0.03] border border-white/[0.05] hover:bg-white/[0.08] transition-all group/sub">
                                    <Zap className="text-amber-400 h-6 w-6 mb-3 group-hover/sub:animate-pulse" />
                                    <div className="text-white font-black text-2xl tracking-tighter">Grids</div>
                                    <div className="text-[10px] text-white/30 uppercase tracking-[0.2em] mt-2 font-bold">Power-Vulnerability</div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* AI Neural Card */}
                    <div className="md:col-span-2 md:row-span-2 relative group overflow-hidden rounded-[2.5rem] border border-white/10 bg-black/40 backdrop-blur-2xl p-10 transition-all duration-500 hover:border-purple-500/30">
                        <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                        <div className="flex flex-col md:flex-row items-center gap-10">
                            <div className="flex-1">
                                <div className="p-4 w-fit rounded-2xl bg-purple-500/10 border border-purple-500/20 mb-6 font-mono text-purple-400 text-xs">
                                    NEURAL_NET_V4.0
                                </div>
                                <h3 className="text-2xl font-bold text-white mb-4">Self-Learning Risk Models</h3>
                                <p className="text-white/40 leading-relaxed">
                                    Automatically identifies high-risk infrastructure failure points using multi-modal AI ensembles.
                                </p>
                            </div>
                            <div className="flex-1 w-full flex justify-center py-6">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-purple-500/20 blur-3xl rounded-full" />
                                    <Cpu size={120} className="text-purple-400 relative z-10 animate-float" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Data Integration Wide */}
                    <div className="md:col-span-2 relative group overflow-hidden rounded-[2.5rem] border border-white/10 bg-black/40 backdrop-blur-2xl p-8 flex items-center gap-8 transition-all duration-500 hover:border-emerald-500/30">
                        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                            <Database className="text-emerald-400 h-6 w-6" />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-xl font-bold text-white">Universal Data Fabric</h3>
                            <p className="text-sm text-white/40">Connect GIS, SCADA, and IoT sensors into one intelligence layer.</p>
                        </div>
                        <div className="hidden lg:flex items-center gap-2">
                            <span className="h-1 w-12 bg-white/10 rounded-full" />
                            <span className="h-1 w-8 bg-emerald-500/40 rounded-full" />
                            <span className="h-1 w-16 bg-white/10 rounded-full" />
                        </div>
                    </div>

                    {/* Small Utility Cards */}
                    <div className="md:col-span-1 relative group overflow-hidden rounded-[2.5rem] border border-white/10 bg-black/40 backdrop-blur-2xl p-8 transition-all duration-500 hover:border-amber-500/30">
                        <Activity size={32} className="text-amber-400 mb-6 group-hover:rotate-12 transition-transform" />
                        <h4 className="text-white font-bold mb-2">Live Telemetry</h4>
                        <p className="text-xs text-white/40 leading-relaxed font-medium">Real-time alerts for the moment thresholds are breached.</p>
                    </div>

                    <div className="md:col-span-1 relative group overflow-hidden rounded-[2.5rem] border border-white/10 bg-black/40 backdrop-blur-2xl p-8 transition-all duration-500 hover:border-blue-500/30">
                        <Layers size={32} className="text-blue-400 mb-6 group-hover:scale-110 transition-transform" />
                        <h4 className="text-white font-bold mb-2">API Stack</h4>
                        <p className="text-xs text-white/40 leading-relaxed font-medium">Headless integration for enterprise workflows.</p>
                    </div>
                </div>
            </div>
        </section>
    );
}
