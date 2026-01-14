"use client";

/**
 * @Agent-Identity
 * Name: ResultsView
 * Type: Feature-Container
 *
 * @Agent-Mission
 * Context: Präsentiert die Analyse-Ergebnisse und führt zum Kauf.
 * User-Action: Versteht den Hautzustand und kauft das empfohlene Produkt.
 *
 * @Agent-Contracts (Strict Coupling)
 * Input: AnalysisResult.
 * Output: UI mit 'Buy Now' Action.
 * Dependencies: Framer Motion, AnalysisResult Type.
 *
 * @Agent-Compliance (Red Lines)
 * Restrictions: Scientific Luxury Aesthetics. Keine medizinischen Claims.
 */

import React from "react";
import { motion, Variants } from "framer-motion";
import { AnalysisResult } from "@/lib/types/aeterna-schema";
import { ArrowRight, CheckCircle2, Droplets, Sparkles, Activity } from "lucide-react";


interface ResultsViewProps {
    result: AnalysisResult;
}

export default function ResultsView({ result }: ResultsViewProps) {
    // Animation Variants
    const containerVars: Variants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.2
            }
        }
    };

    const itemVars: Variants = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 50 } }
    };

    // Metric visualizer helper
    const MetricRow = ({ label, value, icon: Icon }: { label: string, value: number, icon: any }) => (
        <div className="flex items-center justify-between mb-4 p-3 bg-white/50 rounded-xl backdrop-blur-sm">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-[#F9F7F2] rounded-full text-[#2F3E3B]">
                    <Icon size={18} />
                </div>
                <span className="text-[#2F3E3B] font-medium">{label}</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="h-2 w-24 bg-[#E0E0E0] rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${value * 10}%` }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        className="h-full bg-[#8C9E8E]"
                    />
                </div>
                <span className="text-sm font-bold text-[#2F3E3B]">{value}/10</span>
            </div>
        </div>
    );

    // Helper for visual facelift: Generate a mock Session ID
    const sessionId = React.useMemo(() => `AE-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}-X9`, []);
    const sessionDate = new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();

    // Diagnostic Logic Helper
    const getDiagnosticConfig = (type: 'EYES' | 'MOUTH', score: number) => {
        if (type === 'EYES') {
            // TEXTURE / MICRO-TREMOR
            if (score >= 9) return {
                status: 'OPTIMAL',
                color: 'text-emerald-800 bg-emerald-50 border border-emerald-200',
                title: 'Pristine Resilience',
                body: "Exception structural integrity. Your orbital area demonstrates optimal collagen density, resisting mechanical fatigue even during peak expression.",
                causes: [
                    "Optimal Collagen Density",
                    "Low Oxidative Stress",
                    "Regenerative Sleep Cycles"
                ],
                tags: ['COLLAGEN_SHIELD', 'PEAK_ELASTICITY']
            };
            if (score >= 7) return {
                status: 'HEALTHY',
                color: 'text-teal-800 bg-teal-50 border border-teal-200',
                title: 'Dynamic Stability',
                body: "Good resistance to folding available. Minor dynamic lines appear during movement but do not leave static traces.",
                causes: [
                    "Balanced Hydration Levels",
                    "Moderate Expression Strain",
                    "Intact Lipid Barrier"
                ],
                tags: ['HEALTHY_STRUCTURE', 'PREVENTATIVE_CARE']
            };
            if (score >= 5) return {
                status: 'ATTENTION',
                color: 'text-amber-800 bg-amber-50 border border-amber-200',
                title: 'Dynamic Folding',
                body: "Visible stress lines detected. The skin folds deeply during smiling, suggesting early collagen depletion in the orbital zone.",
                causes: [
                    "Digital Eye Strain (Screen Exposure)",
                    "Early Photo-Aging (UV Impact)",
                    "Volume Dehydration"
                ],
                tags: ['COLLAGEN_SUPPORT_NEEDED', 'MECHANICAL_STRESS']
            };
            return {
                status: 'CRITICAL',
                color: 'text-rose-900 bg-rose-50 border border-rose-200',
                title: 'Deep Mechanical Etching',
                body: "High-intensity contractions are creating deep channels in the dermis. High risk of permanent 'Crow's Feet' setting without peptide intervention.",
                causes: [
                    "Chronic Micro-Tension (Squinting)",
                    "Significant Collagen Breakdown",
                    "Environmental Stressors"
                ],
                tags: ['STRUCTURAL_FATIGUE', 'URGENT_REPAIR']
            };
        } else {
            // ELASTICITY / MOUTH
            if (score >= 9) return {
                status: 'OPTIMAL',
                color: 'text-emerald-800 bg-emerald-50 border border-emerald-200',
                title: 'Peak Hydro-Elasticity',
                body: "Instant 'Snap-Back' detected. Your collagen matrix behaves with youthful elasticity.",
                causes: [
                    "High Elastin Quality",
                    "Lipid Barrier Integrity",
                    "Metabolic Vitality"
                ],
                tags: ['HYDRO_LOCK', 'YOUTHFUL_SNAP']
            };
            if (score >= 7) return {
                status: 'HEALTHY',
                color: 'text-teal-800 bg-teal-50 border border-teal-200',
                title: 'Rapid Recovery',
                body: "Solid bounce-back rate. The nasolabial fold smooths out quickly, though hydration could optimize the final 10%.",
                causes: [
                    "Good Hydration Base",
                    "Standard Aging Curve",
                    "Dietary Protein Support"
                ],
                tags: ['GOOD_ELASTICITY', 'HYDRATE_TO_OPTIMIZE']
            };
            if (score >= 5) return {
                status: 'WARNING',
                color: 'text-amber-800 bg-amber-50 border border-amber-200',
                title: 'Desiccated Recovery',
                body: "Delayed recoil. The skin lacks the hydration cushion to snap back instantly, leaving a 'shadow' after smiling.",
                causes: [
                    "Glycation (Sugar Aging)",
                    "Transepidermal Water Loss",
                    "Early Volume Loss"
                ],
                tags: ['DEHYDRATION_DETECTED', 'ELASTIN_BOOST']
            };
            return {
                status: 'CRITICAL',
                color: 'text-rose-900 bg-rose-50 border border-rose-200',
                title: 'Structural Lag',
                body: "Significant recovery delay. The deep fold persists long after the expression fades, indicating compromised elastomer bundles.",
                causes: [
                    "Elastosis (Fiber Clumping)",
                    "Deep Cellular Dehydration",
                    "Gravitational Impact"
                ],
                tags: ['ELASTIN_BREAKDOWN', 'DEEP_HYDRATION_REQ']
            };
        }
    };

    const DiagnosticCard = ({ type, score, neutralImg, activeImg }: { type: 'EYES' | 'MOUTH', score: number, neutralImg: string, activeImg: string }) => {
        const config = getDiagnosticConfig(type, score);

        return (
            <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-6">
                {/* Clinical Header Stripe */}
                <div className={`h-1.5 w-full ${config.color.includes('rose') ? 'bg-rose-900' : config.color.includes('amber') ? 'bg-amber-600' : 'bg-emerald-600'}`}></div>

                <div className="p-6">
                    {/* Header */}
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400">ZONE ID: {type}</span>
                            </div>
                            <h3 className="text-xl font-serif text-[#1a1a1a] leading-tight">{config.title}</h3>
                        </div>
                        <div className={`px-3 py-1 pb-0.5 rounded-full text-[10px] font-bold tracking-widest uppercase ${config.color}`}>
                            {config.status}
                        </div>
                    </div>

                    {/* Clinical Slides Layout */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="relative">
                            <div className="aspect-square rounded-lg overflow-hidden bg-gray-50 border border-gray-100">
                                <img src={neutralImg} className="w-full h-full object-cover mix-blend-multiply opacity-90" alt="Rest" />
                            </div>
                            <div className="mt-2 text-center">
                                <span className="text-[9px] font-mono text-gray-400 uppercase tracking-widest">State: REST</span>
                            </div>
                        </div>
                        <div className="relative">
                            <div className={`aspect-square rounded-lg overflow-hidden border-2 ${config.color.includes('rose') ? 'border-rose-900' : 'border-[#D4A373]'} shadow-lg transform scale-[1.02]`}>
                                <img src={activeImg} className="w-full h-full object-cover" alt="Active" />
                                {/* Dynamic Overlay Pulse */}
                                <div className={`absolute inset-0 opacity-20 animate-pulse ${config.color.includes('rose') ? 'bg-rose-500' : 'bg-[#D4A373]'}`}></div>
                            </div>
                            <div className="mt-2 text-center">
                                <span className={`text-[9px] font-mono uppercase tracking-widest font-bold ${config.color.includes('rose') ? 'text-rose-900' : 'text-[#D4A373]'}`}>State: ACTIVE</span>
                            </div>
                        </div>
                    </div>

                    {/* Diagnosis Block */}
                    <div className="bg-[#F9F9F9] rounded-lg p-5 border border-gray-100 mb-4">
                        <p className="text-sm text-gray-700 leading-relaxed font-light mb-4 text-justify">
                            {config.body}
                        </p>

                        <div className="flex flex-wrap gap-2">
                            {config.tags.map(tag => (
                                <span key={tag} className="text-[9px] font-mono text-gray-500 bg-white px-2 py-1 rounded border border-gray-200">
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Root Causes Section */}
                    <div className="border-t border-[#2F3E3B]/10 pt-3 mb-4">
                        <h5 className="text-[9px] font-bold uppercase tracking-widest text-gray-400 mb-2">Identified Drivers</h5>
                        <ul className="grid gap-2">
                            {config.causes.map((cause, idx) => (
                                <li key={idx} className="text-xs text-gray-600 flex items-center gap-2 font-light">
                                    <span className={`w-1 h-1 rounded-full ${config.color.includes('rose') ? 'bg-rose-900' : 'bg-[#D4A373]'}`}></span>
                                    {cause}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Comparative Graph */}
                    <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                        <div className="flex justify-between items-end mb-2">
                            <span className="text-[9px] font-mono text-gray-400 uppercase tracking-widest">Cohort Comparison</span>
                            <span className="text-[10px] font-bold text-[#1a1a1a]">{score.toFixed(1)} <span className="text-gray-400 font-light">/ 10.0</span></span>
                        </div>

                        <div className="relative h-8 w-full">
                            {/* Background Track */}
                            <div className="absolute top-1/2 left-0 right-0 h-1.5 bg-gray-200 rounded-full overflow-hidden transform -translate-y-1/2">
                                <div className="w-full h-full bg-gradient-to-r from-rose-300 via-amber-200 to-emerald-300 opacity-50"></div>
                            </div>

                            {/* Population Average Marker */}
                            <div className="absolute top-1/2 transform -translate-y-1/2 flex flex-col items-center" style={{ left: `${type === 'EYES' ? 65 : 72}%` }}>
                                <div className="h-2.5 w-[2px] bg-gray-400 mb-0.5"></div>
                                <span className="text-[8px] font-mono text-gray-400 leading-none">AVG</span>
                            </div>

                            {/* User Score Marker */}
                            <div className="absolute top-1/2 transform -translate-y-1/2 z-10 flex flex-col items-center transition-all duration-1000 ease-out" style={{ left: `${score * 10}%` }}>
                                <div className={`w-3 h-3 rounded-full border-2 border-white shadow-sm flex items-center justify-center ${config.color.replace('text-', 'bg-').split(' ')[0]}`}>
                                    <div className="w-1 h-1 bg-white rounded-full animate-pulse"></div>
                                </div>
                                <div className={`mt-1 px-1.5 py-0.5 rounded text-[8px] font-bold text-white shadow-sm ${config.color.replace('text-', 'bg-').split(' ')[0]}`}>
                                    YOU
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-between mt-1 text-[8px] text-gray-400 font-mono">
                            <span>CRITICAL</span>
                            <span>OPTIMAL</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <motion.div
            variants={containerVars}
            initial="hidden"
            animate="show"
            className="w-full max-w-md mx-auto bg-[#FDFCFB] min-h-[100dvh] flex flex-col font-sans"
        >
            {/* Clinical Header */}
            <header className="pt-8 px-6 pb-2 border-b border-gray-100 bg-white/50 backdrop-blur-sm sticky top-0 z-20">
                <div className="flex justify-between items-end mb-4">
                    <div>
                        <div className="text-[10px] font-mono text-gray-400 mb-1">SESSION: {sessionId}</div>
                        <h1 className="text-2xl font-serif text-[#1a1a1a]">Bio-Dynamic Report</h1>
                    </div>
                    <div className="text-right">
                        <div className="text-[10px] font-mono text-gray-400 mb-1">DATE</div>
                        <div className="text-xs font-bold text-[#1a1a1a]">{sessionDate}</div>
                    </div>
                </div>
            </header>

            <main className="px-6 py-6 pb-24">
                {/* Hero Metric: Bounce Back Rate - Refined Layout */}
                <motion.div variants={itemVars} className="mb-12 text-center relative">
                    <div className="inline-block relative">
                        <svg className="w-48 h-48 transform -rotate-90">
                            <circle cx="96" cy="96" r="88" stroke="#F0F0F0" strokeWidth="2" fill="transparent" />
                            <motion.circle
                                cx="96" cy="96" r="88"
                                stroke="#1a1a1a"
                                strokeWidth="3"
                                fill="transparent"
                                strokeLinecap="square"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: result.metrics.BounceBackRate / 10 }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                                style={{ strokeDasharray: 552 }}
                            />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-5xl font-serif text-[#1a1a1a] tracking-tight">{result.metrics.BounceBackRate}</span>
                            <span className="text-[9px] font-mono uppercase tracking-widest text-gray-400 mt-1">Bounce Index</span>
                        </div>
                    </div>
                    <p className="mt-6 text-sm italic text-gray-600 max-w-[280px] mx-auto font-serif">
                        "{result.temporal_insight}"
                    </p>
                </motion.div>

                {/* Diagnostic Insight Cards */}
                {result.comparisonImages && (
                    <motion.div variants={itemVars} className="space-y-8">
                        <div className="flex items-center gap-4 mb-2">
                            <div className="h-[1px] bg-gray-200 flex-1"></div>
                            <span className="text-[9px] font-mono font-bold text-gray-400 uppercase tracking-widest">Regional Analysis</span>
                            <div className="h-[1px] bg-gray-200 flex-1"></div>
                        </div>

                        <DiagnosticCard
                            type="EYES"
                            score={result.metrics.Texture}
                            neutralImg={result.comparisonImages.eyes.neutral}
                            activeImg={result.comparisonImages.eyes.smile}
                        />

                        <DiagnosticCard
                            type="MOUTH"
                            score={result.metrics.Elasticity}
                            neutralImg={result.comparisonImages.mouth.neutral}
                            activeImg={result.comparisonImages.mouth.smile}
                        />
                    </motion.div>
                )}

                {/* Detailed Metrics */}
                <motion.div variants={itemVars} className="mb-8">
                    <h3 className="text-sm font-bold text-[#2F3E3B]/50 uppercase tracking-widest mb-4">Core Vitality Markers</h3>
                    <MetricRow label="Elasticity" value={result.metrics.Elasticity} icon={Activity} />
                    <MetricRow label="Hydration" value={result.metrics.Hydration} icon={Droplets} />
                    <MetricRow label="Glow" value={result.metrics.Glow} icon={Sparkles} />
                </motion.div>

                {/* Product Recommendation / Action */}
                <motion.div variants={itemVars} className="mt-auto pt-6 border-t border-[#2F3E3B]/10">
                    <div className="bg-[#2F3E3B] rounded-2xl p-6 text-[#F9F7F2] relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[#FFFFFF]/5 rounded-full blur-3xl transform translate-x-10 -translate-y-10"></div>

                        <h4 className="text-lg font-bold mb-2">Recommended Protocol</h4>
                        <p className="text-[#F9F7F2]/80 text-sm mb-6 leading-relaxed">
                            {result.visual_summary}
                        </p>

                        <a
                            href={`/checkout?recommendation_id=${result.recommended_routine_id}&bounce_back_rate=${result.metrics.BounceBackRate}`}
                            className="w-full bg-[#D4A373] text-[#2F3E3B] font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-[#C49363] transition-colors"
                        >
                            <span>Begin Ritual</span>
                            <ArrowRight size={18} />
                        </a>
                        <div className="text-center mt-3">
                            <span className="text-[10px] text-[#F9F7F2]/40 uppercase tracking-widest">One-time purchase • $49.00</span>
                        </div>
                    </div>
                </motion.div>
            </main>
        </motion.div>
    );
}
