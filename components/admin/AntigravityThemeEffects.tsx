"use client";

import { useEffect, useState } from "react";

export default function AntigravityThemeEffects() {
    const [cursorPos, setCursorPos] = useState({ x: -100, y: -100 });
    const [followerPos, setFollowerPos] = useState({ x: -100, y: -100 });
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const handleMouseMove = (e: MouseEvent) => {
            setCursorPos({ x: e.clientX, y: e.clientY });
        };

        window.addEventListener("mousemove", handleMouseMove);

        const followCursor = () => {
            setFollowerPos(prev => ({
                x: prev.x + (cursorPos.x - prev.x) * 0.15,
                y: prev.y + (cursorPos.y - prev.y) * 0.15
            }));
            requestAnimationFrame(followCursor);
        };

        const animationId = requestAnimationFrame(followCursor);

        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            cancelAnimationFrame(animationId);
        };
    }, [cursorPos]);

    return (
        <div className="antigravity-fx-container pointer-events-none fixed inset-0 z-[9999]">
            {/* Custom Cursor */}
            <div
                className="fixed w-2 h-2 bg-[var(--accent-primary)] rounded-full z-[10000] opacity-80"
                style={{ left: cursorPos.x, top: cursorPos.y, transform: 'translate(-50%, -50%)' }}
            />
            <div
                className="fixed w-10 h-10 border-2 border-[var(--accent-primary)] rounded-full z-[9999] transition-transform duration-150 ease-out opacity-20"
                style={{ left: followerPos.x, top: followerPos.y, transform: 'translate(-50%, -50%)' }}
            />

            {/* Particles System */}
            <div className="particles absolute inset-0 overflow-hidden">
                {mounted && [...Array(15)].map((_, i) => (
                    <div
                        key={i}
                        className="particle absolute w-1 h-1 bg-[var(--accent-primary)] rounded-full opacity-20 animate-pulse"
                        style={{
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 5}s`,
                            animationDuration: `${10 + Math.random() * 20}s`
                        }}
                    />
                ))}
            </div>

            <style jsx>{`
                .particle {
                    animation: float-antigravity var(--animation-duration, 20s) infinite ease-in-out;
                }

                @keyframes float-antigravity {
                    0%, 100% { transform: translate(0, 0); opacity: 0.2; }
                    25% { transform: translate(50px, -100px); opacity: 0.4; }
                    50% { transform: translate(-30px, -200px); opacity: 0.2; }
                    75% { transform: translate(-50px, -100px); opacity: 0.4; }
                }
            `}</style>
        </div>
    );
}
