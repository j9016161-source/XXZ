"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { ScanPayload, AnalysisResult } from "@/lib/types/aeterna-schema";
import { analyzeBioDynamics } from "@/actions/analyzeBioDynamics";
import { CameraFeedHandle } from "@/components/scanner/CameraFeed";
import { scannerService, RegionalData } from "@/services/BioScannerService";

export type ValidScanPhase = 'CALIBRATION' | 'SMILE' | 'RECOVERY' | 'IDLE' | 'PROCESSING' | 'COMPLETE' | 'ERROR';
export type ScannerState = "idle" | "initializing" | "neutral" | "smile" | "hold" | "relax" | "awaiting_email" | "processing" | "complete" | "error";

export function useBioDynamicScan(isEnabled: boolean = true) {
    const [state, setState] = useState<ScannerState>("idle");

    // Internal Phase
    const phaseRef = useRef<ValidScanPhase>('IDLE');
    const lastPhaseChangeTimeRef = useRef<number>(0);
    const startTimeRef = useRef<number>(0);

    const cameraRef = useRef<CameraFeedHandle>(null);

    // Data Storage
    const encodedVideoRef = useRef<string | null>(null);
    const telemetry = useRef<ScanPayload["telemetry"]>({
        recordingDuration: 0,
        expressionType: "smile",
        timestamps: { neutral_start: 0, apex_peak: 0, recovery_end: 0 },
    });
    const regionalDataRef = useRef<ScanPayload["regionalAnalysis"]>({
        images: {
            neutral: "", neutralEyes: "", neutralMouth: "",
            smile: "", smileEyes: "", smileMouth: ""
        },
        scores: { eyeSquintLeft: 0, eyeSquintRight: 0, mouthSmileAvg: 0, nasolabialFold: 0 }
    });

    const [instruction, setInstruction] = useState("Bereit für die Analyse?");
    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

    // -------------------------------------------------------------------------
    // 1. PHASE CONTROL
    // -------------------------------------------------------------------------
    const transitionTo = useCallback((newInternalPhase: ValidScanPhase) => {
        phaseRef.current = newInternalPhase;
        lastPhaseChangeTimeRef.current = Date.now();

        switch (newInternalPhase) {
            case 'IDLE': setState('idle'); setInstruction("Bereit?"); break;
            case 'CALIBRATION': setState('neutral'); setInstruction("Entspannen & Kamera fixieren."); break;
            case 'SMILE': setState('smile'); setInstruction("Jetzt: Weit lächeln!"); break;
            case 'RECOVERY': setState('relax'); setInstruction("Und locker lassen..."); break;
            case 'PROCESSING': setState('processing'); setInstruction("Analysiere..."); break;
            case 'COMPLETE': setState('complete'); setInstruction("Fertig!"); break;
            case 'ERROR': setState('error'); setInstruction("Fehler aufgetreten."); break;
        }
    }, []);

    // -------------------------------------------------------------------------
    // 2. LOGIC LOOP
    // -------------------------------------------------------------------------
    const onScannerResult = useCallback((data: RegionalData) => {
        const now = Date.now();
        const timeInPhase = now - lastPhaseChangeTimeRef.current;
        const currentPhase = phaseRef.current;
        const elapsed = (now - startTimeRef.current) / 1000;
        const MIN_TIME = 2500;

        if (currentPhase === 'CALIBRATION') {
            if (timeInPhase > MIN_TIME && data.avgSmile < 0.15) {
                if (cameraRef.current && data.rawLandmarks) {
                    const video = cameraRef.current.getVideoElement();
                    if (video) {
                        regionalDataRef.current.images.neutral = scannerService.captureSnapshot(video);
                        regionalDataRef.current.images.neutralEyes = scannerService.captureSmartCrop(video, data.rawLandmarks, 'EYES');
                        regionalDataRef.current.images.neutralMouth = scannerService.captureSmartCrop(video, data.rawLandmarks, 'MOUTH');
                    }
                }
                transitionTo('SMILE');
            }
        }
        else if (currentPhase === 'SMILE') {
            if (timeInPhase > MIN_TIME && data.avgSmile > 0.5) {
                if (cameraRef.current && data.rawLandmarks) {
                    const video = cameraRef.current.getVideoElement();
                    if (video) {
                        regionalDataRef.current.images.smile = scannerService.captureSnapshot(video);

                        // Pass Intensity Scores for Intelligent Highlighting
                        // Eyes: Max of left/right squint
                        const squintIntensity = Math.max(data.eyeSquintLeft, data.eyeSquintRight);
                        regionalDataRef.current.images.smileEyes = scannerService.captureSmartCrop(
                            video, data.rawLandmarks, 'EYES', true, squintIntensity
                        );

                        // Mouth: Smile intensity
                        regionalDataRef.current.images.smileMouth = scannerService.captureSmartCrop(
                            video, data.rawLandmarks, 'MOUTH', true, data.avgSmile
                        );

                        regionalDataRef.current.scores = {
                            eyeSquintLeft: data.eyeSquintLeft,
                            eyeSquintRight: data.eyeSquintRight,
                            mouthSmileAvg: data.avgSmile,
                            nasolabialFold: data.nasolabialFold
                        };
                    }
                }
                telemetry.current.timestamps.apex_peak = elapsed;
                transitionTo('RECOVERY');
            }
        }
        else if (currentPhase === 'RECOVERY') {
            if (timeInPhase > MIN_TIME) {
                telemetry.current.timestamps.recovery_end = elapsed;
                stopAndSubmit();
            }
        }
    }, [transitionTo]);

    // -------------------------------------------------------------------------
    // 3. ACTION HANDLERS
    // -------------------------------------------------------------------------
    const startScan = useCallback(async () => {
        setInstruction("Lade Engine...");
        setState("initializing");
        encodedVideoRef.current = null; // Reset video

        try {
            await scannerService.initialize();

            setAnalysisResult(null);
            cameraRef.current?.startRecording();
            startTimeRef.current = Date.now();
            lastPhaseChangeTimeRef.current = Date.now();
            telemetry.current.timestamps.neutral_start = 0;

            // Strictly Reset Data
            regionalDataRef.current = {
                images: {
                    neutral: "", neutralEyes: "", neutralMouth: "",
                    smile: "", smileEyes: "", smileMouth: ""
                },
                scores: { eyeSquintLeft: 0, eyeSquintRight: 0, mouthSmileAvg: 0, nasolabialFold: 0 }
            };

            transitionTo('CALIBRATION');

            if (cameraRef.current) {
                const video = cameraRef.current.getVideoElement();
                if (video) scannerService.start(video, onScannerResult);
            }
        } catch (error) {
            console.error("Start failed:", error);
            transitionTo('ERROR');
        }
    }, [transitionTo, onScannerResult]);

    const stopAndSubmit = useCallback(() => {
        scannerService.stop();
        cameraRef.current?.stopRecording();
    }, []);

    // Phase 1: Capture Blob -> Wait for Email
    const handleDataAvailable = useCallback(async (blob: Blob) => {
        // Halt Analysis
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = async () => {
            const base64data = reader.result as string;
            if (telemetry.current.recordingDuration === 0) {
                telemetry.current.recordingDuration = (Date.now() - startTimeRef.current) / 1000;
            }

            // Store Evidence
            encodedVideoRef.current = base64data;

            // Transition to UI Gate
            setState('awaiting_email');
            setInstruction("Scan abgeschlossen. Bitte bestätigen.");
        };
    }, []);

    // Phase 2: User Enters Email -> Submit to Backend
    const submitScan = useCallback(async (email: string) => {
        if (!encodedVideoRef.current) {
            console.error("No video data found!");
            transitionTo('ERROR');
            return;
        }

        transitionTo("PROCESSING");

        try {
            const payload: ScanPayload = {
                encodedVideo: encodedVideoRef.current,
                telemetry: telemetry.current,
                questionnaire: { ageRange: "30-40", skinTypeInput: "Standard", menopauseStage: "peri" },
                regionalAnalysis: regionalDataRef.current,
                userEmail: email // NEW: Passed from form
            };

            const result = await analyzeBioDynamics(payload);
            setAnalysisResult(result);
            transitionTo("COMPLETE");
        } catch (error) {
            console.error("Submission failed:", error);
            transitionTo("ERROR");
        }
    }, [transitionTo]);

    // Cleanup
    useEffect(() => {
        return () => {
            scannerService.stop();
        };
    }, []);

    const debugComplete = useCallback(() => {
        transitionTo('COMPLETE');
    }, [transitionTo]);

    return {
        state,
        instruction,
        analysisResult,
        cameraRef,
        startScan,
        handleDataAvailable,
        debugComplete,
        submitScan // Exported for UI
    };
}
