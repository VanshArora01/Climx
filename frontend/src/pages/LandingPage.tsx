import { useRef, useEffect, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { SignInButton, SignUpButton } from "@clerk/clerk-react";
import { Globe, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

declare global {
    interface Window {
        UnicornStudio: any;
    }
}

import { ShaderBackground } from "@/components/ui/infinite-hero";
import BentoFeatures from "@/components/landing/BentoFeatures";
import AIFeatureShowcase from "@/components/landing/AIFeatureShowcase";
import LiveMapPreview from "@/components/landing/LiveMapPreview";
import PricingSection from "@/components/landing/PricingSection";
import BottomCTA from "@/components/landing/BottomCTA";
import Footer from "@/components/landing/Footer";
import TrustedCompanies from "@/components/landing/TrustedCompanies";
import StatsSection from "@/components/landing/StatsSection";
import FAQSection from "@/components/landing/FAQSection";
import FloatingBackground from "@/components/landing/FloatingBackground";

gsap.registerPlugin(SplitText);

/**
 * Restricted Splash Screen — Only for the Landing Page.
 * Uses Unicorn Studio SDK for high-fidelity loading experience.
 */
function UnicornSplash() {
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        // Load Unicorn Studio SDK
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/gh/hiunicornstudio/unicornstudio.js@v2.0.5/dist/unicornStudio.umd.js';
        script.async = true;
        script.onload = () => {
            if (window.UnicornStudio && window.UnicornStudio.init) {
                window.UnicornStudio.init();
            }
        };
        document.head.appendChild(script);

        // Auto-fade out after a few seconds
        const timer = setTimeout(() => {
            const splash = document.getElementById('climx-splash');
            if (splash) {
                splash.classList.add('fade-out');
                setTimeout(() => setIsVisible(false), 1000);
            }
        }, 6000);

        return () => {
            clearTimeout(timer);
            document.head.removeChild(script);
        };
    }, []);

    if (!isVisible) return null;

    return (
        <div id="climx-splash">
            <div
                id="climx-splash-scene"
                data-us-project="wxHBTtRJwuWGlqfGxzjp"
                data-us-fps="60"
                data-us-scale="1"
                data-us-dpi="1.5"
                data-us-lazyload="false"
                data-us-fixed="true"
                data-us-production="true"
            ></div>
        </div>
    );
}

export default function LandingPage() {
    return (
        <>
            <UnicornSplash />
            <LandingContent />
        </>
    );
}

