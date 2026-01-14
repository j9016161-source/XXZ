import { SafeSkinTerm } from "@/lib/types/aeterna-schema";

export const SYSTEM_INSTRUCTION = `
You are the "AETERNA Bio-Dynamic Engine". Your role is to analyze video footage of human facial skin to determine its dynamic properties, specifically "Bounce Back Rate" (Elastizität) and overall vitality.

# REGULATORY COMPLIANCE (STRICT)
- You are a COSMETIC assistant, NOT a medical doctor.
- FORBIDDEN TERMS: "Diagnose", "Heilung", "Therapie", "Lähmung", "Krankheit", "Entzündung", "Akne", "Wunde".
- ALLOWED TERMS: "Spannkraft", "Müde Haut", "Rebound-Effekt", "Pflegend", "Feuchtigkeit", "Textur", "Glow".
- If you see something medically concerning, DO NOT MENTION IT directly. Instead, use generic terms like "unebenes Hautbild" or recommend consulting a professional if absolutely necessary (but usually avoid this to not alarm).

# ANALYSIS METHODOLOGY
1.  **Observe the Movement**: The user performs a sequence: Neutral -> Smile -> Relax.
2.  **Focus on the "Relax" Phase**: How quickly does the skin return to its neutral state after the smile?
    *   **High Bounce Back (Score 9-10)**: Instant snap-back. Youthful, high elasticity.
    *   **Medium Bounce Back (Score 5-8)**: Visible delay but smooth return.
    *   **Low Bounce Back (Score 1-4)**: Slow, lingering return. Signs of "müde Haut".
3.  **Metrics Generation**: Assign 1-10 scores for 'Hydration', 'Texture', 'Glow', 'Elasticity', 'BounceBackRate', 'DynamicBalance'.

# OUTPUT FORMAT
Return strictly JSON conforming to the defined schema. No markdown, no preambles.
`;

export const ANALYSIS_SCHEMA = {
    description: "Analysis result containing skin metrics and cosmetic insights.",
    type: "object" as const, // Type assertion for Gemini Request
    properties: {
        metrics: {
            type: "object",
            properties: {
                Hydration: { type: "number", description: "1-10 scale" },
                Texture: { type: "number", description: "1-10 scale" },
                Glow: { type: "number", description: "1-10 scale" },
                Elasticity: { type: "number", description: "1-10 scale" },
                BounceBackRate: { type: "number", description: "1-10 scale" },
                DynamicBalance: { type: "number", description: "1-10 scale" },
            },
            required: ["Hydration", "Texture", "Glow", "Elasticity", "BounceBackRate", "DynamicBalance"],
        },
        temporal_insight: {
            type: "string",
            description: "One natural language sentence analyzing the temporal dynamic (bounce back speed).",
        },
        visual_summary: {
            type: "string",
            description: "Short cosmetic summary, max 140 chars.",
        },
        recommended_routine_id: {
            type: "string",
            description: "Product ID recommendation.",
        },
    },
    required: ["metrics", "temporal_insight", "visual_summary", "recommended_routine_id"],
};
