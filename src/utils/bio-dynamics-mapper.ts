// Utility for mapping Gemini Response to Aeterna Schema
// Extracted to avoid "Server Actions must be async" error when exporting from 'use server' files.

import { AnalysisResult } from "@/lib/types/aeterna-schema";

export interface GeminiRawResponse {
    metrics: {
        hydration_level: number;
        texture_index: number;
        glow_score: number;
        elasticity_visual: number;
        bounce_back_rate: number;
        dynamic_balance: number;
    };
    temporal_insight: string;
    visual_summary: string;
    recommended_routine_id: string;
}

export function mapToAeternaSchema(raw: GeminiRawResponse): AnalysisResult {
    // 4. Recommendation Logic Override
    // We strictly enforce the logic requirements here based on the metrics returned

    let routineId = raw.recommended_routine_id;
    let visualSummary = raw.visual_summary;

    const { bounce_back_rate, hydration_level, dynamic_balance } = raw.metrics;

    // Logic Priority: Collagen -> Barrier -> Stress
    if (bounce_back_rate < 6) {
        // Case A (COLLAGEN BUILDER)
        routineId = "collagen_builder_kit";
        // We might append to summary or trust AI. Let's ensure the diagnosis matches.
        if (!visualSummary.toLowerCase().includes("spannkraft")) {
            visualSummary = "Verzögerte Rückbildung erkannt. Fokus auf Reaktivierung der Spannkraft.";
        }
    } else if (hydration_level < 5) {
        // Case B (BARRIER RESTORE)
        routineId = "barrier_restore_kit";
    } else if (dynamic_balance < 5) {
        // Case C (STRESS DEFENSE)
        routineId = "stress_defense_kit";
    }

    // Ensure string length limit
    if (visualSummary.length > 140) {
        visualSummary = visualSummary.substring(0, 137) + "...";
    }

    return {
        metrics: {
            Hydration: raw.metrics.hydration_level,
            Texture: raw.metrics.texture_index,
            Glow: raw.metrics.glow_score,
            Elasticity: raw.metrics.elasticity_visual,
            BounceBackRate: raw.metrics.bounce_back_rate,
            DynamicBalance: raw.metrics.dynamic_balance
        },
        temporal_insight: raw.temporal_insight,
        visual_summary: visualSummary,
        recommended_routine_id: routineId
    };
}
