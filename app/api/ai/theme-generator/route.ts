import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { recordLog } from "@/lib/logger";
import { callClaude } from "@/lib/anthropic";

// Category-aware color palettes and design systems
const CATEGORY_PRESETS = {
    healthcare: {
        description: "Professional medical and healthcare supplies",
        colors: {
            primary: ["#0066B3", "#0891B2", "#0EA5E9"],
            secondary: ["#00A6A6", "#10B981", "#14B8A6"],
            accent: ["#00B894", "#22C55E", "#34D399"],
            dark: ["#003D6B", "#1E3A5F", "#0F172A"],
            light: ["#E8F4FC", "#ECFDF5", "#F0F9FF"]
        },
        fonts: { heading: "Plus Jakarta Sans", body: "Inter" },
        mood: "trustworthy, professional, clinical, reliable"
    },
    fashion: {
        description: "Modern fashion and apparel store",
        colors: {
            primary: ["#1C1C1C", "#18181B", "#0A0A0A"],
            secondary: ["#A78BFA", "#F472B6", "#EC4899"],
            accent: ["#F5F5F4", "#FAFAF9", "#E7E5E4"],
            dark: ["#000000", "#09090B", "#27272A"],
            light: ["#FAFAFA", "#F5F5F4", "#FFFFFF"]
        },
        fonts: { heading: "Playfair Display", body: "DM Sans" },
        mood: "elegant, minimalist, luxurious, trendy"
    },
    electronics: {
        description: "Tech gadgets and electronics",
        colors: {
            primary: ["#3B82F6", "#6366F1", "#8B5CF6"],
            secondary: ["#06B6D4", "#0EA5E9", "#22D3EE"],
            accent: ["#F59E0B", "#FBBF24", "#F97316"],
            dark: ["#0F172A", "#1E293B", "#020617"],
            light: ["#F1F5F9", "#E2E8F0", "#F8FAFC"]
        },
        fonts: { heading: "Space Grotesk", body: "Inter" },
        mood: "futuristic, innovative, dynamic, tech-forward"
    },
    beauty: {
        description: "Beauty, cosmetics and skincare",
        colors: {
            primary: ["#BE185D", "#DB2777", "#EC4899"],
            secondary: ["#FDA4AF", "#F9A8D4", "#FDF2F8"],
            accent: ["#D4AF37", "#F59E0B", "#C4A265"],
            dark: ["#4A1942", "#831843", "#500724"],
            light: ["#FDF2F8", "#FCE7F3", "#FFF1F2"]
        },
        fonts: { heading: "Cormorant Garamond", body: "Lato" },
        mood: "glamorous, feminine, luxurious, elegant"
    },
    grocery: {
        description: "Fresh groceries and organic food",
        colors: {
            primary: ["#16A34A", "#22C55E", "#4ADE80"],
            secondary: ["#F97316", "#FB923C", "#FCD34D"],
            accent: ["#84CC16", "#A3E635", "#FACC15"],
            dark: ["#14532D", "#166534", "#15803D"],
            light: ["#F0FDF4", "#ECFCCB", "#FEFCE8"]
        },
        fonts: { heading: "Nunito Sans", body: "Open Sans" },
        mood: "fresh, organic, natural, friendly"
    },
    jewelry: {
        description: "Luxury jewelry and accessories",
        colors: {
            primary: ["#C4A265", "#D4AF37", "#B8860B"],
            secondary: ["#292524", "#1C1917", "#44403C"],
            accent: ["#DC143C", "#BE123C", "#9F1239"],
            dark: ["#0C0A09", "#171717", "#1A1A1A"],
            light: ["#FAF9F7", "#F5F5F4", "#FFFBEB"]
        },
        fonts: { heading: "Cinzel", body: "Raleway" },
        mood: "luxurious, prestigious, timeless, sophisticated"
    },
    fitness: {
        description: "Sports and fitness equipment",
        colors: {
            primary: ["#EF4444", "#DC2626", "#F43F5E"],
            secondary: ["#1E293B", "#0F172A", "#334155"],
            accent: ["#22C55E", "#10B981", "#34D399"],
            dark: ["#0F0F0F", "#171717", "#1F2937"],
            light: ["#F9FAFB", "#F3F4F6", "#FFFFFF"]
        },
        fonts: { heading: "Oswald", body: "Roboto" },
        mood: "energetic, powerful, motivating, active"
    },
    homeDecor: {
        description: "Home furnishing and decor",
        colors: {
            primary: ["#78716C", "#A8A29E", "#D6D3D1"],
            secondary: ["#1C1917", "#292524", "#44403C"],
            accent: ["#B45309", "#D97706", "#F59E0B"],
            dark: ["#1C1917", "#292524", "#0C0A09"],
            light: ["#FAF9F7", "#F5F5F4", "#FAFAFA"]
        },
        fonts: { heading: "Libre Baskerville", body: "Source Sans Pro" },
        mood: "cozy, elegant, warm, sophisticated"
    }
};

