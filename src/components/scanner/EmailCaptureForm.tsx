"use client";

import React, { useState } from "react";
import { Loader2, Mail, ArrowRight } from "lucide-react";

interface EmailCaptureFormProps {
    onSubmit: (email: string) => void;
}

export default function EmailCaptureForm({ onSubmit }: EmailCaptureFormProps) {
    const [email, setEmail] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!email.includes("@") || email.length < 5) {
            setError("Bitte gib eine gültige E-Mail-Adresse ein.");
            return;
        }

        setIsSubmitting(true);
        // Simulate minor interaction delay before handing off to scanner hook
        setTimeout(() => onSubmit(email), 300);
    };

    return (
        <div className="absolute inset-0 z-50 bg-[#F9F7F2] flex flex-col items-center justify-center p-6 text-center">
            <div className="max-w-xs w-full">
                <div className="mb-6 flex justify-center">
                    <div className="w-16 h-16 bg-[#D4A373]/10 rounded-full flex items-center justify-center border border-[#D4A373]/30">
                        <Mail className="w-8 h-8 text-[#D4A373]" />
                    </div>
                </div>

                <h2 className="text-2xl font-serif text-[#2F3E3B] mb-2 font-medium">
                    Analyse bereit
                </h2>
                <p className="text-[#5F6E6B] text-sm mb-8 leading-relaxed">
                    Dein Bio-Dynamic Report ist fertig. <br />
                    Gib deine E-Mail ein, um den vollständigen Vergleich inklusive Bilder zu erhalten.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="relative">
                        <input
                            type="email"
                            placeholder="deine@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={isSubmitting}
                            className="w-full bg-white border border-[#D4A373]/30 rounded-xl px-4 py-4 text-[#2F3E3B] placeholder:text-[#8C9E8E] focus:outline-none focus:ring-2 focus:ring-[#D4A373]/50 transition-all font-sans"
                        />
                    </div>

                    {error && (
                        <p className="text-red-500 text-xs text-left px-1 animate-pulse">{error}</p>
                    )}

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-[#2F3E3B] text-[#F9F7F2] font-medium text-lg py-4 rounded-xl shadow-lg hover:bg-[#1A2826] active:scale-[0.98] transition-all flex items-center justify-center gap-2 group"
                    >
                        {isSubmitting ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <>
                                Analyse anfordern
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </button>

                    <p className="text-[10px] text-[#8C9E8E] mt-4 uppercase tracking-widest text-center">
                        Privacy First • Daten werden nach Versand gelöscht
                    </p>
                </form>
            </div>
        </div>
    );
}
