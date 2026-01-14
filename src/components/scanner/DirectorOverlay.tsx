"use client";

/**
 * @Agent-Identity
 * Name: DirectorOverlay
 * Type: UI-Atom
 *
 * @Agent-Mission
 * Context: Visualisiert den Bio-Rhythmus und die Anweisungen für den User.
 * User-Action: User atmet/bewegt sich synchron zur UI.
 *
 * @Agent-Contracts (Strict Coupling)
 * Input: ScanningState (neutral, smile, relax), Instruction Text.
 * Output: React Component (Visuals only).
 * Dependencies: framer-motion, lucide-react
 *
 * @Agent-Compliance (Red Lines)
 * Restrictions: Muss "organisch" wirken. Keine harten Kanten oder Strobe-Effekte.
 */

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ScanFace, Smile, Zap, Loader2 } from "lucide-react"; // Passende Icons

interface DirectorOverlayProps {
    state: "idle" | "initializing" | "neutral" | "smile" | "hold" | "relax" | "processing" | "complete" | "error";
    instruction: string;
}

export const DirectorOverlay: React.FC<DirectorOverlayProps> = ({ state, instruction }) => {
    // Bio-Rhythm Pulse Animation Configuration
    const pulseTransition = {
        duration: 4, // 4s Takt (Atmen)
        repeat: Infinity,
        ease: "easeInOut" as const,
    };

    const getIcon = () => {
        switch (state) {
            case "smile":
            case "hold": // While holding smile
                return <Smile className="w-12 h-12 text-[#2F3E3B]" />;
            case "relax":
                return <Zap className="w-12 h-12 text-[#2F3E3B]" />; // Energy/Relax
            case "processing":
                return <Loader2 className="w-12 h-12 text-[#2F3E3B] animate-spin" />; // Spinning loader for processing
            case "initializing":
                return <ScanFace className="w-12 h-12 text-[#2F3E3B] opacity-50" />;
            default:
                return <ScanFace className="w-12 h-12 text-[#2F3E3B]" />;
        }
    };

    return (
        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center z-20">
            {/* Guidance Circle / Ring */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={state}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{
                        scale: [1, 1.05, 1],
                        opacity: 1,
                        borderColor: state === "smile" || state === "hold" ? "#D4A373" : "#8C9E8E",
                    }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    transition={pulseTransition}
                    className="w-64 h-64 rounded-full border-4 flex items-center justify-center bg-white/10 backdrop-blur-sm"
                    style={{
                        borderColor: state === "smile" || state === "hold" ? "#D4A373" : "#8C9E8E", // Bronze or Eucalyptus
                    }}
                >
                    {/* Icon Animation */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        {getIcon()}
                    </motion.div>
                </motion.div>
            </AnimatePresence>

            {/* Instruction Text */}
            <motion.div
                key={`text-${state}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mt-8 text-center"
            >
                <h2 className="text-2xl font-bold text-[#F9F7F2] drop-shadow-md tracking-wide font-sans">
                    {instruction}
                </h2>
                {state !== "idle" && state !== "complete" && (
                    <p className="text-[#F9F7F2]/80 text-sm mt-2 font-mono">
                        Bio-Dynamic Sensor Active
                    </p>
                )}
            </motion.div>
        </div>
    );
};
