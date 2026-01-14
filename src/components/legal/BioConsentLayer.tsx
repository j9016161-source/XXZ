"use client";

/**
 * @Agent-Identity
 * Name: BioConsentLayer
 * Type: Legal-Compliance (GDPR)
 * 
 * @Agent-Mission
 * Context: Blocks access to Biometric Scanner until explicit consent.
 * Wording: Strictly defined to clarify "Ephemeral Processing".
 * 
 * @Agent-Compliance
 * Visuals: Glassmorphism (#2F3E3B Text).
 * Privacy: Must emphasize NO STORAGE of video.
 */

import React, { useState } from "react";
import { ShieldCheck, Lock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface BioConsentLayerProps {
    onConsentGiven: () => void;
}

export default function BioConsentLayer({ onConsentGiven }: BioConsentLayerProps) {
    const [isVisible, setIsVisible] = useState(true);

    const handleAgree = () => {
        setIsVisible(false);
        // Small delay to allow animation to finish before triggering callback
        setTimeout(onConsentGiven, 500);
    };

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
                    className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-white/10 backdrop-blur-xl"
                >
                    <motion.div
                        initial={{ scale: 0.9, y: 20 }}
                        animate={{ scale: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        className="bg-white/90 rounded-2xl p-8 max-w-md shadow-2xl border border-[#2F3E3B]/10"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 bg-[#8C9E8E]/20 rounded-full text-[#2F3E3B]">
                                <ShieldCheck size={28} />
                            </div>
                            <h2 className="text-xl font-serif text-[#2F3E3B]">Bio-Privacy Guard</h2>
                        </div>

                        <div className="space-y-4 text-sm text-[#2F3E3B]/80 leading-relaxed mb-8">
                            <p>
                                <strong>Biometrische Analyse:</strong> Wir nutzen temporäre Gesichts-Erkennung (Face Mesh), um Ihre Haut-Elastizität zu messen.
                            </p>

                            <div className="p-3 bg-[#F9F7F2] rounded-lg border border-[#2F3E3B]/5 flex gap-3 items-start">
                                <Lock size={16} className="mt-1 shrink-0 opacity-60" />
                                <span className="text-xs">
                                    <strong>Ephemeral Processing:</strong> Das Video wird nur im Arbeitsspeicher (RAM) verarbeitet und sofort danach gelöscht. Es erfolgt <u>keine dauerhafte Speicherung</u> Ihres Bildes.
                                </span>
                            </div>

                            <p className="text-xs opacity-70">
                                Durch Fortfahren bestätigen Sie, dass Sie über 18 Jahre alt sind und der Verarbeitung gem. Art. 9 DSGVO zustimmen.
                            </p>
                        </div>

                        <button
                            onClick={handleAgree}
                            className="w-full bg-[#2F3E3B] text-[#F9F7F2] font-bold py-4 rounded-xl hover:bg-[#1a2422] transition-colors relative overflow-hidden group"
                        >
                            <span className="relative z-10">ICH STIMME ZU</span>
                            <div className="absolute inset-0 bg-[#8C9E8E] transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left opacity-20"></div>
                        </button>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
