"use client";

import { motion, useTransform, MotionValue } from 'framer-motion';

interface TextSection {
    title: string;
    subtitle: string;
}

interface ScrollytellingTextProps {
    sections: TextSection[];
    scrollProgress: MotionValue<number>; // REQUIRED: scroll progress from parent
}

/**
 * Single Text Section Component
 * 
 * Each section uses useTransform to create opacity as a PURE FUNCTION of scroll.
 * The scroll range is divided into:
 *   - Fade In:  start → fadeInEnd
 *   - Stay:     fadeInEnd → fadeOutStart  
 *   - Fade Out: fadeOutStart → end
 * 
 * This works BI-DIRECTIONALLY because useTransform is just math.
 */
function ScrollSection({
    section,
    index,
    totalSections,
    scrollProgress
}: {
    section: TextSection;
    index: number;
    totalSections: number;
    scrollProgress: MotionValue<number>;
}) {
    // Calculate scroll ranges for this section
    const sectionDuration = 1 / totalSections;
    const sectionStart = index * sectionDuration;
    const sectionEnd = (index + 1) * sectionDuration;

    // Fade in during first 30% of section, stay for middle 40%, fade out last 30%
    const fadeInEnd = sectionStart + sectionDuration * 0.3;
    const fadeOutStart = sectionEnd - sectionDuration * 0.3;

    // PURE FUNCTION: opacity = f(scrollProgress)
    // Works in BOTH directions automatically
    const opacity = useTransform(
        scrollProgress,
        [sectionStart, fadeInEnd, fadeOutStart, sectionEnd],
        [0, 1, 1, 0]
    );

    // PURE FUNCTION: y position = f(scrollProgress)
    const y = useTransform(
        scrollProgress,
        [sectionStart, (sectionStart + sectionEnd) / 2, sectionEnd],
        [60, 0, -60]
    );

    // PURE FUNCTION: scale = f(scrollProgress)
    const scale = useTransform(
        scrollProgress,
        [sectionStart, (sectionStart + sectionEnd) / 2, sectionEnd],
        [0.95, 1, 1.05]
    );

    // PURE FUNCTION: divider scaleX = f(scrollProgress)
    const dividerScaleX = useTransform(
        scrollProgress,
        [sectionStart, fadeInEnd, fadeOutStart, sectionEnd],
        [0, 1, 1, 0]
    );

    return (
        <motion.div
            style={{ opacity, y, scale }}
            className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center pointer-events-none"
        >
            <div className="space-y-4 max-w-4xl px-4">
                <motion.h2
                    className="text-6xl md:text-[10rem] font-black text-white leading-none uppercase tracking-tighter"
                    style={{
                        textShadow: '0 20px 80px rgba(0,0,0,0.5)',
                        WebkitTextStroke: '1px rgba(255,255,255,0.1)'
                    }}
                >
                    {section.title}
                </motion.h2>
                <motion.div
                    className="w-24 h-1 bg-white mx-auto rounded-full origin-center"
                    style={{ scaleX: dividerScaleX }}
                />
                <p className="text-lg md:text-2xl text-white/60 font-medium tracking-widest uppercase">
                    {section.subtitle}
                </p>
            </div>
        </motion.div>
    );
}

/**
 * TRUE BI-DIRECTIONAL TEXT OVERLAY
 * 
 * NO whileInView - uses useTransform for ALL animations
 * NO onAnimationComplete - everything is a pure function of scroll
 * NO state machines - just math
 * 
 * IMPORTANT: The scrollProgress motion value must be passed from the parent
 * component that tracks the 500vh section scroll.
 */
export default function ScrollytellingText({ sections, scrollProgress }: ScrollytellingTextProps) {
    return (
        <div className="relative w-full h-full overflow-hidden">
            {sections.map((section, index) => (
                <ScrollSection
                    key={index}
                    section={section}
                    index={index}
                    totalSections={sections.length}
                    scrollProgress={scrollProgress}
                />
            ))}
        </div>
    );
}
