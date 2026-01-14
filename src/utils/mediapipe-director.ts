/**
 * @Agent-Identity
 * Name: MediaPipeDirector
 * Type: Business-Logic
 *
 * @Agent-Mission
 * Context: Verwaltet die MediaPipe FaceLandmarker Instanz und die "Director" Logik.
 * User-Action: Analysiert den Video-Stream in Echtzeit auf Mimik (Start/Stop Trigger).
 *
 * @Agent-Contracts (Strict Coupling)
 * Input: Video Frame (HTMLVideoElement).
 * Output: Blendshapes & Facial Transformation Matrix.
 * Dependencies: @mediapipe/tasks-vision
 *
 * @Agent-Compliance (Red Lines)
 * Restrictions: Alles läuft Client-Side (Browser). Keine Rohdaten-Uploads ohne User-Consent.
 */

import { FilesetResolver, FaceLandmarker, DrawingUtils, Classifications } from "@mediapipe/tasks-vision";

// Konfiguration
const VISION_BASE_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm";

export class MediaPipeDirector {
    private faceLandmarker: FaceLandmarker | null = null;
    private isLoaded = false;

    constructor() { }

    async initialize() {
        if (this.isLoaded) return;

        try {
            const filesetResolver = await FilesetResolver.forVisionTasks(VISION_BASE_URL);
            this.faceLandmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
                baseOptions: {
                    modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
                    delegate: "GPU",
                },
                outputFaceBlendshapes: true,
                runningMode: "VIDEO",
                numFaces: 1,
            });
            this.isLoaded = true;
            console.log("MediaPipeDirector: Model loaded successfully.");
        } catch (error) {
            console.error("MediaPipeDirector: Failed to load model.", error);
            throw error;
        }
    }

    detect(video: HTMLVideoElement, timestamp: number) {
        if (!this.faceLandmarker || !this.isLoaded) return null;
        return this.faceLandmarker.detectForVideo(video, timestamp);
    }

    // Hilfsfunktion: Ist ein Lächeln erkannt?
    isSmiling(blendshapes: Classifications[], threshold = 0.5): boolean {
        if (!blendshapes || blendshapes.length === 0) return false;

        const smileLeft = blendshapes[0].categories.find((c) => c.categoryName === 'mouthSmileLeft')?.score || 0;
        const smileRight = blendshapes[0].categories.find((c) => c.categoryName === 'mouthSmileRight')?.score || 0;

        return (smileLeft + smileRight) / 2 > threshold;
    }

    // Hilfsfunktion: Ist das Gesicht neutral/entspannt?
    isNeutral(blendshapes: Classifications[], threshold = 0.1): boolean {
        if (!blendshapes || blendshapes.length === 0) return true;

        // Check auf Aktivität in relevanten Muskeln
        const smileLeft = blendshapes[0].categories.find((c) => c.categoryName === 'mouthSmileLeft')?.score || 0;
        const smileRight = blendshapes[0].categories.find((c) => c.categoryName === 'mouthSmileRight')?.score || 0;
        const browOuterUpLeft = blendshapes[0].categories.find((c) => c.categoryName === 'browOuterUpLeft')?.score || 0;

        // Summe der Aktivität muss niedrig sein
        const activity = smileLeft + smileRight + browOuterUpLeft;
        return activity < threshold;
    }
}

// Singleton Instance for shared usage if needed, or instantiate in Component.
export const director = new MediaPipeDirector();
