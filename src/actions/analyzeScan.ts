'use server';

import { GoogleGenerativeAI } from "@google/generative-ai";
import { ScanDataPoint } from "@/hooks/useBioDynamicScan";
import { AnalysisResult } from "@/lib/types/aeterna-schema";

/**
 * Analyzes real scan data using Google Gemini AI
 * @param scanData Array of measurement data points collected during the scan
 * @returns Analysis result with metrics and insights
 */
export async function analyzeScan(scanData: ScanDataPoint[]): Promise<AnalysisResult> {
    // DEBUG LOGS
    console.log("🚀 SERVER ACTION STARTED: analyzeScan");
    console.log("📊 Received Data Points:", scanData ? scanData.length : "NO DATA");
    console.log("🔑 API Key present:", !!process.env.GEMINI_API_KEY);
    console.log("📋 First data point:", scanData?.[0]);
    console.log("📋 Last data point:", scanData?.[scanData.length - 1]);
    
    if (!scanData || scanData.length === 0) {
        console.error("❌ CRITICAL: No scan data provided!");
        throw new Error("No scan data provided");
    }

    // Check for API key
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error("❌ CRITICAL: GEMINI_API_KEY not set!");
        console.error("❌ Available env vars:", Object.keys(process.env).filter(k => k.includes('GEMINI') || k.includes('GOOGLE')));
        throw new Error("GEMINI_API_KEY environment variable is not set. Please add it to your .env.local file. Get your API key from https://aistudio.google.com/app/apikey");
    }
    
    // Trim whitespace from API key (common issue)
    const trimmedApiKey = apiKey.trim();
    if (trimmedApiKey !== apiKey) {
        console.warn("⚠️ WARNING: API key had whitespace, trimmed it");
    }
    
    // Debug: Show API key info (without exposing full key)
    console.log(`[AnalyzeScan] API Key loaded: length=${trimmedApiKey.length}, first 10 chars: ${trimmedApiKey.substring(0, 10)}, last 5 chars: ${trimmedApiKey.substring(trimmedApiKey.length - 5)}`);

    console.log(`[AnalyzeScan] Processing ${scanData.length} data points`);

    // 1. DATA PROCESSING: Calculate summary statistics
    const calibrationData = scanData.filter(d => d.phase === 'CALIBRATION');
    const smileData = scanData.filter(d => d.phase === 'SMILE');
    const recoveryData = scanData.filter(d => d.phase === 'RECOVERY');

    // Average smile intensity in SMILE phase
    const avgSmile = smileData.length > 0
        ? smileData.reduce((sum, d) => sum + d.smile, 0) / smileData.length
        : 0;

    // Recovery speed (stability/variance in RECOVERY phase)
    const recoverySmiles = recoveryData.map(d => d.smile);
    const avgRecoverySmile = recoverySmiles.length > 0
        ? recoverySmiles.reduce((sum, s) => sum + s, 0) / recoverySmiles.length
        : 0;
    
    // Calculate variance (stability measure)
    const recoveryVariance = recoverySmiles.length > 0
        ? recoverySmiles.reduce((sum, s) => sum + Math.pow(s - avgRecoverySmile, 2), 0) / recoverySmiles.length
        : 0;
    const recoveryStability = Math.max(0, 1 - recoveryVariance); // Higher stability = lower variance

    // Phase durations
    const calibrationDuration = calibrationData.length > 0
        ? (calibrationData[calibrationData.length - 1].timestamp - calibrationData[0].timestamp) / 1000
        : 0;
    const smileDuration = smileData.length > 0
        ? (smileData[smileData.length - 1].timestamp - smileData[0].timestamp) / 1000
        : 0;
    const recoveryDuration = recoveryData.length > 0
        ? (recoveryData[recoveryData.length - 1].timestamp - recoveryData[0].timestamp) / 1000
        : 0;

    // Recovery speed: How quickly smile returns to neutral
    const initialRecoverySmile = recoveryData[0]?.smile || 0;
    const finalRecoverySmile = recoveryData[recoveryData.length - 1]?.smile || 0;
    const recoverySpeed = recoveryDuration > 0
        ? Math.abs(initialRecoverySmile - finalRecoverySmile) / recoveryDuration
        : 0;

    console.log(`[AnalyzeScan] Calculated metrics:`, {
        avgSmile: avgSmile.toFixed(3),
        recoverySpeed: recoverySpeed.toFixed(3),
        recoveryStability: recoveryStability.toFixed(3),
        durations: { calibration: calibrationDuration.toFixed(1), smile: smileDuration.toFixed(1), recovery: recoveryDuration.toFixed(1) }
    });

    // 2. BUILD PROMPT FOR GEMINI WITH REAL DATA
    console.log(`[AnalyzeScan] Building prompt with REAL data:`, {
        avgSmile: avgSmile.toFixed(4),
        recoverySpeed: recoverySpeed.toFixed(4),
        recoveryStability: recoveryStability.toFixed(4),
        calibrationDuration: calibrationDuration.toFixed(2),
        smileDuration: smileDuration.toFixed(2),
        recoveryDuration: recoveryDuration.toFixed(2)
    });
    
    const prompt = `Analysiere diese biometrischen Daten eines Video-Scans zur Haut-Elastizität.

Daten-Zusammenfassung (ECHTE MESSWERTE):
- Durchschnittliche Lächel-Intensität (SMILE Phase): ${avgSmile.toFixed(4)} (0.0 = neutral, 1.0 = maximales Lächeln)
- Entspannungsgeschwindigkeit (RECOVERY Phase): ${recoverySpeed.toFixed(4)} (höher = schneller zurück zu neutral)
- Entspannungsstabilität: ${recoveryStability.toFixed(4)} (1.0 = sehr stabil, 0.0 = unruhig)
- Phasen-Dauern: Kalibrierung ${calibrationDuration.toFixed(2)}s, Lächeln ${smileDuration.toFixed(2)}s, Entspannung ${recoveryDuration.toFixed(2)}s
- Anzahl Messpunkte: ${scanData.length} (CALIBRATION: ${calibrationData.length}, SMILE: ${smileData.length}, RECOVERY: ${recoveryData.length})

Aufgabe:
Analysiere diese ECHTEN Daten im Kontext von Haut-Elastizität und "Bounce Back Rate". Eine schnelle Entspannung nach einem Lächeln deutet auf gute Haut-Elastizität hin.

Gib mir eine kurze Analyse (3-4 Sätze) über:
1. Die Authentizität des Lächelns (war es natürlich oder forciert?) - basierend auf avgSmile=${avgSmile.toFixed(4)}
2. Das Stresslevel/Entspannungsfähigkeit (wie schnell kehrt die Haut zur Ruhe zurück?) - basierend auf recoverySpeed=${recoverySpeed.toFixed(4)}
3. Die Haut-Elastizität basierend auf der Entspannungsgeschwindigkeit und Stabilität

Antworte auf Deutsch, verwende nur kosmetische Begriffe (keine medizinischen).`;

    // 3. CALL GEMINI API
    try {
        // Use trimmed API key
        const finalApiKey = trimmedApiKey;
        
        // Debug: Show API key info (first/last chars only for security)
        console.log(`[AnalyzeScan] 🔑 API Key Info: length=${finalApiKey.length}, starts with: ${finalApiKey.substring(0, 4)}..., ends with: ...${finalApiKey.substring(finalApiKey.length - 4)}`);
        console.log(`[AnalyzeScan] 🔑 API Key is empty?: ${finalApiKey.length === 0}`);
        console.log(`[AnalyzeScan] 🔑 API Key contains spaces?: ${finalApiKey.includes(' ')}`);
        console.log(`[AnalyzeScan] 🔑 API Key contains newlines?: ${finalApiKey.includes('\n') || finalApiKey.includes('\r')}`);

        const genAI = new GoogleGenerativeAI(finalApiKey);
        
        // Try different model names for Gemini 3.0 Flash
        // If gemini-3-flash-preview doesn't work, try: gemini-3.0-flash, gemini-3-flash, or fallback to gemini-1.5-flash
        let modelName = "gemini-3-flash-preview";
        let model = genAI.getGenerativeModel({ model: modelName });
        
        // If the model doesn't exist, the API will return an error
        // We'll catch it and provide helpful error message

        console.log(`[AnalyzeScan] 🚀 Sending request to Gemini...`);
        console.log(`[AnalyzeScan] 📦 Using model: ${modelName}`);
        console.log(`[AnalyzeScan] 📝 Prompt length: ${prompt.length} chars`);
        console.log(`[AnalyzeScan] 📝 Prompt preview: ${prompt.substring(0, 200)}...`);
        
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const geminiText = response.text();

        console.log(`[AnalyzeScan] ✅ Gemini response received (${geminiText.length} chars)`);
        console.log(`[AnalyzeScan] Gemini response preview: ${geminiText.substring(0, 200)}...`);

        // 4. PARSE RESPONSE AND CALCULATE METRICS
        // Calculate metrics based on the data
        const bounceBackRate = Math.min(10, Math.max(1, recoverySpeed * 10 + 5)); // Map to 1-10 scale
        const elasticity = Math.min(10, Math.max(1, (recoveryStability * 5) + (bounceBackRate * 0.5)));
        const hydration = Math.min(10, Math.max(1, 5 + (avgSmile * 2))); // Higher smile might indicate better hydration
        const texture = Math.min(10, Math.max(1, 5 + (recoveryStability * 3)));
        const glow = Math.min(10, Math.max(1, 5 + (avgSmile * 2) + (recoveryStability * 1.5)));
        const dynamicBalance = Math.min(10, Math.max(1, recoveryStability * 8));

        // Determine recommended routine based on metrics
        let recommendedRoutineId = "glow_recovery_pro";
        if (bounceBackRate < 6) {
            recommendedRoutineId = "collagen_builder_kit";
        } else if (hydration < 5) {
            recommendedRoutineId = "barrier_restore_kit";
        } else if (dynamicBalance < 5) {
            recommendedRoutineId = "stress_defense_kit";
        }

        // Extract temporal insight from Gemini response (first sentence)
        const temporalInsight = geminiText.split('.')[0] + '.';
        
        // Use Gemini response as visual summary (limit to 140 chars)
        const visualSummary = geminiText.length > 140 
            ? geminiText.substring(0, 137) + '...'
            : geminiText;

        const analysisResult: AnalysisResult = {
            metrics: {
                BounceBackRate: parseFloat(bounceBackRate.toFixed(1)),
                Elasticity: parseFloat(elasticity.toFixed(1)),
                Hydration: parseFloat(hydration.toFixed(1)),
                Texture: parseFloat(texture.toFixed(1)),
                Glow: parseFloat(glow.toFixed(1)),
                DynamicBalance: parseFloat(dynamicBalance.toFixed(1))
            },
            temporal_insight: temporalInsight,
            visual_summary: visualSummary,
            recommended_routine_id: recommendedRoutineId
        };

        console.log(`[AnalyzeScan] Analysis complete:`, {
            bounceBackRate: analysisResult.metrics.BounceBackRate,
            routine: analysisResult.recommended_routine_id
        });

        return analysisResult;

    } catch (error) {
        console.error("❌ CRITICAL AI ERROR:", error);
        console.error("❌ Error details:", JSON.stringify(error, null, 2));
        console.error("❌ Error type:", error instanceof Error ? error.constructor.name : typeof error);
        console.error("❌ Error message:", error instanceof Error ? error.message : String(error));
        console.error("❌ Error stack:", error instanceof Error ? error.stack : "No stack");
        
        // Check if it's an API key error
        const errorMessage = error instanceof Error ? error.message : String(error);
        if (errorMessage.includes("API key not valid") || errorMessage.includes("API_KEY_INVALID")) {
            console.error("❌ API KEY ERROR DETECTED!");
            console.error("❌ Please check:");
            console.error("   1. Is GEMINI_API_KEY set in .env.local?");
            console.error("   2. Is the API key valid and active?");
            console.error("   3. Does the API key have access to Gemini 3.0 Flash?");
            console.error("   4. Try regenerating the API key at https://aistudio.google.com/app/apikey");
            console.error("   5. Make sure to restart the Next.js server after changing .env.local");
        }
        
        // THROW REAL ERROR - NO FALLBACK!
        throw new Error(`AI Processing Failed: ${errorMessage}`);
    }
}
