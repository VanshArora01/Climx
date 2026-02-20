import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function BottomCTA() {
    return (
        <section className="relative z-10 overflow-hidden px-6 py-32 md:px-12">
            {/* Background effects */}
            <div className="pointer-events-none absolute inset-0">
                <div className="absolute left-1/2 top-1/2 h-[500px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/5 blur-[150px]" />
                <div className="absolute left-1/3 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/3 blur-[100px]" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.8 }}
                className="relative mx-auto max-w-4xl"
            >
                {/* Outer border glow */}
                <div className="absolute -inset-px rounded-3xl bg-gradient-to-r from-white/30 via-white/10 to-white/30 blur-sm" />

                <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.02] px-8 py-16 text-center backdrop-blur-xl sm:px-16">
                    {/* Animated gradient orb */}
                    <motion.div
                        className="pointer-events-none absolute -top-20 left-1/2 h-40 w-[500px] -translate-x-1/2 rounded-full bg-gradient-to-r from-white/60 via-white/30 to-white/5 blur-3xl"
                        animate={{
                            x: ["-50%", "-45%", "-55%", "-50%"],
                            scale: [1, 1.1, 0.95, 1],
                        }}
                        transition={{
                            duration: 8,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                    />

                    <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-white/70"
                    >
                        Get Started Today
                    </motion.p>

                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3, duration: 0.7 }}
                        className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl"
                    >
                        Build safer cities.{" "}
                        <span className="text-gradient">
                            Smarter. Now.
                        </span>
                    </motion.h2>

                    <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.4 }}
                        className="mx-auto mt-4 max-w-lg text-base text-white/50"
                    >
                        Join governments and enterprises already using CLIMX to protect
                        infrastructure and save billions in climate damages.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.5, duration: 0.6 }}
                        className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
                    >
                        {/* Primary CTA */}
                        <motion.button
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.97 }}
                            className="group relative overflow-hidden rounded-xl bg-white px-8 py-3.5 text-sm font-semibold tracking-wide text-black shadow-lg shadow-black/40 transition-shadow duration-500 hover:bg-zinc-100 hover:shadow-black/60"
                        >
                            {/* Shine */}
                            <motion.div
                                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                                animate={{ x: ["-100%", "200%"] }}
                                transition={{
                                    duration: 2.5,
                                    repeat: Infinity,
                                    repeatDelay: 4,
                                    ease: "easeInOut",
                                }}
                            />
                            <span className="relative z-10 flex items-center gap-2">
                                Try the Dashboard
                                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                            </span>
                        </motion.button>

                        {/* Secondary CTA */}
                        <motion.button
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.97 }}
                                className="rounded-xl border border-white/30 bg-white/5 px-8 py-3.5 text-sm font-semibold tracking-wide text-white/90 transition-all duration-500 hover:border-white hover:bg-white/15 hover:text-white"
                        >
                            Get API Key
                        </motion.button>
                    </motion.div>
                </div>
            </motion.div>
        </section>
    );
}
