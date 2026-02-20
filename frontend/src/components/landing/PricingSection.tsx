import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Check, Sparkles, Building2, Rocket, ArrowRight } from "lucide-react";
import { useSubscription } from "@/hooks/useSubscription";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useRef } from "react";

interface Tier {
    id: string;
    name: string;
    icon: React.ReactNode;
    price: string;
    period: string;
    description: string;
    features: string[];
    cta: string;
    popular?: boolean;
    color: string;
    gradient: string;
}

const tiers: Tier[] = [
    {
        id: "starter",
        name: "Community",
        icon: <Rocket className="h-5 w-5" />,
        price: "₹0",
        period: "/mo",
        description: "Perfect for independent researchers and students building the future.",
        features: [
            "5 high-res simulations / mo",
            "Core flood & thermal layers",
            "Public project sharing",
            "Community API access",
            "standard data exports",
        ],
        cta: "Start Researching",
        color: "cyan",
        gradient: "from-cyan-500/20 to-blue-500/20",
    },
    {
        id: "pro",
        name: "Professional",
        icon: <Sparkles className="h-5 w-5" />,
        price: "₹4,999",
        period: "/mo",
        description: "The complete toolkit for city planners and environmental consultants.",
        features: [
            "Unlimited predictive models",
            "AI retrofit optimizer",
            "Scenario ROI analysis",
            "Custom asset tagging",
            "Priority neural queuing",
            "Enterprise API (10k req)",
            "White-label PDF reports",
        ],
        cta: "Upgrade to Pro",
        popular: true,
        color: "purple",
        gradient: "from-purple-500/30 to-pink-500/30",
    },
    {
        id: "enterprise",
        name: "Government",
        icon: <Building2 className="h-5 w-5" />,
        price: "Custom",
        period: "",
        description: "Unmatched scale for state agencies and global infrastructure firms.",
        features: [
            "Everything in Pro",
            "Dedicated secure cluster",
            "Custom model fine-tuning",
            "SSO/SAML integration",
            "99.99% uptime SLA",
            "Unlimited neural compute",
            "On-premise deploy option",
            "24/7 dedicated analyst",
        ],
        cta: "Request Demo",
        color: "amber",
        gradient: "from-amber-500/20 to-orange-500/20",
    },
];

