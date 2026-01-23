"use client";

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { MotionValue, AnimatePresence, motion, useMotionValueEvent } from 'framer-motion';

interface ScrollytellingCanvasProps {
    folderPath: string;
    totalFrames?: number;
    fileNamePrefix?: string;
    extension?: string;
    scrollProgress: MotionValue<number>;
    scrollPercent?: number; // Debug prop
}

/**
 * SCROLL-DRIVEN FRAME ANIMATION CANVAS
 */
export default function ScrollytellingCanvas({
    folderPath,
    totalFrames = 200,
    fileNamePrefix = "ezgif-frame-",
    extension = "jpg",
    scrollProgress,
    scrollPercent = 0
}: ScrollytellingCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const imagesRef = useRef<HTMLImageElement[]>([]);
    const [loadProgress, setLoadProgress] = useState(0);
    const [isLoaded, setIsLoaded] = useState(false);
    const [currentFrame, setCurrentFrame] = useState(0);
    const [errorCount, setErrorCount] = useState(0);
    const lastDrawnFrameRef = useRef<number>(-1);
    const lastSuccessfulImageRef = useRef<HTMLImageElement | null>(null); // Store last valid image
    const isLoadedRef = useRef(false);

    // DIAGNOSTIC STATE
    const [isPlaying, setIsPlaying] = useState(false);
    const playFrameRef = useRef(0);

    // Preload all images once on mount
    useEffect(() => {
        let isMounted = true;
        let loadedCount = 0;
        let errors = 0;

        const loadAllImages = async () => {
            console.log(`[ScrollCanvas] STARTING LOAD: ${totalFrames} frames from ${folderPath}`);

            const loadPromises = Array.from({ length: totalFrames }, (_, i) => {
                const frameNumber = i + 1;
                const paddedIndex = frameNumber.toString().padStart(3, '0');
                const cleanFolderPath = folderPath.endsWith('/') ? folderPath.slice(0, -1) : folderPath;
                // Standard loader without cache busting
                const src = `${cleanFolderPath}/${fileNamePrefix}${paddedIndex}.${extension}`;

                return new Promise<HTMLImageElement>((resolve) => {
                    const img = new Image();
                    img.onload = () => {
                        loadedCount++;
                        if (isMounted) {
                            setLoadProgress(Math.floor((loadedCount / totalFrames) * 100));
                        }
                        resolve(img);
                    };
                    img.onerror = () => {
                        console.error(`[ScrollCanvas] FAILED TO LOAD: ${src}`);
                        loadedCount++;
                        errors++;
                        if (isMounted) {
                            setLoadProgress(Math.floor((loadedCount / totalFrames) * 100));
                            setErrorCount(errors);
                        }
                        resolve(img);
                    };
                    img.src = src;
                });
            });

            const images = await Promise.all(loadPromises);

            if (isMounted) {
                imagesRef.current = images;
                setIsLoaded(true);
                isLoadedRef.current = true;
                console.log(`[ScrollCanvas] LOAD COMPLETE: ${images.length} frames (Errors: ${errors})`);
                // Force first frame
                requestAnimationFrame(() => drawFrameToCanvas(0));
            }
        };

        loadAllImages();

        return () => {
            isMounted = false;
        };
    }, [folderPath, totalFrames, fileNamePrefix, extension]);

    // DIAGNOSTIC AUTO-PLAY LOOP
    useEffect(() => {
        if (!isPlaying) return;

        let frameId: number;
        const animate = () => {
            // Increment frame (looping)
            playFrameRef.current = (playFrameRef.current + 1) % totalFrames;
            drawFrameToCanvas(playFrameRef.current);
            setCurrentFrame(playFrameRef.current);
            frameId = requestAnimationFrame(animate);
        };

        frameId = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(frameId);
    }, [isPlaying, totalFrames]);

    // Handle Resize SEPARATELY from the render loop
    useEffect(() => {
        const handleResize = () => {
            const canvas = canvasRef.current;
            const container = containerRef.current;
            if (canvas && container) {
                const dpr = window.devicePixelRatio || 1;

                canvas.style.width = `${window.innerWidth}px`;
                canvas.style.height = `${window.innerHeight}px`;

                canvas.width = window.innerWidth * dpr;
                canvas.height = window.innerHeight * dpr;

                const ctx = canvas.getContext('2d', { alpha: false });
                if (ctx) ctx.scale(dpr, dpr);

                lastDrawnFrameRef.current = -1;
                // Redraw current frame
                const frameToDraw = isPlaying ? playFrameRef.current : currentFrame;
                requestAnimationFrame(() => drawFrameToCanvas(frameToDraw));
            }
        };

        window.addEventListener('resize', handleResize);
        handleResize();

        return () => window.removeEventListener('resize', handleResize);
    }, [isPlaying, currentFrame]);

    // Draw a specific frame to the canvas
    const drawFrameToCanvas = (frameIdx: number) => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d', { alpha: false });
        const images = imagesRef.current;

        if (!canvas || !ctx) return;

        if (images.length === 0) {
            return;
        }

        const safeFrame = Math.max(0, Math.min(Math.round(frameIdx), images.length - 1));

        // Skip if same frame (optimization)
        if (safeFrame === lastDrawnFrameRef.current) return;

        const image = images[safeFrame];
        let imageToDraw = image;

        // FAIL-SAFE: If current image is not ready/broken, use the last good one.
        if (!image || !image.complete || image.naturalWidth === 0) {
            if (lastSuccessfulImageRef.current) {
                imageToDraw = lastSuccessfulImageRef.current;
            } else {
                return;
            }
        } else {
            lastSuccessfulImageRef.current = image;
        }

        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        const imgRatio = imageToDraw.naturalWidth / imageToDraw.naturalHeight;
        const canvasRatio = canvasWidth / canvasHeight;

        let drawWidth: number, drawHeight: number, offsetX: number, offsetY: number;

        // Fill entire screen (Cover)
        if (imgRatio > canvasRatio) {
            drawHeight = canvasHeight;
            drawWidth = canvasHeight * imgRatio;
            offsetX = (canvasWidth - drawWidth) / 2;
            offsetY = 0;
        } else {
            drawWidth = canvasWidth;
            drawHeight = canvasWidth / imgRatio;
            offsetX = 0;
            offsetY = (canvasHeight - drawHeight) / 2;
        }

        try {
            ctx.drawImage(imageToDraw, offsetX, offsetY, drawWidth, drawHeight);
            lastDrawnFrameRef.current = safeFrame;

            // DIAGNOSTIC HEARTBEAT
            const beat = Math.sin(Date.now() / 200) * 5;
            ctx.fillStyle = 'red';
            ctx.fillRect(window.innerWidth - 20, window.innerHeight - 20 + beat, 10, 10);

        } catch (e) {
            console.error(`[ScrollCanvas] Error drawing frame ${safeFrame}`, e);
        }
    };

    // Listen to scrollProgress changes (Disabled during auto-play)
    useMotionValueEvent(scrollProgress, "change", (progress) => {
        if (!isLoadedRef.current || isPlaying) return;

        const frameIdx = Math.round(progress * (totalFrames - 1));
        setCurrentFrame(frameIdx);

        requestAnimationFrame(() => {
            drawFrameToCanvas(frameIdx);
        });
    });

    // Extra effect to redraw if we resize
    useEffect(() => {
        const handleResizeRedraw = () => {
            if (isLoadedRef.current) {
                const frameToDraw = isPlaying ? playFrameRef.current : currentFrame;
                requestAnimationFrame(() => drawFrameToCanvas(frameToDraw));
            }
        };
        window.addEventListener('resize', handleResizeRedraw);
        return () => window.removeEventListener('resize', handleResizeRedraw);
    }, [currentFrame, isPlaying]);

    return (
        <div ref={containerRef} className="relative w-full h-full">
            <AnimatePresence>
                {!isLoaded && (
                    <motion.div
                        key="loader"
                        initial={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5 }}
                        className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-center"
                    >
                        <div className="w-64 h-[2px] bg-white/10 rounded-full overflow-hidden mb-8">
                            <motion.div
                                className="h-full bg-white"
                                initial={{ width: 0 }}
                                animate={{ width: `${loadProgress}%` }}
                                transition={{ type: "spring", stiffness: 50 }}
                            />
                        </div>
                        <div className="text-center space-y-2">
                            <p className="text-[10px] font-black uppercase tracking-[0.5em] text-white">
                                Loading High-Res Assets {loadProgress}%
                            </p>
                            {errorCount > 0 && (
                                <p className="text-[8px] font-bold text-red-500 uppercase tracking-widest">
                                    {errorCount} Assets Failed to Load
                                </p>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Vignette overlay */}
            <div className="absolute inset-0 z-10 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.5)_100%)]" />

            <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full z-0 block"
                style={{ willChange: 'transform' }}
            />

            {/* DIAGNOSTIC BUTTONS */}
            {isLoaded && (
                <div className="absolute top-24 right-4 z-[100] flex flex-col gap-2 pointer-events-auto">
                    <button
                        onClick={() => {
                            if (!isPlaying) playFrameRef.current = currentFrame; // Start from current
                            setIsPlaying(!isPlaying);
                        }}
                        className={`px-4 py-2 text-xs font-bold rounded shadow-lg border ${isPlaying
                                ? 'bg-red-600 text-white border-red-400 animate-pulse'
                                : 'bg-green-600 text-white border-green-400'
                            }`}
                    >
                        {isPlaying ? '⏹ STOP DIAGNOSTIC' : '▶ PLAY DIAGNOSTIC'}
                    </button>
                    <div className="bg-black/80 px-2 py-1 text-[10px] text-white font-mono rounded">
                        Mode: {isPlaying ? 'AUTO-PLAY' : 'SCROLL-SYNC'}
                    </div>
                </div>
            )}

            {/* Scroll indicator */}
            {isLoaded && !isPlaying && (
                <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-4">
                    <p className="text-[8px] font-black uppercase tracking-[0.6em] text-white/30 whitespace-nowrap">
                        Scroll to Experience
                    </p>
                    <div className="w-[1px] h-12 bg-gradient-to-b from-white/40 to-transparent" />
                </div>
            )}

            {/* Debug Info */}
            {isLoaded && (
                <div className="absolute top-4 right-4 z-50 flex flex-col items-end gap-2 opacity-80 pointer-events-none">
                    <div className="bg-black/80 border border-white/10 px-3 py-1 rounded text-white text-[10px] font-mono">
                        SRC: {folderPath}
                    </div>
                    <div className="bg-black/80 border border-white/10 px-3 py-1 rounded text-white text-[10px] font-mono">
                        SCROLL: {scrollPercent.toFixed(1)}%
                    </div>
                    <div className="bg-black/80 border border-white/10 px-3 py-1 rounded text-white text-[10px] font-mono">
                        FRAME: {currentFrame} / {totalFrames - 1}
                    </div>
                    {errorCount > 0 && (
                        <div className="bg-red-500/80 px-3 py-1 rounded text-white text-[10px] font-mono">
                            ERRORS: {errorCount}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
