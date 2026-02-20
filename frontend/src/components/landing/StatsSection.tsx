import { motion } from "framer-motion";

const stats = [
    { label: "Data Points Analyzed", value: "4.2PB+", sub: "Satellites & Sensors" },
    { label: "Infrastructure Assets", value: "85M+", sub: "Globally Tracked" },
    { label: "Risk Accuracy", value: "94.8%", sub: "Verified by 3rd Party" },
    { label: "Annual Damages Prevented", value: "$2.1B", sub: "Since 2024" },
];

export default function StatsSection() {
    return (
        <section className="relative z-10 px-6 py-24 md:px-12">
            <div className="mx-auto max-w-6xl">
                <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
                    {stats.map((stat, i) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: i * 0.1 }}
                            className="flex flex-col items-center text-center lg:items-start lg:text-left"
                        >
                            <span className="text-3xl font-extrabold tracking-tight text-white md:text-4xl lg:text-5xl">
                                {stat.value}
                            </span>
                            <span className="mt-2 text-sm font-semibold uppercase tracking-wider text-cyan-400/80">
                                {stat.label}
                            </span>
                            <span className="mt-1 text-xs text-white/40">
                                {stat.sub}
                            </span>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