function PricingCard({ tier, index }: { tier: Tier; index: number }) {
    const { showSubscriptionModal } = useSubscription();
    const navigate = useNavigate();
    const cardRef = useRef<HTMLDivElement>(null);

    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const mouseX = useSpring(x, { stiffness: 150, damping: 20 });
    const mouseY = useSpring(y, { stiffness: 150, damping: 20 });

    const rotateX = useTransform(mouseY, [-0.5, 0.5], ["7deg", "-7deg"]);
    const rotateY = useTransform(mouseX, [-0.5, 0.5], ["-7deg", "7deg"]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const mouseXVal = e.clientX - rect.left;
        const mouseYVal = e.clientY - rect.top;
        x.set((mouseXVal / width) - 0.5);
        y.set((mouseYVal / height) - 0.5);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    const handleAction = () => {
        if (tier.id === 'starter') {
            navigate('/dashboard');
        } else if (tier.id === 'pro') {
            showSubscriptionModal('pro');
        } else {
            toast.info("Contacting our enterprise team...");
            window.location.href = "mailto:gov@climx.ai";
        }
    };

    const colorMap: Record<string, string> = {
        cyan: "text-cyan-400",
        purple: "text-purple-400",
        amber: "text-amber-400"
    };

    const borderMap: Record<string, string> = {
        cyan: "hover:border-cyan-500/50",
        purple: "hover:border-purple-500/50",
        amber: "hover:border-amber-500/50"
    };

    return (
        <motion.div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1, duration: 0.8 }}
            style={{ rotateX, rotateY, perspective: 1000 }}
            className="group relative h-full"
        >
            <div className={`relative h-full flex flex-col p-8 rounded-[2.5rem] border transition-all duration-700 bg-black/40 backdrop-blur-3xl overflow-hidden ${tier.popular ? "border-white/20" : "border-white/10"} ${borderMap[tier.color]}`}>

                {/* Background Glow */}
                <div className={`absolute inset-0 bg-gradient-to-br ${tier.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-1000`} />

                {/* Popular Badge */}
                {tier.popular && (
                    <div className="absolute top-0 right-0">
                        <div className="bg-white text-black text-[10px] font-black uppercase tracking-widest px-6 py-2 rounded-bl-3xl">
                            Most Advanced
                        </div>
                    </div>
                )}

                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-8">
                        <div className={`p-3 rounded-2xl bg-white/5 border border-white/10 ${colorMap[tier.color]} group-hover:scale-110 transition-transform`}>
                            {tier.icon}
                        </div>
                        <span className="text-sm font-bold tracking-widest uppercase text-white/50">{tier.name}</span>
                    </div>

                    <div className="flex items-baseline gap-1 mb-2">
                        <span className="text-5xl font-black tracking-tighter text-white">
                            {tier.price}
                        </span>
                        <span className="text-lg font-medium text-white/30">{tier.period}</span>
                    </div>
                    <p className="text-sm leading-relaxed text-white/40 mb-8 font-medium">
                        {tier.description}
                    </p>
                </div>

                <div className="relative z-10 flex-1 space-y-4 mb-10">
                    <div className="h-px bg-white/5 w-full" />
                    {tier.features.map((feature, i) => (
                        <motion.div
                            key={feature}
                            className="flex items-start gap-3"
                            initial={{ opacity: 0, x: -10 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 + (i * 0.05) }}
                        >
                            <div className={`mt-1 p-0.5 rounded-full bg-white/5 ${colorMap[tier.color]}`}>
                                <Check className="h-3 w-3" strokeWidth={3} />
                            </div>
                            <span className="text-sm text-white/60 font-medium">{feature}</span>
                        </motion.div>
                    ))}
                </div>

                <motion.button
                    onClick={handleAction}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`relative w-full py-4 rounded-2xl font-bold tracking-tight transition-all duration-500 flex items-center justify-center gap-2 overflow-hidden ${tier.popular
                            ? "bg-white text-black shadow-[0_0_40px_rgba(255,255,255,0.2)]"
                            : "bg-white/5 text-white border border-white/10 hover:bg-white hover:text-black hover:border-white"
                        }`}
                >
                    <span className="relative z-10">{tier.cta}</span>
                    <ArrowRight className="h-4 w-4 relative z-10 group-hover:translate-x-1 transition-transform" />

                    {/* Button Shine Effect */}
                    {tier.popular && (
                        <motion.div
                            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                            animate={{ x: ["-100%", "200%"] }}
                            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                        />
                    )}
                </motion.button>
            </div>

            {/* Spotlight Effect per card */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none z-0">
                <div className="absolute inset-[-1px] rounded-[2.5rem] bg-gradient-to-br from-white/20 via-transparent to-transparent" />
            </div>
        </motion.div>
    );
}

export default function PricingSection() {
    return (
        <section className="relative z-10 px-6 py-40 md:px-12">
            <div className="mx-auto max-w-7xl">
                <div className="mb-24 text-center">
                    <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        className="mb-4 text-xs font-bold uppercase tracking-[0.4em] text-amber-500"
                    >
                        Access Infrastructure
                    </motion.p>
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl font-extrabold tracking-tighter text-white md:text-6xl"
                    >
                        Plan for <span className="text-premium-gradient">Every Scale</span>
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="mt-6 text-lg text-white/40 max-w-2xl mx-auto"
                    >
                        Whether you're a solo researcher or a federal agency, our compute network scales with your intelligence requirements.
                    </motion.p>
                </div>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    {tiers.map((tier, i) => (
                        <PricingCard key={tier.id} tier={tier} index={i} />
                    ))}
                </div>

                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="mt-20 text-center"
                >
                    <p className="text-sm text-white/20 italic">
                        * Custom billing available for academic institutions and nonprofits.
                    </p>
                </motion.div>
            </div>
        </section>
    );
}
