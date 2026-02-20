import { motion } from "framer-motion";

const companies = [
    "NOAA",
    "NASA",
    "UNICEF",
    "World Bank",
    "FEMA",
    "ESA",
    "USGS",
    "MET Office",
];

export default function TrustedCompanies() {
    return (
        <section className="relative z-10 py-12 bg-black/50 backdrop-blur-sm border-y border-white/[0.05]">
            <div className="mx-auto max-w-7xl px-6">
                <p className="text-center text-[11px] font-semibold uppercase tracking-[0.3em] text-white/30 mb-8">
                    Powering Intelligence For
                </p>

                <div className="relative flex overflow-hidden">
                    <div className="flex animate-marquee whitespace-nowrap gap-12 md:gap-24">
                        {[...companies, ...companies].map((company, i) => (
                            <span
                                key={i}
                                className="text-2xl md:text-3xl font-bold tracking-tighter text-white/20 hover:text-white/40 transition-colors duration-300"
                            >
                                {company}
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes marquee {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                .animate-marquee {
                    animation: marquee 30s linear infinite;
                }
                .animate-marquee:hover {
                    animation-play-state: paused;
                }
            `}} />
        </section>
    );
}
