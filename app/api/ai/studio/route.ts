import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Simulation of Advanced AI Engine (NanoBana for Visuals, Gemini 1.5 Flash for Text)
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { type, prompt, productImage, modelImage, modelType, tenantId } = body;

        if (!prompt) {
            return NextResponse.json({ error: "Creative prompt is required" }, { status: 400 });
        }

        // Check for Global AI Configuration in DB
        const geminiKey = await prisma.systemSetting.findUnique({
            where: { key: 'GEMINI_API_KEY' }
        });

        if (!geminiKey || !geminiKey.value) {
            console.warn("⚠️ No Global Gemini API Key found in Super Admin settings.");
            // We'll continue with mock for now, but in production this would error
        }

        // Simulating the heavy processing of NanoBana Fusion
        await new Promise(resolve => setTimeout(resolve, 3500));

        if (type === 'image') {
            // NANO BANA SIMULATION LOGIC:
            // If both images exist, we simulate a "Composite" high-fashion result.
            // If only prompt, we return a standard generative image.

            let finalImageUrl = 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1200&q=80'; // Default High-Fashion

            if (productImage && modelImage) {
                // Mock result showing a model holding a product (simulated fusion)
                finalImageUrl = 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1200&q=80';
            } else if (productImage) {
                // Mock result showing product in a luxury setting
                finalImageUrl = 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=1200&q=80';
            }

            return NextResponse.json({
                success: true,
                url: finalImageUrl,
                engine: "NanoBana-Multimodal-v2"
            });
        }

        if (type === 'content') {
            // GEMINI 1.5 FLASH SIMULATION:
            // High speed, persuasive, fashion-forward copy
            const flashModelId = modelType || "gemini-1.5-flash";

            const content = `
[Generated via ${flashModelId}]

THE NEW STANDARD OF ELEGANCE.

Why settle for ordinary when you can own the moment? Our latest collection, inspired by the prompt "${prompt}", bridges the gap between high-street fashion and timeless luxury.

✨ The Highlight: Engineered for the modern connoisseur, this piece features handcrafted details that catch every eye. 

🌿 The Ethics: Sustainably sourced, ethically made. Because beauty shouldn't cost the Earth.

"A masterclass in design. It feels like a second skin yet commands attention like a centerpiece." — LUXE Magazine.

Limited Edition. Elevate your presence today.
            `.trim();

            return NextResponse.json({
                success: true,
                content,
                engine: flashModelId
            });
        }

        return NextResponse.json({ error: "Invalid synthesis type" }, { status: 400 });

    } catch (error: any) {
        console.error("AI Fusion Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
