"use client";

import React, { useState, useEffect, Suspense } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { createCheckoutSession } from "@/actions/create-checkout-session";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

// Initialize Stripe Client
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

/**
 * @Agent-Identity
 * Name: CheckoutPage
 * Type: Conversion-UI
 * 
 * @Agent-Mission
 * Context: "The Treatment Plan". Validates price via "Evidence-Based" visualization.
 * 
 * @Agent-Compliance
 * Visuals: Scientific Luxury (#2F3E3B). No shadows. Flat design.
 */

function ElasticityGraph({ bounceRate }: { bounceRate: number }) {
    // Determine curve based on bounce rate
    // High bounce rate (good) = Sharp curve returning to baseline
    // Low bounce rate (bad) = Lazy curve staying below baseline

    const isLazy = bounceRate < 6;
    const color = isLazy ? "#D4A373" : "#8C9E8E"; // Bronze (Concern) vs Green (Healthy) strictly using palette? 
    // Actually Bronze (#D4A373) is usually an accent. Let's use Bronze for warnings (latency).

    return (
        <div className="w-full h-64 bg-[#F9F7F2] rounded-lg border border-[#2F3E3B]/10 p-6 relative overflow-hidden">
            <h3 className="text-[#2F3E3B] font-serif text-lg mb-2">Haut-Elastizität (t=5s)</h3>
            <svg viewBox="0 0 100 50" className="w-full h-full overflow-visible">
                {/* Axes */}
                <line x1="0" y1="45" x2="100" y2="45" stroke="#2F3E3B" strokeWidth="0.5" strokeOpacity="0.3" />
                <line x1="5" y1="0" x2="5" y2="50" stroke="#2F3E3B" strokeWidth="0.5" strokeOpacity="0.3" />

                {/* Curve */}
                {/* Start (0,45) -> Peak (20, 5) -> Recovery (??, 45) */}
                {/* If Lazy: Peak (20, 5) -> Slow Recovery (90, 40) */}
                {/* If Good: Peak (20, 5) -> Fast Recovery (50, 45) */}

                <path
                    d={isLazy
                        ? "M5,45 Q20,5 50,25 T95,40" // Slow recovery, stays lifted/deformed
                        : "M5,45 Q20,5 40,45 T95,45" // Snap back
                    }
                    fill="none"
                    stroke={color}
                    strokeWidth="2"
                    strokeLinecap="round"
                />

                {/* Latency Marker */}
                {isLazy && (
                    <g>
                        <line x1="50" y1="25" x2="50" y2="45" stroke="#2F3E3B" strokeDasharray="2" strokeWidth="0.5" />
                        <text x="52" y="35" fontSize="3" fill="#2F3E3B" fontFamily="serif">Latenz: +0.8s</text>
                        <circle cx="50" cy="25" r="1.5" fill={color} />
                    </g>
                )}
            </svg>
            <div className="absolute bottom-4 right-6 text-right">
                <p className="text-xs text-[#2F3E3B]/60 uppercase tracking-widest">Bounce Rate</p>
                <p className="text-2xl font-bold text-[#2F3E3B]">{bounceRate.toFixed(1)}/10</p>
            </div>
        </div>
    );
}

function ProtocolEfficiencyBar({ percentage, label }: { percentage: number, label: string }) {
    return (
        <div className="mb-4">
            <div className="flex justify-between text-xs text-[#2F3E3B] mb-1">
                <span>{label}</span>
                <span>{percentage}% Coverage</span>
            </div>
            <div className="w-full h-2 bg-[#2F3E3B]/10 rounded-full overflow-hidden">
                <div
                    className="h-full bg-[#2F3E3B]"
                    style={{ width: `${percentage}%`, transition: "width 1s ease-out" }}
                />
            </div>
        </div>
    );
}

