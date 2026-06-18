"use client";

import { useState } from "react";
import { Sparkles, Copy, Check } from "lucide-react";
import { showToast } from "@/components/ToastProvider";

interface AIGenerateButtonProps {
    contentType: "product" | "category" | "page";
    dataType: string;
    data: Record<string, any>;
    onGenerate: (content: string) => void;
    label?: string;
    size?: "sm" | "md";
}

export default function AIGenerateButton({
    contentType,
    dataType,
    data,
    onGenerate,
    label = "Generate with AI",
    size = "md",
}: AIGenerateButtonProps) {
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);
    const [result, setResult] = useState<string | null>(null);

    const handleGenerate = async () => {
        if (result) {
            // Already generated — copy to clipboard and apply
            navigator.clipboard.writeText(result);
            setCopied(true);
            onGenerate(result);
            setTimeout(() => setCopied(false), 2000);
            showToast("success", "Copied and applied");
            return;
        }

        try {
            setLoading(true);
            const res = await fetch("/api/ai/content", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contentType,
                    dataType,
                    data,
                }),
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || "Failed to generate content");
            }

            const { content, metadata } = await res.json();
            setResult(content);
            onGenerate(content);
            showToast("success", `Generated via ${metadata.provider}`);
        } catch (error: any) {
            console.error("Generation error:", error);
            showToast("error", error.message || "Failed to generate content");
        } finally {
            setLoading(false);
        }
    };

    const buttonClass = size === "sm"
        ? "px-3 py-1.5 text-xs gap-1.5"
        : "px-4 py-2 text-sm gap-2";

    if (result) {
        return (
            <div className="flex flex-col gap-3">
                <button
                    onClick={handleGenerate}
                    className={`flex items-center justify-center rounded-lg font-600 transition-all bg-indigo-100 text-indigo-700 hover:bg-indigo-200 ${buttonClass} ${copied ? "bg-emerald-100 text-emerald-700" : ""}`}
                >
                    {copied ? (
                        <>
                            <Check className="w-4 h-4" />
                            Copied
                        </>
                    ) : (
                        <>
                            <Copy className="w-4 h-4" />
                            Copy & Use
                        </>
                    )}
                </button>
                <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-200">
                    <p className="text-xs font-600 text-indigo-900 mb-2 uppercase tracking-wider">AI Generated:</p>
                    <p className="text-sm text-indigo-800 leading-relaxed whitespace-pre-wrap">{result}</p>
                </div>
            </div>
        );
    }

    return (
        <button
            onClick={handleGenerate}
            disabled={loading}
            className={`flex items-center justify-center rounded-lg font-600 transition-all bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed ${buttonClass}`}
        >
            <Sparkles className="w-4 h-4" />
            {loading ? "Generating..." : label}
        </button>
    );
}
