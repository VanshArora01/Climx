import { motion } from "framer-motion";
import { Plus, Minus } from "lucide-react";
import { useState } from "react";

const faqs = [
    {
        question: "How accurate are the flood simulations?",
        answer: "Our models are verified against historical data with an average accuracy of 94.2%. We use sub-meter Lidar data where available."
    },
    {
        question: "Does CLIMX integrate with existing GIS systems?",
        answer: "Yes, we support ESRI, Mapbox, and standard GeoJSON/KML exports. Our API allows for bidirectional data sync."
    },
    {
        question: "Is there a government discount?",
        answer: "We offer special pricing for municipal, state, and federal agencies. Contact our sales team for government procurement details."
    },
    {
        question: "How often is the satellite imagery updated?",
        answer: "Depending on the region, we update low-res imagery every 6 hours and high-res structural imagery every 2-3 days."
    }
];

export default function FAQSection() {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    return (
        <section className="relative z-10 px-6 py-32 md:px-12">
            <div className="mx-auto max-w-3xl">
                <div className="mb-16 text-center">
                    <h2 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
                        Common Questions
                    </h2>
                </div>

                <div className="space-y-4">
                    {faqs.map((faq, i) => (
                        <div
                            key={i}
                            className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] transition-colors hover:bg-white/[0.04]"
                        >
                            <button
                                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                                className="flex w-full items-center justify-between px-6 py-5 text-left"
                            >
                                <span className="font-medium text-white/90">{faq.question}</span>
                                {openIndex === i ? (
                                    <Minus className="h-4 w-4 text-white/40" />
                                ) : (
                                    <Plus className="h-4 w-4 text-white/40" />
                                )}
                            </button>
                            <motion.div
                                initial={false}
                                animate={{ height: openIndex === i ? "auto" : 0 }}
                                className="overflow-hidden"
                            >
                                <div className="px-6 pb-5 text-sm leading-relaxed text-white/50">
                                    {faq.answer}
                                </div>
                            </motion.div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