// Theme section templates based on category (Must match ThemeRenderer cases exactly)
const SECTION_TEMPLATES = {
    standard: [
        "announcement", "header", "hero", "categories",
        "products", "features", "banner", "social",
        "newsletter", "footer"
    ],
    healthcare: [
        "top-bar", "healthcare-header", "hero-banner", "trust-strip",
        "category-cards", "healthcare-products", "why-choose-us",
        "compliance", "global-export", "quote-form", "testimonials", "healthcare-footer"
    ],
    fashion: [
        "announcement", "header", "hero", "categories",
        "products", "banner", "social", "newsletter", "footer"
    ],
    electronics: [
        "announcement", "header", "hero", "features",
        "categories", "products", "banner", "newsletter", "footer"
    ]
};

// ── Model providers ──────────────────────────────────────────────────────────

async function generateWithGemini(prompt: string): Promise<string> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY not configured");
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash",
        generationConfig: {
            responseMimeType: "application/json",
        }
    });
    const result = await model.generateContent(prompt);
    return result.response.text();
}

async function generateWithClaude(prompt: string, modelId: string): Promise<string> {
    return callClaude(prompt, modelId, 4096);
}

/** Reads AI_TEXT_PROVIDER + AI_TEXT_MODEL from DB SystemSettings, falls back to Gemini */
async function resolveTextProvider(): Promise<{ provider: string; modelId: string }> {
    try {
        const p = prisma as any;
        const Table = p.systemSetting || p.SystemSetting;
        const rows = await Table.findMany({
            where: { key: { in: ["AI_TEXT_PROVIDER", "AI_TEXT_MODEL"] } },
        });
        const provider = rows.find((r: any) => r.key === "AI_TEXT_PROVIDER")?.value || "gemini";
        const modelId = rows.find((r: any) => r.key === "AI_TEXT_MODEL")?.value || "gemini-1.5-flash";
        return { provider, modelId };
    } catch {
        return { provider: "gemini", modelId: "gemini-1.5-flash" };
    }
}

