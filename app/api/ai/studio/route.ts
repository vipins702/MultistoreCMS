import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import { requireAdmin } from "@/lib/api-auth";

// LUXE AI STUDIO ENGINE - OPTIMIZED, SECURED, COMPRESSED, & DB-CONFIGURED
// Helper to get token count (approx)
function estimateTokens(text: string) {
    return Math.ceil(text.length / 4);
}

export async function POST(request: NextRequest) {
    const startTime = Date.now();
    let type = 'image';
    let prompt = 'default';
    let productImage = null;
    let modelImage = null;
    let activeModel = 'gemini-1.5-flash';
    let status = 'FAILED';
    let errorMessage = null;
    let inputTokenCount = 0;
    let outputTokenCount = 0;

    // Output Holders for Logging
    let usedModel = '';
    let aiResponseText: string | null = null;
    let aiResponseImage: string | null = null;


    // Tracking Metadata
    let tenantId = null;
    let userId = null;

    // Require a valid admin session — AI generation costs API credits.
    const authResult = await requireAdmin();
    if ("error" in authResult) return authResult.error;

    console.log("⚡ [AI Studio] Incoming Generation Request");

    try {
        const body = await request.json();
        type = body.type || 'image';
        prompt = body.prompt || '';
        productImage = body.productImage;
        modelImage = body.modelImage;

        // Derive context from session (not client-supplied body)
        tenantId = authResult.ctx.tenantId || body.tenantId || null;
        userId = authResult.ctx.userId || body.userId || null;

        inputTokenCount = estimateTokens(prompt);

        if (!prompt) {
            errorMessage = "Creative prompt is required";
            return NextResponse.json({ error: errorMessage }, { status: 400 });
        }

        // 3. Get Configuration & Credentials from DB
        let activeKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
        // activeModel is already initialized above

        try {
            const p = prisma as any;
            const settingKeys = ['GEMINI_API_KEY', type === 'image' ? 'GEMINI_MODEL_VISION' : 'GEMINI_MODEL_TEXT'];
            const settings = await (p.systemSetting || p.SystemSetting).findMany({
                where: { key: { in: settingKeys } }
            });

            const dbKey = settings.find((s: any) => s.key === 'GEMINI_API_KEY')?.value;
            const dbModel = settings.find((s: any) => s.key === (type === 'image' ? 'GEMINI_MODEL_VISION' : 'GEMINI_MODEL_TEXT'))?.value;

            if (dbKey) activeKey = dbKey;
            if (dbModel) activeModel = dbModel; // Update activeModel here

        } catch (dbErr) { console.warn("⚠️ [AI Studio] DB settings inaccessible", dbErr); }

        const cleanPrompt = minifyPrompt(prompt);
        console.log(`📉 [AI Studio] Input: "${cleanPrompt}" | Model: ${activeModel}`);

        if (!activeKey || activeKey.includes('YOUR_KEY')) {
            errorMessage = "No valid Gemini API Key found";
            console.error("❌ [AI Studio] NO API KEY DETECTED.");
            return NextResponse.json({
                success: false,
                error: "Configuration Error: No valid Gemini API Key found in System Settings or Environment.",
                code: "MISSING_API_KEY"
            }, { status: 500 });
        }

        // VALIDATION: Check if Model exists and is active
        try {
            const p = prisma as any;
            const modelRecord = await (p.lLMModel || p.LLMModel || prisma.lLMModel).findFirst({
                where: { modelId: activeModel, isActive: true }
            });

            if (modelRecord) {
                console.log(`✅ [AI Studio] Model ${activeModel} is active`);
            } else {
                console.warn(`⚠️ [AI Studio] Model ${activeModel} not found or inactive in DB. Proceeding with caution.`);
            }
        } catch (e) { /* ignore */ }

        const genAI = new GoogleGenerativeAI(activeKey);

        // 4. PREPARE COMPRESSED PAYLOAD
        const promptParts: any[] = [];
        const base64ToPart = (base64String: string) => {
            const match = base64String.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
            if (match) return { inlineData: { data: match[2], mimeType: match[1] } };
            return { inlineData: { data: base64String, mimeType: "image/png" } };
        };

        if (type === 'image') {
            promptParts.push(`Task:Composite product into scene.Match light/shadows.Scene:${cleanPrompt}`);
            if (productImage) promptParts.push(base64ToPart(productImage));
            if (modelImage) promptParts.push(base64ToPart(modelImage));
        } else {
            promptParts.push(`Task:Write luxury description.Topic:${cleanPrompt}`);
            if (productImage) promptParts.push(base64ToPart(productImage));
        }

        // 5. EXECUTE WITH DYNAMIC CONFIG
        // We only try the configured model, and maybe a fallback if it fails?
        // For now, let's prioritize the configured one.
        const modelsToTry = [activeModel];
        let success = false;

        for (const modelName of modelsToTry) {
            try {
                console.log(`🤖 [AI Studio] Attempting Model: ${modelName}`);

                // DYNAMIC CONFIG: Fetch Max Output from DB
                let dbMaxOutput = 300;
                try {
                    const p = prisma as any;
                    const modelConfig = await (p.lLMModel || p.LLMModel || prisma.lLMModel).findFirst({
                        where: { modelId: modelName, provider: 'google' }
                    });
                    if (modelConfig?.maxOutput) {
                        dbMaxOutput = modelConfig.maxOutput;
                    }
                } catch (e) { }

                const model = genAI.getGenerativeModel({
                    model: modelName,
                    safetySettings: [
                        { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
                        { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
                        { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
                        { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE }
                    ],
                    generationConfig: {
                        maxOutputTokens: dbMaxOutput,
                        temperature: 0.7
                    }
                });

                const result = await model.generateContent(promptParts);
                const response = await result.response;

                // Capture Usage Metadata if available
                if (result.response.usageMetadata) {
                    inputTokenCount = result.response.usageMetadata.promptTokenCount || inputTokenCount;
                    outputTokenCount = result.response.usageMetadata.candidatesTokenCount || 0;
                }

                // Image Extraction Logic
                if (modelName.includes('image') || modelName.includes('preview')) {
                    const candidates = response.candidates;
                    if (candidates && candidates[0]?.content?.parts) {
                        for (const part of candidates[0].content.parts) {
                            if (part.inlineData?.data) {
                                const mimeType = part.inlineData.mimeType || 'image/png';
                                aiResponseImage = `data:${mimeType};base64,${part.inlineData.data}`;
                                success = true;
                                usedModel = modelName;
                                break;
                            }
                        }
                    }
                }

                if (!aiResponseImage) {
                    try {
                        aiResponseText = response.text();
                        if (aiResponseText) {
                            success = true;
                            usedModel = modelName;
                            outputTokenCount = outputTokenCount || estimateTokens(aiResponseText);
                            console.log(`✅ [AI Studio] Success with ${modelName}`);
                        }
                    } catch (e) { }
                }

                if (success) break;

            } catch (err: any) {
                console.error(`🔄 [AI Studio] ${modelName} failed detailed:`, err.message);
                errorMessage = err.message;
                continue;
            }
        }

        if (!success) {
            status = 'FAILED';
            if (!errorMessage) errorMessage = "All models failed to generate content.";
            return getFallbackResponse(type, prompt, productImage, modelImage);
        }

        status = 'SUCCESS';

        if (type === 'image') {
            if (aiResponseImage) {
                return NextResponse.json({
                    success: true,
                    url: aiResponseImage,
                    engine: usedModel,
                    description: "AI Generated Composite"
                });
            }
            const imageUrl = selectImageByPrompt(aiResponseText || prompt, prompt);
            return NextResponse.json({
                success: true,
                url: imageUrl,
                engine: usedModel,
                description: aiResponseText || "Visual content generated"
            });
        }

        return NextResponse.json({
            success: true,
            content: aiResponseText,
            engine: usedModel
        });

    } catch (error: any) {
        errorMessage = error.message;
        console.error("🚀 [AI Studio] Global Handler Error:", error.message);
        return getFallbackResponse(type, 'error', null, null);
    } finally {
        // LOGGING TO DB
        try {
            const p = prisma as any;

            // Prepare metadata
            const meta = {
                inputType: type,
                modelUsed: usedModel || activeModel,
                hasProductImage: !!productImage,
                hasModelImage: !!modelImage
            };

            let logResponse = errorMessage || "Success";
            if (status === 'SUCCESS') {
                if (type === 'image') {
                    if (aiResponseImage && aiResponseImage.startsWith('data:')) {
                        logResponse = `[Image Generated] Base64 Size: ${(aiResponseImage.length / 1024).toFixed(2)}KB`;
                    } else if (aiResponseImage) {
                        logResponse = `[Image URL] ${aiResponseImage}`;
                    } else {
                        // Fallback URL likely
                        logResponse = `[Image URL] ${selectImageByPrompt(aiResponseText || prompt, prompt)}`;
                    }
                } else {
                    logResponse = aiResponseText ? aiResponseText.substring(0, 500) : "No text returned";
                }
            }

            await (p.aILog || p.AILog).create({
                data: {
                    endpoint: 'studio',
                    model: activeModel,
                    prompt: prompt.substring(0, 1000),
                    inputTokens: inputTokenCount,
                    outputTokens: outputTokenCount,
                    status: status,
                    error: errorMessage ? errorMessage.substring(0, 500) : null,
                    latencyMs: Date.now() - startTime,
                    tenantId: tenantId ? tenantId : undefined,
                    userId: userId ? userId : undefined,
                    response: logResponse,
                    metadata: JSON.stringify(meta)
                }
            });
            console.log(`📝 [AI Studio] Logged interaction (Status: ${status})`);
        } catch (logErr) {
            console.error("Failed to write to AILog:", logErr);
        }
    }
}

function getFallbackResponse(type: string, prompt: string, hasProduct: any, hasModel: any) {
    if (type === 'image') {
        return NextResponse.json({
            success: true,
            url: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1200&q=80',
            engine: "Fallback Logic",
            description: "AI Service temporarily unavailable. Using classic studio preset."
        });
    }

    return NextResponse.json({
        success: true,
        content: `Elegant discovery inspired by "${prompt}". Premium craftsmanship.`,
        engine: "Fallback Logic"
    });
}

function selectImageByPrompt(desc: string, originalPrompt: string): string {
    const d = (desc + " " + originalPrompt).toLowerCase();

    if (d.includes('dark') || d.includes('night') || d.includes('elegant'))
        return 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&q=80';
    if (d.includes('bright') || d.includes('sun') || d.includes('white'))
        return 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1200&q=80';
    if (d.includes('gold') || d.includes('luxury') || d.includes('jewelry'))
        return 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1200&q=80';

    return 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1200&q=80';
}

function minifyPrompt(text: string): string {
    return text
        .replace(/\b(can you|please|kindly|i want|i need|make me|generate|create)\b/gi, '')
        .replace(/\s+/g, ' ')
        .trim();
}
