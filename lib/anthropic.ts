// Lightweight Anthropic client using plain fetch.
//
// We deliberately avoid the official `@anthropic-ai/sdk` package: its
// multi-runtime shims (node/edge/deno) send Turbopack's production compiler
// into an effectively infinite module-resolution loop, which hangs both local
// `next build` and Vercel builds (45-min timeout). The REST API is simple
// enough that a fetch wrapper is all we need.

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";
const ANTHROPIC_VERSION = "2023-06-01";

export async function callClaude(
    prompt: string,
    modelId: string,
    maxTokens = 4096
): Promise<string> {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) throw new Error("ANTHROPIC_API_KEY not configured");

    const res = await fetch(ANTHROPIC_API_URL, {
        method: "POST",
        headers: {
            "content-type": "application/json",
            "x-api-key": apiKey,
            "anthropic-version": ANTHROPIC_VERSION,
        },
        body: JSON.stringify({
            model: modelId,
            max_tokens: maxTokens,
            messages: [{ role: "user", content: prompt }],
        }),
    });

    if (!res.ok) {
        const errText = await res.text().catch(() => res.statusText);
        throw new Error(`Anthropic API error ${res.status}: ${errText}`);
    }

    const data = await res.json();
    const block = data?.content?.[0];
    if (!block || block.type !== "text") {
        throw new Error("Unexpected response type from Claude");
    }
    return block.text as string;
}
