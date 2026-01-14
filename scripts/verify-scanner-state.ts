import { ScanPayload } from "../src/lib/types/aeterna-schema";

/**
 * Verification Script: Scanner State Engine
 * Purpose: Simulate the "Director Pattern" state machine to valid timeline logic.
 */

type SimulationState = "neutral" | "smile" | "hold" | "relax" | "complete";

class MockScannerEngine {
    state: SimulationState = "neutral";
    timestamps = { neutral_start: 0, apex_peak: 0, recovery_end: 0 };
    startTime = Date.now();
    videoBuffer = "data:video/webm;base64,MOCK_DATA";

    // Simulate Time Passing
    private getElapsed() {
        return (Date.now() - this.startTime) / 1000;
    }

    start() {
        console.log("🎬 Action! State: NEUTRAL");
        this.timestamps.neutral_start = 0;
        this.state = "neutral";
    }

    triggerSmile() {
        if (this.state !== "neutral") throw new Error("Invalid transition to Smile");
        console.log(`😀 Smile Detected at ${this.getElapsed().toFixed(2)}s`);
        this.timestamps.apex_peak = this.getElapsed();
        this.state = "smile";
    }

    triggerHold() {
        if (this.state !== "smile") throw new Error("Invalid transition to Hold");
        this.state = "hold";
        console.log("✋ Holding...");
    }

    triggerRelax() {
        if (this.state !== "hold") throw new Error("Invalid transition to Relax");
        console.log("😌 Relaxing...");
        this.state = "relax";
    }

    stop() {
        if (this.state !== "relax") throw new Error("Early stop!");
        this.timestamps.recovery_end = this.getElapsed();
        this.state = "complete";
        console.log(`🏁 Cut! Recovery at ${this.timestamps.recovery_end.toFixed(2)}s`);
        return this.constructPayload();
    }

    constructPayload(): ScanPayload {
        return {
            encodedVideo: this.videoBuffer,
            telemetry: {
                recordingDuration: this.timestamps.recovery_end,
                expressionType: 'smile',
                timestamps: this.timestamps
            },
            questionnaire: {
                ageRange: "30-40",
                skinTypeInput: "Mischhaut",
                menopauseStage: "peri"
            }
        };
    }
}

async function runSimulation() {
    console.log("🧪 Starting Scanner State Simulation...");
    const engine = new MockScannerEngine();

    // 1. Start
    engine.start();

    // 2. Wait 2s (Neutral Phase)
    await new Promise(r => setTimeout(r, 2000));

    // 3. Trigger Smile (Apex)
    engine.triggerSmile();

    // 4. Hold 1s
    await new Promise(r => setTimeout(r, 1000));
    engine.triggerHold();

    // 5. Relax Phase
    engine.triggerRelax();
    await new Promise(r => setTimeout(r, 2000));

    // 6. Stop/Recover
    const payload = engine.stop();

    console.log("\n📦 Generated Payload:", JSON.stringify(payload.telemetry, null, 2));

    // Validation
    if (payload.telemetry.timestamps.apex_peak <= payload.telemetry.timestamps.neutral_start) {
        throw new Error("❌ Temporal Violation: Apex before Start");
    }
    if (payload.telemetry.timestamps.recovery_end <= payload.telemetry.timestamps.apex_peak) {
        throw new Error("❌ Temporal Violation: Recovery before Apex");
    }

    console.log("\nSTATUS: GREEN. Logic Verified.");
}

runSimulation();
