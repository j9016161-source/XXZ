'use server';

import { ScanPayload, AnalysisResult } from "@/lib/types/aeterna-schema";

/**
 * HEURISTIC SCORING ENGINE
 * Converts raw biometric data into "Cosmetic Scores" (1-10 Scale).
 */
function calculateHeuristics(payload: ScanPayload) {
    const { telemetry, regionalAnalysis } = payload;
    const { timestamps } = telemetry;
    const { scores } = regionalAnalysis;

    // 1. BOUNCE BACK RATE (Speed of Recovery)
    // Duration between Peak Smile and Full Relax
    // Typical range: 0.5s (Fast) to 3.0s (Slow)
    let recoveryDuration = timestamps.recovery_end - timestamps.apex_peak;
    if (recoveryDuration < 0.1) recoveryDuration = 0.5; // Fail-safe default

    // Formula: Faster recovery = Higher Score. 
    // < 0.5s -> 10.0
    // > 2.5s -> 4.0
    let bounceRate = 10 - ((recoveryDuration - 0.5) * 3);
    bounceRate = Math.max(4, Math.min(10, bounceRate));

    // 2. ELASTICITY
    // Strongly correlated with Bounce Rate, but influenced by Nasolabial depth
    // Deeper folds suggests slightly lower structural elasticity
    const elasticityPenalty = scores.nasolabialFold * 2; // 0.0 - 2.0 penalty
    let elasticity = bounceRate - elasticityPenalty;
    elasticity = Math.max(3, Math.min(9.8, elasticity));

    // 3. GLOW (Vitality)
    // Correlated with peak smile intensity (Blood flow, muscle activation)
    // Stronger smile = Higher "Vitality/Glow" score
    let glow = scores.mouthSmileAvg * 10 + 2; // Base offset
    glow = Math.max(5, Math.min(10, glow));

    // 4. TEXTURE (Smoothness)
    // Inverse correlation to static/dynamic wrinkles (Squint)
    // Less squinting artifacts = "Smoother" appearance scanning
    const squintAvg = (scores.eyeSquintLeft + scores.eyeSquintRight) / 2;
    let texture = 10 - (squintAvg * 8);
    texture = Math.max(4, Math.min(10, texture));

    // 5. HYDRATION
    // Inverse correlation to Nasolabial fold depth (Dehydrated skin shows deeper lines)
    let hydration = 10 - (scores.nasolabialFold * 10);
    hydration = Math.max(4, Math.min(9.5, hydration));

    // 6. DYNAMIC BALANCE
    // Symmetry check
    const asymmetry = Math.abs(scores.eyeSquintLeft - scores.eyeSquintRight);
    let balance = 10 - (asymmetry * 20);
    balance = Math.max(5, Math.min(10, balance));

    return {
        BounceBackRate: Number(bounceRate.toFixed(1)),
        Elasticity: Number(elasticity.toFixed(1)),
        Glow: Number(glow.toFixed(1)),
        Texture: Number(texture.toFixed(1)),
        Hydration: Number(hydration.toFixed(1)),
        DynamicBalance: Number(balance.toFixed(1)),
        _debug: { recoveryDuration }
    };
}

export async function analyzeBioDynamics(payload: ScanPayload): Promise<AnalysisResult> {
    const { regionalAnalysis, userEmail } = payload;

    // Calculate Dynamic Scores
    const scores = calculateHeuristics(payload);

    // Simulate Server-Side Processing
    console.log("-----------------------------------------");
    console.log(`SERVER: Analyzing Scan for ${userEmail || "Guest"}`);
    console.log("-----------------------------------------");
    console.log(`⏱️ Recovery Duration: ${scores._debug.recoveryDuration.toFixed(2)}s`);
    console.log(`📊 Calculated Scores:`, scores);

    // Simulate Email Dispatch with DYNAMIC content
    if (regionalAnalysis) {
        console.log("-----------------------------------------");
        console.log("📧 MOCK EMAIL DISPATCH:");
        console.log(`To: ${userEmail || "Customer"}`);
        console.log(`Subject: Dein AETERNA Report (Elasticity: ${scores.Elasticity}/10)`);
        console.log(`Body: "Deine Bounce-Back-Rate von ${scores.BounceBackRate} ist ${scores.BounceBackRate > 8 ? "exzellent" : "verbesserungsfähig"}. Siehe Anhang für Details."`);
        console.log(`Attachments: [neutral_eyes.jpg, smile_eyes.jpg (Squint: ${(regionalAnalysis.scores.eyeSquintLeft * 100).toFixed(0)}%), neutral_mouth.jpg, smile_mouth.jpg]`);
        console.log("-----------------------------------------");
    }

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Dynamic Insight Generation
    let insight = "Gute Balance.";
    if (scores.BounceBackRate > 8) insight = "Hervorragende mikromuskuläre Reaktivität. Deine Haut entspannt sich extrem schnell.";
    else if (scores.BounceBackRate < 6) insight = "Verzögerte Entspannungsphase. Deine Haut benötigt mehr Zeit zur Regeneration.";
    else insight = "Solide Elastizität mit Raum für Optimierung durch Hydratisierung.";

    // Return Dynamic Result
    return {
        metrics: {
            BounceBackRate: scores.BounceBackRate,
            Elasticity: scores.Elasticity,
            Hydration: scores.Hydration,
            Texture: scores.Texture,
            Glow: scores.Glow,
            DynamicBalance: scores.DynamicBalance
        },
        temporal_insight: insight,
        visual_summary: `Vitales Hautbild mit einem Glow-Faktor von ${scores.Glow}/10.`,
        recommended_routine_id: scores.Hydration < 7 ? "deep_hydration_protocol" : "glow_recovery_pro",
        comparisonImages: regionalAnalysis ? {
            eyes: { neutral: regionalAnalysis.images.neutralEyes, smile: regionalAnalysis.images.smileEyes },
            mouth: { neutral: regionalAnalysis.images.neutralMouth, smile: regionalAnalysis.images.smileMouth }
        } : undefined
    };
}
