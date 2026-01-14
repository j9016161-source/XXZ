"use client";

import React, { useState } from "react";
import { CameraFeed } from "./CameraFeed";
import { DirectorOverlay } from "./DirectorOverlay";
import ResultsView from "@/components/results/ResultsView";
import { useBioDynamicScan } from "@/hooks/useBioDynamicScan";
import { analyzeScan } from "@/actions/analyzeScan"; // Legacy, but kept for type safety in unused callback
import { Loader2 } from "lucide-react";
import BioConsentLayer from "@/components/legal/BioConsentLayer";
import EmailCaptureForm from "./EmailCaptureForm";

export default function ScannerCore() {
    const [hasConsent, setHasConsent] = useState(false);

    const {
        state,
        instruction,
        analysisResult,
        cameraRef,
        startScan,
        handleDataAvailable,
        debugComplete,
        submitScan
    } = useBioDynamicScan({
        isEnabled: hasConsent,
        onComplete: async (data) => {
            // ... (legacy logging preserved if needed, or removed if clean up desired)
            return null;
        }
    });

    // Debug logging
    if (state === "complete") {
        console.log(`[ScannerCore] State is complete, analysisResult:`, analysisResult);
    }

    if (state === "complete" && analysisResult) {
        console.log(`[ScannerCore] Rendering ResultsView`);
        return <ResultsView result={analysisResult} />;
    }

    // ... (error handling)

    return (
        <div className="relative w-full max-w-md mx-auto aspect-[9/16] bg-black rounded-3xl overflow-hidden shadow-2xl border border-[#2F3E3B]/20">
            {/* Bio-Privacy Gate */}
            {!hasConsent && (
                <BioConsentLayer onConsentGiven={() => setHasConsent(true)} />
            )}

            {/* Email Gate */}
            {state === "awaiting_email" && (
                <EmailCaptureForm onSubmit={submitScan} />
            )}

            {/* Hidden Debug Triggers for E2E */}
            <div id="debug-trigger-consent" className="hidden" onClick={() => setHasConsent(true)}></div>
            <div id="debug-trigger-complete" className="hidden" onClick={debugComplete}></div>

            {/* ONLY Render Camera if Consent Given & Not Email Gate */}
            {hasConsent && (
                <>
                    <CameraFeed
                        ref={cameraRef}
                        onStreamReady={() => { }}
                        onDataAvailable={handleDataAvailable}
                    />

                    {state === "initializing" && (
                        <div className="absolute inset-0 z-40 bg-[#F9F7F2]/90 backdrop-blur-sm flex flex-col items-center justify-center">
                            <Loader2 className="w-10 h-10 text-[#8C9E8E] animate-spin mb-4" />
                            <p className="text-[#2F3E3B] font-serif tracking-wide">{instruction}</p>
                        </div>
                    )}

                    {/* Hide Overlay during Email Gate (technically unmounted by state check above implies z-index lower, but cleaner to toggle) */}
                    {state !== "awaiting_email" && (
                        <DirectorOverlay state={state} instruction={instruction} />
                    )}

                    {state === "idle" && (
                        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                            <button
                                onClick={startScan}
                                className="bg-[#D4A373] text-[#2F3E3B] font-bold text-lg px-8 py-4 rounded-full shadow-lg hover:scale-105 transition-transform"
                            >
                                Begin Scan
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