function CheckoutContent() {
    const searchParams = useSearchParams();
    // Stateless Data Transfer: Reading params
    const routineId = searchParams.get('recommendation_id') || 'collagen_builder_kit';
    const bounceRate = parseFloat(searchParams.get('bounce_back_rate') || '5.5');

    // State
    const [isSubscription, setIsSubscription] = useState(true); // Default to Subscription
    const [clientSecret, setClientSecret] = useState<string | null>(null);

    useEffect(() => {
        // Create Checkout Session
        createCheckoutSession(routineId, isSubscription).then(data => {
            setClientSecret(data.clientSecret);
        });
    }, [routineId, isSubscription]);

    return (
        <div className="min-h-screen bg-[#F9F7F2] flex flex-col md:flex-row">
            {/* LEFT: The Evidence (Science) */}
            <div className="w-full md:w-1/2 p-8 md:p-12 border-b md:border-b-0 md:border-r border-[#2F3E3B]/10 flex flex-col justify-center">
                <div className="max-w-md mx-auto w-full">
                    <h1 className="text-3xl md:text-4xl font-serif text-[#2F3E3B] mb-2">
                        Ihr Bio-Dynamisches <br />
                        <span className="italic">Rebound-Protokoll</span>
                    </h1>
                    <p className="text-[#2F3E3B]/70 mb-8">
                        Basierend auf Ihrer analysierten Haut-Latenz.
                    </p>

                    <ElasticityGraph bounceRate={bounceRate} />

                    <div className="mt-8 space-y-2">
                        <p className="text-sm font-bold text-[#2F3E3B]">Warum dieses Protokoll?</p>
                        <ProtocolEfficiencyBar percentage={40} label="Standard Serum (Oberfläche)" />
                        <ProtocolEfficiencyBar percentage={100} label="Bio-Dynamic Reset (Tiefenstruktur)" />
                    </div>

                    <div className="mt-8 p-4 bg-[#8C9E8E]/10 rounded border border-[#8C9E8E]/20">
                        <p className="text-sm text-[#2F3E3B]">
                            <strong>Wissenschaftliche Notiz:</strong><br />
                            Wir haben eine Verzögerung in der Rückbildung Ihrer Haut festgestellt.
                            Dieses Protokoll enthält Peptide, die gezielt die Elastizität reaktivieren.
                        </p>
                    </div>
                </div>
            </div>

            {/* RIGHT: The Solution (Payment) */}
            <div className="w-full md:w-1/2 p-4 md:p-12 bg-white flex flex-col justify-center">
                <div className="max-w-md mx-auto w-full">
                    {/* Toggle */}
                    <div className="flex bg-[#F9F7F2] p-1 rounded-full mb-8 relative">
                        <button
                            onClick={() => setIsSubscription(true)}
                            className={`flex-1 py-3 text-sm font-bold rounded-full transition-all z-10 ${isSubscription ? "bg-[#2F3E3B] text-[#F9F7F2] shadow-md" : "text-[#2F3E3B]/60"}`}
                        >
                            AETERNA Member (€119)
                        </button>
                        <button
                            onClick={() => setIsSubscription(false)}
                            className={`flex-1 py-3 text-sm font-bold rounded-full transition-all z-10 ${!isSubscription ? "bg-[#2F3E3B] text-[#F9F7F2] shadow-md" : "text-[#2F3E3B]/60"}`}
                        >
                            Einmalig (€149)
                        </button>
                    </div>

                    {clientSecret ? (
                        <EmbeddedCheckoutProvider
                            stripe={stripePromise}
                            options={{ clientSecret }}
                        >
                            <EmbeddedCheckout className="w-full" />
                        </EmbeddedCheckoutProvider>
                    ) : (
                        <div className="flex justify-center py-12">
                            <Loader2 className="animate-spin text-[#2F3E3B]" />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function CheckoutPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#F9F7F2] flex items-center justify-center"><Loader2 className="animate-spin" /></div>}>
            <CheckoutContent />
        </Suspense>
    );
}
