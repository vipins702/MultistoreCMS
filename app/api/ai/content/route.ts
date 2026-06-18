import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { GoogleGenerativeAI } from "@google/generative-ai";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/api-auth";
import { recordLog } from "@/lib/logger";

// ── Providers ────────────────────────────────────────────────────────────────

async function generateWithClaude(prompt: string, modelId: string): Promise<string> {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) throw new Error("ANTHROPIC_API_KEY not configured");
    const client = new Anthropic({ apiKey });
    const message = await client.messages.create({
        model: modelId,
        max_tokens: 1024,
        messages: [{ role: "user", content: prompt }],
    });
    const block = message.content[0];
    if (block.type !== "text") throw new Error("Unexpected response type from Claude");
    return block.text;
}

async function generateWithGemini(prompt: string): Promise<string> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY not configured");
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    return result.response.text();
}

async function resolveTextProvider(): Promise<{ provider: string; modelId: string }> {
    try {
        const p = prisma as any;
        const Table = p.systemSetting || p.SystemSetting;
        const rows = await Table.findMany({
            where: { key: { in: ["AI_TEXT_PROVIDER", "AI_TEXT_MODEL"] } },
        });
        const provider = rows.find((r: any) => r.key === "AI_TEXT_PROVIDER")?.value || "claude";
        const modelId = rows.find((r: any) => r.key === "AI_TEXT_MODEL")?.value || "claude-haiku-4-5-20251001";
        return { provider, modelId };
    } catch {
        return { provider: "claude", modelId: "claude-haiku-4-5-20251001" };
    }
}

async function generateText(prompt: string): Promise<{ text: string; provider: string; modelId: string }> {
    const { provider, modelId } = await resolveTextProvider();
    if (provider === "claude") {
        const text = await generateWithClaude(prompt, modelId);
        return { text, provider, modelId };
    }
    const text = await generateWithGemini(prompt);
    return { text, provider: "gemini", modelId: "gemini-1.5-flash" };
}

// ── Content generators ───────────────────────────────────────────────────────

function buildProductPrompt(type: string, product: any): string {
    if (type === "short-description") {
        return `Write a compelling 1-2 sentence product description for: "${product.name}"
Category: ${product.category || "general"}
Price: ${product.price}
Key info: ${product.keyInfo || ""}

Keep it punchy, benefit-focused, and under 100 characters.`;
    }

    if (type === "long-description") {
        return `Write a detailed product description (150-200 words) for: "${product.name}"
Category: ${product.category || "general"}
Price: ${product.price}
Features: ${product.features || ""}
Key info: ${product.keyInfo || ""}

Emphasize benefits, use persuasive language, include a subtle call-to-action.`;
    }

    if (type === "seo-title") {
        return `Write an SEO-optimized title (50-60 chars) for product: "${product.name}"
Category: ${product.category || "general"}

Must include main keyword and be compelling for search results.`;
    }

    if (type === "seo-description") {
        return `Write an SEO meta description (150-160 chars) for: "${product.name}"
Category: ${product.category || "general"}
Short description: ${product.shortDesc || ""}

Include keyword, benefit, and call-to-action. Must be compelling in search results.`;
    }

    throw new Error(`Unknown product type: ${type}`);
}

function buildCategoryPrompt(type: string, category: any): string {
    if (type === "description") {
        return `Write a compelling category description (100-150 words) for: "${category.name}"
Parent category: ${category.parentName || "N/A"}

Make it engaging, highlight what customers will find, include keywords naturally.`;
    }

    if (type === "seo-title") {
        return `Write an SEO title (40-50 chars) for category: "${category.name}"

Include main keyword, be specific and clickable.`;
    }

    if (type === "seo-description") {
        return `Write a meta description (150-160 chars) for category: "${category.name}"

Include keyword naturally, make it compelling for search results.`;
    }

    throw new Error(`Unknown category type: ${type}`);
}

function buildPagePrompt(type: string, page: any): string {
    if (type === "title") {
        return `Write a compelling page title (40-60 chars) for: "${page.name}"
Topic: ${page.topic || "general"}

Must be catchy and SEO-friendly.`;
    }

    if (type === "description") {
        return `Write page introductory copy (150-200 words) for: "${page.name}"
Topic: ${page.topic || "general"}
Context: ${page.context || ""}

Make it engaging and guide visitors to the main CTA.`;
    }

    if (type === "cta-copy") {
        return `Write compelling call-to-action copy for: "${page.name}"

Keep it short (5-10 words), action-oriented, and persuasive.`;
    }

    throw new Error(`Unknown page type: ${type}`);
}

// ── Handler ──────────────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
    try {
        const authResult = await requireAdmin();
        if ("error" in authResult) return authResult.error;
        const { ctx } = authResult;

        const body = await request.json();
        const { contentType, dataType, data, tenantId: requestedTenantId } = body;

        if (!contentType || !dataType || !data) {
            return NextResponse.json(
                { error: "contentType, dataType, and data are required" },
                { status: 400 }
            );
        }

        // Verify tenant access
        if (requestedTenantId && ctx.role !== "SUPER_ADMIN" && ctx.tenantId !== requestedTenantId) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const finalTenantId = requestedTenantId || ctx.tenantId;
        if (!finalTenantId) {
            return NextResponse.json({ error: "tenantId required" }, { status: 400 });
        }

        // Build prompt based on content type
        let prompt = "";
        if (contentType === "product") {
            prompt = buildProductPrompt(dataType, data);
        } else if (contentType === "category") {
            prompt = buildCategoryPrompt(dataType, data);
        } else if (contentType === "page") {
            prompt = buildPagePrompt(dataType, data);
        } else {
            return NextResponse.json({ error: `Unknown contentType: ${contentType}` }, { status: 400 });
        }

        // Generate content
        const { text: generatedContent, provider: usedProvider, modelId: usedModel } = await generateText(prompt);

        // Log the generation
        await recordLog({
            tenantId: finalTenantId,
            userId: ctx.userId,
            action: "GENERATE",
            entityType: "AIContent",
            content: `Generated ${contentType} ${dataType}`,
            metadata: {
                contentType,
                dataType,
                provider: usedProvider,
                model: usedModel,
            }
        }).catch(() => {/* silent fail */});

        return NextResponse.json({
            success: true,
            content: generatedContent,
            metadata: {
                contentType,
                dataType,
                provider: usedProvider,
                model: usedModel,
                length: generatedContent.length,
            }
        });

    } catch (error: any) {
        console.error("Content generation error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// ── GET: Return available content types ──────────────────────────────────────

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const contentType = searchParams.get("contentType");

    const types = {
        product: ["short-description", "long-description", "seo-title", "seo-description"],
        category: ["description", "seo-title", "seo-description"],
        page: ["title", "description", "cta-copy"],
    };

    if (contentType && contentType in types) {
        return NextResponse.json({
            success: true,
            contentType,
            types: types[contentType as keyof typeof types],
        });
    }

    return NextResponse.json({
        success: true,
        availableTypes: Object.keys(types),
        types,
    });
}
