import { FaceLandmarker, FilesetResolver, NormalizedLandmark } from "@mediapipe/tasks-vision";

export interface RegionalData {
    avgSmile: number;
    eyeSquintLeft: number;
    eyeSquintRight: number;
    nasolabialFold: number;
    rawLandmarks?: NormalizedLandmark[];
}

export type ScanResultCallback = (data: RegionalData) => void;
export type CropType = "EYES" | "MOUTH";

class BioScannerService {
    private director: FaceLandmarker | null = null;
    private animationFrameId: number = 0;
    private isRunning: boolean = false;
    private lastVideoTime: number = -1;
    private lastDetectTime: number = 0;
    private readonly DETECTION_INTERVAL = 50; // ~20 FPS (Smooth enough, silent enough)

    async initialize() {
        if (this.director) return;

        try {
            const vision = await FilesetResolver.forVisionTasks(
                "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm"
            );

            this.director = await FaceLandmarker.createFromOptions(vision, {
                baseOptions: {
                    modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
                    delegate: 'CPU',
                },
                outputFaceBlendshapes: true,
                outputFaceLandmarks: true,
                runningMode: 'VIDEO',
                numFaces: 1,
            } as any);
            console.log("ScannerService: Director Initialized (VIDEO/CPU/0.10.18)");
        } catch (error) {
            console.error("ScannerService: Init Failed", error);
            throw error;
        }
    }

    start(videoElement: HTMLVideoElement, onResult: ScanResultCallback) {
        if (this.isRunning) return;
        if (!this.director) {
            console.error("ScannerService: Director not initialized");
            return;
        }

        this.isRunning = true;
        this.lastVideoTime = -1;
        this.lastDetectTime = 0;

        const loop = () => {
            if (!this.isRunning) return;

            if (videoElement.paused || videoElement.ended || !this.director) {
                this.animationFrameId = requestAnimationFrame(loop);
                return;
            }

            // Sync with video clock
            if (videoElement.currentTime === this.lastVideoTime) {
                this.animationFrameId = requestAnimationFrame(loop);
                return;
            }

            // Optional Throttling for CPU safety
            const now = Date.now();
            if (now - this.lastDetectTime < this.DETECTION_INTERVAL) {
                this.animationFrameId = requestAnimationFrame(loop);
                return;
            }

            this.lastVideoTime = videoElement.currentTime;
            this.lastDetectTime = now;

            const originalError = console.error;
            const originalInfo = console.info;
            const originalLog = console.log;
            const originalWarn = console.warn;
            const originalDebug = console.debug;

            try {
                // 1. SILENCE CONSOLE (Ultra-Aggressive Mute for WASM Bridge)
                console.error = () => { };
                console.info = () => { };
                console.log = () => { };
                console.warn = () => { };
                console.debug = () => { };

                // 2. Perform Detection (Stateful Video Mode)
                const timestamp = performance.now();
                const result = this.director.detectForVideo(videoElement, timestamp);

                // 3. Process Result
                if (result.faceBlendshapes && result.faceBlendshapes.length > 0) {
                    const shapes = result.faceBlendshapes[0].categories;

                    const smileLeft = shapes.find(s => s.categoryName === 'mouthSmileLeft')?.score || 0;
                    const smileRight = shapes.find(s => s.categoryName === 'mouthSmileRight')?.score || 0;
                    const avgSmile = (smileLeft + smileRight) / 2;

                    const squintLeft = shapes.find(s => s.categoryName === 'eyeSquintLeft')?.score || 0;
                    const squintRight = shapes.find(s => s.categoryName === 'eyeSquintRight')?.score || 0;
                    const cheekSquintLeft = shapes.find(s => s.categoryName === 'cheekSquintLeft')?.score || 0;
                    const cheekSquintRight = shapes.find(s => s.categoryName === 'cheekSquintRight')?.score || 0;
                    const noseSneerLeft = shapes.find(s => s.categoryName === 'noseSneerLeft')?.score || 0;
                    const noseSneerRight = shapes.find(s => s.categoryName === 'noseSneerRight')?.score || 0;
                    const nasolabial = (cheekSquintLeft + cheekSquintRight + noseSneerLeft + noseSneerRight) / 4;

                    const landmarks = result.faceLandmarks ? result.faceLandmarks[0] : undefined;

                    onResult({
                        avgSmile,
                        eyeSquintLeft: squintLeft,
                        eyeSquintRight: squintRight,
                        nasolabialFold: nasolabial,
                        rawLandmarks: landmarks
                    });
                } else {
                    onResult({
                        avgSmile: 0,
                        eyeSquintLeft: 0,
                        eyeSquintRight: 0,
                        nasolabialFold: 0
                    });
                }
            } catch (err) {
                // Restore console before logging actual crash if needed
                originalWarn("ScannerService: Frame dropped", err);
            } finally {
                // 4. RESTORE CONSOLE
                console.error = originalError;
                console.info = originalInfo;
                console.log = originalLog;
                console.warn = originalWarn;
                console.debug = originalDebug;
            }

            this.animationFrameId = requestAnimationFrame(loop);
        };

        loop();
    }

