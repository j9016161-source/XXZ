// Need to import directly from the file. 
// Note: Since it's a server action file, 'use server' might cause issues with tsx if not handled carefully, 
// but for unit testing logic functions it should be fine if we only import the pure function.

import { mapToAeternaSchema, GeminiRawResponse } from "../src/utils/bio-dynamics-mapper";

/**
 * Verification Script: Recommendation Logic
 * Purpose: Ensure that the 'bounce_back_rate' and other metrics correctly trigger the specific Product Kits.
 */

function verifyRecommendationLogic() {
    console.log("🧪 Starting Recommendation Logic Verification...");

    // Test Case A: Low Bounce Back Rate -> Collagen Builder
    const caseA: GeminiRawResponse = {
        metrics: {
            bounce_back_rate: 3, // TRIGGER (< 6)
            hydration_level: 8,
            texture_index: 7,
            glow_score: 7,
            elasticity_visual: 4,
            dynamic_balance: 8
        },
        temporal_insight: "Recovery slow.",
        visual_summary: "Elastizität vermindert.",
        recommended_routine_id: "generic" // Should be overwritten
    };

    const resultA = mapToAeternaSchema(caseA);
    console.log(`\nCase A (Bounce Rate 3):`);
    console.log(`- Routine ID: ${resultA.recommended_routine_id}`);
    console.log(`- Summary: ${resultA.visual_summary}`);

    if (resultA.recommended_routine_id !== "collagen_builder_kit") {
        console.error("❌ Case A Failed: Expected 'collagen_builder_kit'");
        process.exit(1);
    }
    if (!resultA.visual_summary.includes("Reaktivierung der Spannkraft")) {
        console.error("❌ Case A Failed: Pitch text missing.");
        process.exit(1);
    }


    // Test Case B: Low Hydration -> Barrier Restore
    const caseB: GeminiRawResponse = {
        metrics: {
            bounce_back_rate: 8,
            hydration_level: 4, // TRIGGER (< 5)
            texture_index: 5,
            glow_score: 4,
            elasticity_visual: 8,
            dynamic_balance: 8
        },
        temporal_insight: "Skin dry.",
        visual_summary: "Trockene Haut.",
        recommended_routine_id: "generic"
    };

    const resultB = mapToAeternaSchema(caseB);
    console.log(`\nCase B (Hydration 4):`);
    console.log(`- Routine ID: ${resultB.recommended_routine_id}`);

    if (resultB.recommended_routine_id !== "barrier_restore_kit") {
        console.error("❌ Case B Failed: Expected 'barrier_restore_kit'");
        process.exit(1);
    }


    // Test Case C: Low Balance -> Stress Defense
    const caseC: GeminiRawResponse = {
        metrics: {
            bounce_back_rate: 9,
            hydration_level: 8,
            texture_index: 8,
            glow_score: 8,
            elasticity_visual: 9,
            dynamic_balance: 4 // TRIGGER (< 5)
        },
        temporal_insight: "Asymmetric movement.",
        visual_summary: "Stress detected.",
        recommended_routine_id: "generic"
    };

    const resultC = mapToAeternaSchema(caseC);
    console.log(`\nCase C (Dynamic Balance 4):`);
    console.log(`- Routine ID: ${resultC.recommended_routine_id}`);

    if (resultC.recommended_routine_id !== "stress_defense_kit") {
        console.error("❌ Case C Failed: Expected 'stress_defense_kit'");
        process.exit(1);
    }

    console.log("\nSTATUS: GREEN. Logic Verified.");
}

verifyRecommendationLogic();
