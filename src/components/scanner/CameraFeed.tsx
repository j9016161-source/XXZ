"use client";

/**
 * @Agent-Identity
 * Name: CameraFeed
 * Type: Feature-Container
 *
 * @Agent-Mission
 * Context: Wrapper für das HTML Video Element und MediaRecorder.
 * User-Action: Sieht sich selbst (Mirror) und wird aufgenommen.
 *
 * @Agent-Contracts (Strict Coupling)
 * Input: Callback onStreamReady, Callback onVideoChunk.
 * Output: Video Stream UI, Raw Data Blobs.
 * Dependencies: React, Native Browser APIs
 *
 * @Agent-Compliance (Red Lines)
 * Restrictions: Video muss "mirrored" sein (transform: scaleX(-1)). Muted.
 */

import React, { useRef, useEffect, forwardRef, useImperativeHandle } from "react";

interface CameraFeedProps {
    onStreamReady: (stream: MediaStream) => void;
    onDataAvailable?: (blob: Blob) => void;
}

export interface CameraFeedHandle {
    startRecording: () => void;
    stopRecording: () => void;
    getVideoElement: () => HTMLVideoElement | null;
}

export const CameraFeed = forwardRef<CameraFeedHandle, CameraFeedProps>(({ onStreamReady, onDataAvailable }, ref) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);

    useImperativeHandle(ref, () => ({
        startRecording: () => {
            if (!mediaRecorderRef.current) {
                console.warn("CameraFeed: No media recorder available for start");
                return;
            }
            if (mediaRecorderRef.current.state === 'recording') {
                console.warn("CameraFeed: Already recording");
                return;
            }
            chunksRef.current = [];
            // Start with timeslice to get regular data chunks
            mediaRecorderRef.current.start(1000); // Request data every second
            console.log("CameraFeed: Recording started with 1s timeslice.");
        },
        stopRecording: () => {
            console.log(`CameraFeed: ⚡ stopRecording called, recorder state: ${mediaRecorderRef.current?.state || 'null'}`);
            if (!mediaRecorderRef.current) {
                console.error("CameraFeed: ❌ No media recorder available!");
                return;
            }

            const currentState = mediaRecorderRef.current.state;
            console.log(`CameraFeed: Current recorder state: ${currentState}`);

            if (currentState === 'inactive') {
                console.warn(`CameraFeed: ⚠️ Recorder already stopped (inactive)`);
                // Even if already stopped, try to trigger onstop manually if we have chunks
                if (chunksRef.current.length > 0) {
                    console.log(`CameraFeed: Manually triggering onstop with ${chunksRef.current.length} chunks`);
                    const blob = new Blob(chunksRef.current, { type: 'video/webm' });
                    if (onDataAvailable) {
                        console.log(`CameraFeed: Manually calling onDataAvailable with ${blob.size} bytes`);
                        onDataAvailable(blob);
                    }
                }
                return;
            }

            if (currentState !== 'recording' && currentState !== 'paused') {
                console.warn(`CameraFeed: ⚠️ Recorder in unexpected state: ${currentState}`);
                return;
            }

            // Request final data before stopping
            try {
                mediaRecorderRef.current.requestData();
                console.log("CameraFeed: Requested final data chunk");
            } catch (err) {
                console.warn("CameraFeed: Could not request data:", err);
            }

            // Stop the recorder
            try {
                mediaRecorderRef.current.stop();
                console.log(`CameraFeed: ✅ Recording stop() called successfully (state was: ${currentState})`);
            } catch (err) {
                console.error("CameraFeed: ❌ Error calling stop():", err);
            }
        },
        getVideoElement: () => videoRef.current
    }));

    useEffect(() => {
        let stream: MediaStream | null = null;

        const startCamera = async () => {
            try {
                stream = await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode: "user",
                        // Request 4K / Max Resolution
                        width: { ideal: 4096 },
                        height: { ideal: 2160 },
                        frameRate: { ideal: 30 },
                    },
                    audio: false,
                });

                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    videoRef.current.onloadedmetadata = () => {
                        videoRef.current?.play();
                        onStreamReady(stream!);
                    };
                }

                // Setup Recorder with native quality
                const recorder = new MediaRecorder(stream, {
                    mimeType: 'video/webm; codecs=vp8',
                    videoBitsPerSecond: 2500000 // 2.5 Mbps for better quality at native resolution
                });

                // Request data every second to ensure we capture all frames
                recorder.ondataavailable = (event) => {
                    console.log(`CameraFeed: ondataavailable called, size: ${event.data?.size || 0} bytes`);
                    if (event.data && event.data.size > 0) {
                        chunksRef.current.push(event.data);
                        console.log(`CameraFeed: Chunk added, total chunks: ${chunksRef.current.length}`);
                    }
                };

                recorder.onstop = () => {
                    console.log(`CameraFeed: onstop called, total chunks: ${chunksRef.current.length}`);
                    const blob = new Blob(chunksRef.current, { type: 'video/webm' });
                    console.log(`CameraFeed: Blob created, size: ${blob.size} bytes`);
                    if (onDataAvailable) {
                        console.log(`CameraFeed: Calling onDataAvailable callback`);
                        // Use setTimeout to ensure it's called asynchronously
                        setTimeout(() => {
                            onDataAvailable(blob);
                        }, 0);
                    } else {
                        console.warn(`CameraFeed: No onDataAvailable callback provided`);
                    }
                    chunksRef.current = [];
                };

                recorder.onerror = (event) => {
                    console.error("CameraFeed: MediaRecorder error:", event);
                };

                mediaRecorderRef.current = recorder;

            } catch (err) {
                console.error("Error accessing webcam:", err);
            }
        };

        startCamera();

        return () => {
            if (stream) {
                stream.getTracks().forEach((track) => track.stop());
            }
        };
    }, [onStreamReady, onDataAvailable]);

    return (
        <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover transform -scale-x-100" // Mirror effect
            playsInline
            muted
        />
    );
});

CameraFeed.displayName = "CameraFeed";