    captureSnapshot(videoElement: HTMLVideoElement): string {
        const canvas = document.createElement("canvas");
        canvas.width = videoElement.videoWidth;
        canvas.height = videoElement.videoHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) return "";
        ctx.scale(-1, 1);
        ctx.drawImage(videoElement, -canvas.width, 0, canvas.width, canvas.height);
        return canvas.toDataURL("image/jpeg", 0.8);
    }

    /**
     * Applies a "Derma Filter" (Sharpening Convolution) to enhance skin texture details.
     */
    private applyDermaFilter(ctx: CanvasRenderingContext2D, width: number, height: number) {
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;
        const w = width;
        const h = height;
        // Sharpen Kernel:
        //  0 -1  0
        // -1  5 -1
        //  0 -1  0
        const kernel = [0, -1, 0, -1, 5, -1, 0, -1, 0];
        // const katet = Math.sqrt(kernel.reduce((a, b) => a + b * b, 0)); // Normalize factor if needed, here sum is 1.

        // Create a copy to read from while writing to original
        const buff = new Uint8ClampedArray(data);

        for (let y = 1; y < h - 1; y++) {
            for (let x = 1; x < w - 1; x++) {
                const idx = (y * w + x) * 4;
                for (let c = 0; c < 3; c++) { // RGB
                    let acc = 0;
                    acc += buff[((y - 1) * w + (x)) * 4 + c] * kernel[1]; // Top
                    acc += buff[((y) * w + (x - 1)) * 4 + c] * kernel[3]; // Left
                    acc += buff[((y) * w + (x)) * 4 + c] * kernel[4];     // Center
                    acc += buff[((y) * w + (x + 1)) * 4 + c] * kernel[5]; // Right
                    acc += buff[((y + 1) * w + (x)) * 4 + c] * kernel[7]; // Bottom
                    data[idx + c] = acc;
                }
                // Alpha remains unchanged
            }
        }
        ctx.putImageData(imageData, 0, 0);
    }

    captureSmartCrop(videoElement: HTMLVideoElement, landmarks: NormalizedLandmark[], type: CropType, highlight: boolean = false, intensity: number = 0.0): string {
        if (!landmarks || landmarks.length === 0) return "";
        const width = videoElement.videoWidth;
        const height = videoElement.videoHeight;

        let indices: number[] = [];
        if (type === 'EYES') {
            // FOCUS: Subject Right Eye (Screen Left in Raw, Screen Right in Mirror)
            // 33 (Inner), 133 (Outer), 246 (Outer-Trace), 226 (Temple), 
            // 159 (Upper Lid), 145 (Lower Lid)
            indices = [33, 133, 246, 226, 159, 145, 130, 243];
        } else if (type === 'MOUTH') {
            indices = [0, 17, 61, 291, 57, 287, 164, 18];
        }

        let minX = 1, minY = 1, maxX = 0, maxY = 0;
        indices.forEach(idx => {
            const lm = landmarks[idx];
            if (lm.x < minX) minX = lm.x;
            if (lm.y < minY) minY = lm.y;
            if (lm.x > maxX) maxX = lm.x;
            if (lm.y > maxY) maxY = lm.y;
        });

        // 1. Calculate Standard Padding
        let padX = (maxX - minX) * 0.5;
        let padY = (maxY - minY) * 0.5;

        let targetMinX = minX - padX;
        let targetMaxX = maxX + padX;
        let targetMinY = minY - padY;
        let targetMaxY = maxY + padY;

        // 2. FORCE SQUARE ASPECT RATIO (1:1)
        const currentW = (targetMaxX - targetMinX) * width;
        const currentH = (targetMaxY - targetMinY) * height;
        const size = Math.max(currentW, currentH);
        const normSizeW = size / width;
        const normSizeH = size / height;
        const centerX = (targetMinX + targetMaxX) / 2;
        const centerY = (targetMinY + targetMaxY) / 2;

        targetMinX = Math.max(0, centerX - normSizeW / 2);
        targetMinY = Math.max(0, centerY - normSizeH / 2);
        targetMaxX = Math.min(1, centerX + normSizeW / 2);
        targetMaxY = Math.min(1, centerY + normSizeH / 2);

        // Source dimensions
        const sWidth = (targetMaxX - targetMinX) * width;
        const sHeight = (targetMaxY - targetMinY) * height;

        // TARGET RESOLUTION: Enforce minimum 600px width
        const MIN_OUTPUT_WIDTH = 600;
        const scaleFactor = Math.max(1, MIN_OUTPUT_WIDTH / sWidth);
        const outputWidth = sWidth * scaleFactor;
        const outputHeight = sHeight * scaleFactor;

        const canvas = document.createElement("canvas");
        canvas.width = outputWidth;
        canvas.height = outputHeight;
        const ctx = canvas.getContext("2d", { alpha: false, willReadFrequently: true });
        if (!ctx) return "";

        // High Quality Upscaling
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        const tempC = document.createElement('canvas');
        tempC.width = width;
        tempC.height = height;
        const tCtx = tempC.getContext('2d', { alpha: false });
        if (!tCtx) return "";
        tCtx.scale(-1, 1);
        tCtx.drawImage(videoElement, -width, 0, width, height);

        // Crop coordinates
        const cropX = (1 - targetMaxX) * width;
        const cropY = targetMinY * height;

        // Draw Scaled Image
        ctx.drawImage(tempC, cropX, cropY, sWidth, sHeight, 0, 0, outputWidth, outputHeight);

        // INTELLIGENT HIGHLIGHTING
        if (highlight) {
            // A. Apply Derma Filter (Contrast Sharpening)
            this.applyDermaFilter(ctx, outputWidth, outputHeight);

            // C. INTELLIGENT RECOGNITION (Hybrid: Vector + Edge Detection)
            // 1. Draw Vector Guides (Guaranteed Visibility)
            ctx.strokeStyle = '#A78BFA';
            ctx.lineWidth = 2 * scaleFactor;
            ctx.lineCap = 'round';
            ctx.shadowColor = '#8B5CF6';
            ctx.shadowBlur = 4 * scaleFactor;
            ctx.globalAlpha = 0.6; // Semi-transparent guides

            const drawGuide = (idx1: number, idx2: number) => {
                const p1 = landmarks[idx1];
                const p2 = landmarks[idx2];
                if (!p1 || !p2) return;
                const x1 = ((1 - p1.x) * width - cropX) * scaleFactor;
                const y1 = (p1.y * height - cropY) * scaleFactor;
                const x2 = ((1 - p2.x) * width - cropX) * scaleFactor;
                const y2 = (p2.y * height - cropY) * scaleFactor;

                ctx.beginPath();
                ctx.moveTo(x1, y1);
                // Simple curve approximation for organic look
                const midX = (x1 + x2) / 2;
                const midY = (y1 + y2) / 2 + (5 * scaleFactor); // Slight droop
                ctx.quadraticCurveTo(midX, midY, x2, y2);
                ctx.stroke();
            };

            if (type === 'EYES') {
                // Crow's Feet Guides
                drawGuide(133, 246);
                drawGuide(133, 113);
                drawGuide(133, 130);
                drawGuide(246, 161);
                drawGuide(246, 163);
            } else if (type === 'MOUTH') {
                // Nasolabial Guides
                drawGuide(205, 50);
                drawGuide(50, 57);
                drawGuide(425, 280);
                drawGuide(280, 287);
            }

            // 2. Scan Pixels for Texture (The "Real" Wrinkles)
            // Apply ON TOP of guides
            ctx.shadowBlur = 0; // Reset shadow
            ctx.globalAlpha = 1.0;

            const pixels = ctx.getImageData(0, 0, outputWidth, outputHeight);
            const data = pixels.data;
            const output = ctx.createImageData(outputWidth, outputHeight);
            const outData = output.data;

            const w = outputWidth;
            const threshold = 10; // Lowered threshold for higher sensitivity

            // Define ROI (Region Of Interest)
            const roiStartX = Math.floor(w * 0.4); // Start checking earlier 
            const roiEndX = w;
            const roiStartY = Math.floor(outputHeight * 0.15);
            const roiEndY = Math.floor(outputHeight * 0.85);

            for (let y = roiStartY; y < roiEndY; y++) {
                for (let x = roiStartX; x < roiEndX; x++) {
                    const idx = (y * w + x) * 4;

                    const r = data[idx];
                    const g = data[idx + 1];
                    const b = data[idx + 2];
                    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;

                    // Horizontal + Vertical Gradient Check
                    if (x < w - 2 && y < outputHeight - 2) {
                        const idxX = (y * w + (x + 2)) * 4;
                        const idxY = ((y + 2) * w + x) * 4;

                        // Check X neighbor
                        const lumX = 0.2126 * data[idxX] + 0.7152 * data[idxX + 1] + 0.0722 * data[idxX + 2];
                        // Check Y neighbor
                        const lumY = 0.2126 * data[idxY] + 0.7152 * data[idxY + 1] + 0.0722 * data[idxY + 2];

                        const diffX = Math.abs(lum - lumX);
                        const diffY = Math.abs(lum - lumY);

                        // If high contrast and this pixel is darker (valley)
                        if ((diffX > threshold || diffY > threshold) && (lum < lumX || lum < lumY)) {
                            // Color VIOLET (#7C3AED)
                            outData[idx] = 124;
                            outData[idx + 1] = 58;
                            outData[idx + 2] = 237;
                            outData[idx + 3] = 200; // Strong visibility
                        }
                    }
                }
            }

            // Draw Detected Pixels
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = outputWidth;
            tempCanvas.height = outputHeight;
            const tempCtx = tempCanvas.getContext('2d');
            if (tempCtx) {
                tempCtx.putImageData(output, 0, 0);
                ctx.drawImage(tempCanvas, 0, 0);
            }

            // D. EXPLANATORY ANNOTATIONS (Arrows + Text)
            // Draws an arrow pointing to the stress zone to "explain" the result
            this.drawAnnotation(ctx, type, outputWidth, outputHeight);
        }

        return canvas.toDataURL("image/jpeg", 0.95);
    }

    private drawAnnotation(ctx: CanvasRenderingContext2D, type: CropType, w: number, h: number) {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.8)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 1;
        ctx.shadowOffsetY = 1;

        ctx.strokeStyle = '#FFFFFF';
        ctx.fillStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.font = 'bold 24px Inter, sans-serif';

        // Arrow Logic
        // Start Point -> End Point (Target)
        let startX, startY, endX, endY, label, labelX, labelY;

        if (type === 'EYES') {
            // Point to Crow's Feet (Bottom Right of image approx)
            startX = w * 0.2;
            startY = h * 0.8;
            endX = w * 0.6;
            endY = h * 0.6;
            label = "MICRO-TREMOR";
            labelX = 10;
            labelY = h - 15;
        } else {
            // Point to Nasolabial (Side to Center)
            startX = w * 0.1;
            startY = h * 0.5;
            endX = w * 0.4;
            endY = h * 0.6;
            label = "ELASTICITY";
            labelX = 10;
            labelY = h - 15;
        }

        // Draw Arrow Line
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        // Draw Arrow Head
        const angle = Math.atan2(endY - startY, endX - startX);
        const headLen = 15;
        ctx.beginPath();
        ctx.moveTo(endX, endY);
        ctx.lineTo(endX - headLen * Math.cos(angle - Math.PI / 6), endY - headLen * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(endX - headLen * Math.cos(angle + Math.PI / 6), endY - headLen * Math.sin(angle + Math.PI / 6));
        ctx.closePath();
        ctx.fill();

        // Draw Label text
        // ctx.fillText(label, labelX, labelY); // Removed text on image to keep it clean, relying on arrow

        ctx.restore();
    }

    stop() {
        this.isRunning = false;
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = 0;
        }
    }
}

export const scannerService = new BioScannerService();