async function generateText(prompt: string): Promise<{ text: string; provider: string; modelId: string }> {
    const { provider, modelId } = await resolveTextProvider();
    if (provider === "claude") {
        const text = await generateWithClaude(prompt, modelId);
        return { text, provider, modelId };
    }
    const text = await generateWithGemini(prompt);
    return { text, provider, modelId };
}

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const {
            tenantId,
            category = "standard",
            businessName,
            description,
            style = "modern", // modern, minimal, bold, elegant, playful
            additionalNotes,
            includedSections,
            generateImages = false
        } = body;

        if (!tenantId) {
            return NextResponse.json({ error: "Tenant ID required" }, { status: 400 });
        }

        // Security check: Verify session user has access to this tenantId
        const userRole = (session.user as any)?.role;
        const userTenantId = (session.user as any)?.tenantId;
        if (userRole !== "SUPER_ADMIN" && userTenantId !== tenantId) {
            return NextResponse.json({ error: "Forbidden: Cross-tenant data access blocked." }, { status: 403 });
        }

        // Get tenant info and their actual inventory for hyper-tailored copy
        const tenant = await prisma.tenant.findUnique({
            where: { id: tenantId },
            include: { 
                categories: { take: 5, select: { name: true, slug: true } },
                products: { take: 5, orderBy: { createdAt: 'desc' }, select: { name: true, price: true, category: { select: { name: true } } } }
            }
        });

        if (!tenant) {
            return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
        }

        // Subscriptions & AI Token Gate Enforcement
        // Calculate previous AI Generation logs to limit "Free" plans to 3 generations
        const aiUsageCount = await prisma.aILog.count({
            where: { tenantId: tenant.id, action: "GENERATE" }
        });

        const isFreePlan = tenant.plan === "free" || !tenant.plan;
        if (isFreePlan && aiUsageCount >= 3) {
            return NextResponse.json({ 
                error: "Plan Limit Reached. Please upgrade to Pro to unlock unlimited AI Theme Generations." 
            }, { status: 402 }); // 402 Payment Required
        }

        // Get category preset or use standard
        const preset = CATEGORY_PRESETS[category as keyof typeof CATEGORY_PRESETS] || CATEGORY_PRESETS.healthcare;
        const sectionsToInclude = includedSections || SECTION_TEMPLATES[category as keyof typeof SECTION_TEMPLATES] || SECTION_TEMPLATES.standard;

        // Provide product context if available to generate better copy
        const inventoryContext = tenant.products.length > 0 
            ? `\nACTUAL STORE INVENTORY (Use these to write realistic copy, hero banners, and featured sections):\n` +
              tenant.products.map(p => `- ${p.name} ($${p.price}) in ${p.category?.name || 'General'}`).join('\n') +
              `\nACTUAL STORE CATEGORIES:\n` + tenant.categories.map(c => `- ${c.name}`).join('\n')
            : "";

        // Build AI prompt for theme generation
        const aiPrompt = `You are a world-class UI/UX designer and e-commerce conversion expert. Generate a complete, production-ready theme configuration for a new storefront.

BUSINESS CONTEXT:
- Business Name: ${businessName || tenant.name}
- Industry Category: ${category} (${preset.description})
- Style Keywords: ${style}, ${preset.mood}
- Description: ${description || "Professional e-commerce store"}
${additionalNotes ? `- User Custom Request: ${additionalNotes}` : ""}
${inventoryContext}

DESIGN REQUIREMENTS:
1. Color Palette (using HEX codes):
   - Primary: Choose from ${JSON.stringify(preset.colors.primary)} or suggest better based on ${style} style
   - Secondary: Choose from ${JSON.stringify(preset.colors.secondary)} or suggest better
   - Accent: Choose from ${JSON.stringify(preset.colors.accent)} or suggest better
   - Dark: Choose from ${JSON.stringify(preset.colors.dark)} 
   - Light: Choose from ${JSON.stringify(preset.colors.light)}
   
2. Typography:
   - Heading Font: ${preset.fonts.heading} (or suggest an elegant Google Font)
   - Body Font: ${preset.fonts.body} (or suggest a highly readable Google Font)

3. Sections to include (MUST USE EXACT TYPES): ${sectionsToInclude.join(", ")}

SPECIFIC STYLE GUIDELINES for "${style}":
- If "minimal": Use plenty of whitespace, subtle shadows, and a restricted color palette.
- If "bold": Use high contrast, large typography, and vibrant accents.
- If "elegant": Use serif fonts for headings, sophisticated spacing, and gold or muted accents.
- If "playful": Use rounded corners, soft shadows, and a multiple accent colors.
- If "modern": Use glassmorphism, subtle gradients, and clean sans-serif fonts.

CRITICAL INSTRUCTIONS:
- Generate complete, highly persuasive, and realistic marketing copy for every section. 
- Do NOT use generic text like "Lorem ipsum" or "Welcome to our store". 
- If inventory is provided, mention the specific products and categories in the copy!
- Include relevant placeholder image URLs from Unsplash (e.g. https://images.unsplash.com/photo-XXX) that perfectly match the business category and style.

RESPONSE FORMAT - Respond ONLY with a valid raw JSON object. Do not include markdown \`\`\`json wrappers.
{
  "siteSettings": {
    "siteName": "Business Name",
    "logo": { "text": "Logo Text", "icon": "icon-name" },
    "theme": {
      "colors": {
        "primary": "#HEX",
        "secondary": "#HEX", 
        "accent": "#HEX",
        "dark": "#HEX",
        "light": "#HEX"
      },
      "fonts": {
        "heading": "Font Name",
        "body": "Font Name"
      },
      "style": {
        "borderRadius": "0.75rem",
        "shadowIntensity": "medium",
        "buttonStyle": "rounded"
      }
    },
    "currency": { "code": "${tenant.currency}", "symbol": "${tenant.currency === 'INR' ? '₹' : '$'}" }
  },
  "seo": {
    "global": {
      "defaultTitle": "SEO optimized title using business name",
      "defaultDescription": "Compelling meta description under 160 chars using actual products if available"
    }
  },
  "sections": [
    {
      "type": "exact-string-from-sections-to-include-list",
      "id": "unique-id-1",
      "enabled": true,
      "settings": {
        "title": "Compelling Section Title",
        "subtitle": "Persuasive subtitle",
        "layout": "grid",
        "limit": 4
      }
    }
  ]
}`;

        const { text: aiResponse, provider: usedProvider, modelId: usedModel } = await generateText(aiPrompt);

        // Parse the AI response
        let themeConfig;
        try {
            // Clean the response - remove markdown code blocks if present
            let cleanedResponse = aiResponse
                .replace(/```json\n?/g, '')
                .replace(/```\n?/g, '')
                .trim();

            themeConfig = JSON.parse(cleanedResponse);
        } catch (parseError) {
            console.error("Failed to parse AI response:", parseError);
            console.log("Raw response:", aiResponse);

            // Return a fallback template
            themeConfig = generateFallbackTheme(preset, businessName || tenant.name, category, tenant.currency);
        }

        // Validate and enhance the generated theme
        themeConfig = validateAndEnhanceTheme(themeConfig, preset, category);

        // Log the generation
        await recordLog({
            tenantId,
            userId: session.user?.id,
            action: "GENERATE",
            entityType: "AITheme",
            content: `Generated ${category} theme: ${themeConfig.siteSettings?.siteName || businessName}`,
            metadata: {
                category,
                style,
                sectionsCount: themeConfig.sections?.length || 0
            }
        });

        return NextResponse.json({
            success: true,
            theme: themeConfig,
            metadata: {
                category,
                preset: preset.description,
                sectionsGenerated: themeConfig.sections?.length || 0,
                fonts: {
                    heading: themeConfig.siteSettings?.theme?.fonts?.heading,
                    body: themeConfig.siteSettings?.theme?.fonts?.body
                },
                colors: themeConfig.siteSettings?.theme?.colors,
                aiProvider: usedProvider,
                aiModel: usedModel,
            }
        });

    } catch (error: any) {
        console.error("Theme generation error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

function generateFallbackTheme(preset: any, businessName: string, category: string, currency: string) {
    return {
        siteSettings: {
            siteName: businessName,
            logo: { text: businessName, icon: "store" },
            theme: {
                colors: {
                    primary: preset.colors.primary[0],
                    secondary: preset.colors.secondary[0],
                    accent: preset.colors.accent[0],
                    dark: preset.colors.dark[0],
                    light: preset.colors.light[0]
                },
                fonts: preset.fonts,
                style: {
                    borderRadius: "0.75rem",
                    shadowIntensity: "medium",
                    buttonStyle: "rounded"
                }
            },
            currency: {
                code: currency,
                symbol: currency === "INR" ? "₹" : "$"
            }
        },
        seo: {
            global: {
                defaultTitle: `${businessName} - Quality Products at Best Prices`,
                defaultDescription: `Shop at ${businessName} for premium quality products. Fast shipping, secure payments, and excellent customer service.`
            }
        },
        sections: [
            {
                type: "hero-banner",
                id: "hero-1",
                enabled: true,
                settings: {
                    title: `Welcome to ${businessName}`,
                    subtitle: "Discover our curated collection of premium products",
                    primaryCta: { text: "Shop Now", href: "#products" },
                    secondaryCta: { text: "Learn More", href: "#about" }
                }
            },
            {
                type: "category-cards",
                id: "categories-1",
                enabled: true,
                settings: {
                    title: "Shop by Category",
                    dataSource: "cms"
                }
            },
            {
                type: "featured-products",
                id: "products-1",
                enabled: true,
                settings: {
                    title: "Featured Products",
                    dataSource: "cms",
                    filter: "featured",
                    limit: 8
                }
            }
        ]
    };
}

function validateAndEnhanceTheme(theme: any, preset: any, category: string) {
    // Ensure required fields exist
    if (!theme.siteSettings) {
        theme.siteSettings = {};
    }
    if (!theme.siteSettings.theme) {
        theme.siteSettings.theme = {};
    }
    if (!theme.siteSettings.theme.colors) {
        theme.siteSettings.theme.colors = {
            primary: preset.colors.primary[0],
            secondary: preset.colors.secondary[0],
            accent: preset.colors.accent[0],
            dark: preset.colors.dark[0],
            light: preset.colors.light[0]
        };
    }
    if (!theme.siteSettings.theme.fonts) {
        theme.siteSettings.theme.fonts = preset.fonts;
    }
    if (!theme.sections || !Array.isArray(theme.sections)) {
        theme.sections = [];
    }

    // Add metadata
    theme._generatedAt = new Date().toISOString();
    theme._category = category;
    theme._version = "1.0.0";

    return theme;
}

// GET endpoint to fetch category presets
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const category = searchParams.get("category");

        if (category && CATEGORY_PRESETS[category as keyof typeof CATEGORY_PRESETS]) {
            return NextResponse.json({
                success: true,
                preset: CATEGORY_PRESETS[category as keyof typeof CATEGORY_PRESETS],
                sections: SECTION_TEMPLATES[category as keyof typeof SECTION_TEMPLATES] || SECTION_TEMPLATES.standard
            });
        }

        // Return all presets
        return NextResponse.json({
            success: true,
            categories: Object.entries(CATEGORY_PRESETS).map(([key, value]) => ({
                id: key,
                name: key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1'),
                description: value.description,
                mood: value.mood,
                primaryColor: value.colors.primary[0]
            }))
        });
    } catch (error: any) {
        console.error("Preset fetch error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