function LandingContent() {
    const rootRef = useRef<HTMLDivElement>(null);
    const bgRef = useRef<HTMLDivElement>(null);
    const h1Ref = useRef<HTMLHeadingElement>(null);
    const subRef = useRef<HTMLParagraphElement>(null);
    const descRef = useRef<HTMLParagraphElement>(null);
    const ctaRef = useRef<HTMLDivElement>(null);
    const iconRef = useRef<HTMLDivElement>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    useGSAP(
        () => {
            const ctas = ctaRef.current ? Array.from(ctaRef.current.children) : [];

            const h1Split = null; // No split for image
            const subSplit = new SplitText(subRef.current, { type: "lines" });
            const descSplit = new SplitText(descRef.current, { type: "lines" });

            gsap.set(bgRef.current, { filter: "blur(28px)" });
            gsap.set(iconRef.current, { opacity: 0, scale: 0.5, rotateY: -90 });
            gsap.set(h1Ref.current, {
                opacity: 0,
                y: 40,
                scale: 0.9,
                filter: "blur(10px)",
            });
            gsap.set(subSplit.lines, {
                opacity: 0,
                y: 20,
                filter: "blur(6px)",
            });
            gsap.set(descSplit.lines, {
                opacity: 0,
                y: 16,
                filter: "blur(6px)",
            });
            if (ctas.length) gsap.set(ctas, { opacity: 0, y: 20, scale: 0.9 });
            gsap.set(scrollRef.current, { opacity: 0, y: 10 });

            const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

            tl.to(bgRef.current, { filter: "blur(0px)", duration: 1.6 }, 0)
                .to(
                    iconRef.current,
                    {
                        opacity: 1,
                        scale: 1,
                        rotateY: 0,
                        duration: 0.8,
                        ease: "back.out(1.7)",
                    },
                    0.3,
                )
                .to(
                    h1Ref.current,
                    {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        filter: "blur(0px)",
                        duration: 1,
                        ease: "power3.out",
                    },
                    0.5,
                )
                .to(
                    subSplit.lines,
                    {
                        opacity: 1,
                        y: 0,
                        filter: "blur(0px)",
                        duration: 0.6,
                        stagger: 0.08,
                    },
                    "-=0.2",
                )
                .to(
                    descSplit.lines,
                    {
                        opacity: 1,
                        y: 0,
                        filter: "blur(0px)",
                        duration: 0.6,
                        stagger: 0.08,
                    },
                    "-=0.3",
                )
                .to(
                    ctas,
                    { opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.1 },
                    "-=0.2",
                )
                .to(
                    scrollRef.current,
                    { opacity: 1, y: 0, duration: 0.5 },
                    "-=0.1",
                );

            return () => {
                // h1Split removal
                subSplit.revert();
                descSplit.revert();
            };
        },
        { scope: rootRef },
    );

    return (
        <div
            ref={rootRef}
            className="relative w-full overflow-x-hidden bg-black text-white"
        >
            {/* ════════════════════════════════════════════
          HERO SECTION — Full viewport
         ════════════════════════════════════════════ */}
            <section className="relative h-svh w-full overflow-hidden">
                {/* 3D Shader Background */}
                <div className="absolute inset-0" ref={bgRef}>
                    <ShaderBackground className="h-full w-full" />
                </div>

                {/* High-tech HUD Overlay */}
                <div className="absolute inset-0 pointer-events-none z-[5] overflow-hidden opacity-20">
                    <div className="absolute top-[10%] left-[5%] h-px w-32 bg-gradient-to-r from-transparent via-white/40 to-transparent" />
                    <div className="absolute top-[10%] left-[5%] w-px h-32 bg-gradient-to-b from-transparent via-white/40 to-transparent" />
                    <div className="absolute bottom-[10%] right-[5%] h-px w-32 bg-gradient-to-l from-transparent via-white/40 to-transparent" />
                    <div className="absolute bottom-[10%] right-[5%] w-px h-32 bg-gradient-to-t from-transparent via-white/40 to-transparent" />

                    {/* Animated scanning line */}
                    <motion.div
                        animate={{ top: ['0%', '100%'], opacity: [0, 1, 0] }}
                        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                        className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent shadow-[0_0_15px_rgba(6,182,212,0.3)]"
                    />
                </div>

                {/* Bottom gradient fade into next section */}
                <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-black via-black/80 to-transparent" />

                {/* Content Overlay */}
                <div className="relative z-10 flex h-svh w-full items-center justify-center px-6">
                    <div className="text-center">
                        {/* Globe Icon */}
                        <div
                            ref={iconRef}
                            className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md"
                            style={{
                                boxShadow:
                                    "0 0 40px -10px rgba(255,255,255,0.18), inset 0 1px 0 0 rgba(255,255,255,0.1)",
                            }}
                        >
                            <Globe className="h-8 w-8 text-white" />
                        </div>

                        {/* Title — character-by-character animation */}
                        <div
                            ref={h1Ref}
                            className="mx-auto flex justify-center mb-10 relative group"
                        >
                            {/* Logo Glow Ring */}
                            <div className="absolute inset-0 bg-cyan-500/10 blur-[100px] rounded-full scale-150 opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />

                            <img
                                src="/logo.png"
                                alt="CLIMX Logo"
                                className="h-28 md:h-44 lg:h-56 w-auto object-contain brightness-0 invert relative z-10 drop-shadow-[0_0_30px_rgba(255,255,255,0.1)]"
                            />
                        </div>

                        {/* Subtitle */}
                        <p
                            ref={subRef}
                            className="mx-auto mt-6 max-w-xl text-lg font-bold tracking-[0.2em] text-cyan-400 uppercase md:text-xl"
                        >
                            The Intelligence Layer for Earth.
                        </p>

                        {/* Description */}
                        <p
                            ref={descRef}
                            className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/60 md:text-base"
                        >
                            Analyze infrastructure risk, run simulations, and build resilient
                            cities — powered by AI.
                        </p>

                        {/* Auth Buttons */}
                        <div
                            ref={ctaRef}
                            className="mt-10 flex flex-row items-center justify-center gap-4"
                        >
                            <SignInButton mode="modal">
                                <button
                                    type="button"
                                    className="group relative overflow-hidden rounded-xl border border-white/30 bg-white/5 px-7 py-3 text-sm font-semibold tracking-wide text-white backdrop-blur-md transition-all duration-300 hover:border-white hover:bg-white/15 hover:shadow-lg hover:shadow-black/40"
                                >
                                    <div className="absolute inset-0 translate-x-[-120%] bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 transition-all duration-500 group-hover:translate-x-[120%] group-hover:opacity-100" />
                                    <span className="relative z-10">Sign In</span>
                                </button>
                            </SignInButton>

                            <SignUpButton mode="modal">
                                <button
                                    type="button"
                                    className="group relative overflow-hidden rounded-xl bg-white px-7 py-3 text-sm font-semibold tracking-wide text-black shadow-lg shadow-black/40 transition-all duration-300 hover:bg-zinc-100 hover:shadow-black/60"
                                >
                                    <div className="absolute inset-0 translate-y-[120%] bg-gradient-to-t from-black/40 via-black/10 to-transparent opacity-0 transition-all duration-500 group-hover:translate-y-[-20%] group-hover:opacity-100" />
                                    <span className="relative z-10">Sign Up Free</span>
                                </button>
                            </SignUpButton>
                        </div>
                    </div>
                </div>

                {/* Scroll indicator */}
                <div
                    ref={scrollRef}
                    className="absolute bottom-8 left-1/2 z-20 -translate-x-1/2"
                >
                    <motion.div
                        animate={{ y: [0, 8, 0] }}
                        transition={{
                            duration: 1.8,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                        className="flex flex-col items-center gap-2"
                    >
                        <span className="text-[11px] uppercase tracking-[0.15em] text-white/30">
                            Scroll
                        </span>
                        <ChevronDown className="h-4 w-4 text-white/30" />
                    </motion.div>
                </div>
            </section>

            {/* ════════════════════════════════════════════
          SECTIONS BELOW THE FOLD
         ════════════════════════════════════════════ */}

            {/* Seamless dark background continues with floating elements */}
            <div className="relative bg-black min-h-screen">
                <FloatingBackground />

                {/* Section divider: subtle horizontal line */}
                <div className="relative z-10 mx-auto max-w-md px-6">
                    <div className="h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
                </div>

                <TrustedCompanies />

                <StatsSection />

                <div className="relative z-10 mx-auto max-w-md px-6">
                    <div className="h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
                </div>

                <BentoFeatures />

                <div className="relative z-10 mx-auto max-w-md px-6">
                    <div className="h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
                </div>

                <AIFeatureShowcase />

                <div className="relative z-10 mx-auto max-w-md px-6">
                    <div className="h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
                </div>

                {/* MAP SECTION - DO NOT TOUCH */}
                <LiveMapPreview />

                <div className="relative z-10 mx-auto max-w-md px-6">
                    <div className="h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
                </div>

                <PricingSection />

                <FAQSection />

                <BottomCTA />

                <Footer />
            </div>
        </div>
    );
}
