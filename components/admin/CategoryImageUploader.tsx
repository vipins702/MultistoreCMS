"use client";

import { useState, useRef } from "react";

interface CategoryImageUploaderProps {
    value: string;
    onChange: (url: string) => void;
    tenantId: string;
}

export default function CategoryImageUploader({
    value,
    onChange,
    tenantId,
}: CategoryImageUploaderProps) {
    const [uploading, setUploading] = useState(false);
    const [dragOver, setDragOver] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = async (file: File) => {
        if (!file) return;

        try {
            setUploading(true);
            const formData = new FormData();
            formData.append("file", file);
            formData.append("tenantId", tenantId || "global");
            formData.append("folder", "categories");

            const res = await fetch("/api/upload", {
                method: "POST",
                body: formData
            });

            if (res.ok) {
                const data = await res.json();
                onChange(data.url);
            } else {
                const err = await res.json();
                alert(err.error || "Upload failed");
            }
        } catch (err) {
            console.error("Upload error:", err);
            alert("Failed to upload image");
        } finally {
            setUploading(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith("image/")) {
            handleFileUpload(file);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(true);
    };

    const handleDragLeave = () => setDragOver(false);

    const isValidUrl = value && (value.startsWith('http') || value.startsWith('/'));

    return (
        <div className="group relative p-6 rounded-3xl border border-purple-100 bg-gradient-to-br from-purple-50/50 to-pink-50/50 transition-all duration-500">
            {/* Image Preview Area */}
            <div
                className={`aspect-video rounded-2xl overflow-hidden bg-white shadow-inner mb-4 relative group-hover:scale-[1.01] transition-transform duration-500 cursor-pointer ${dragOver ? 'ring-4 ring-purple-400 ring-opacity-50' : ''
                    }`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
            >
                {uploading ? (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-purple-50">
                        <div className="w-10 h-10 border-3 border-purple-200 border-t-purple-600 rounded-full animate-spin mb-3" />
                        <span className="text-[10px] font-black text-purple-600 uppercase tracking-widest">Uploading Banner...</span>
                    </div>
                ) : isValidUrl ? (
                    <img
                        src={value}
                        alt="Category banner"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                        }}
                    />
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-300">
                        <span className="text-4xl mb-2">🖼️</span>
                        <span className="text-[10px] font-bold uppercase tracking-widest">Upload Category Banner</span>
                        <span className="text-[9px] text-gray-400 mt-1">JPG, PNG, WebP (max 5MB)</span>
                        <span className="text-[8px] font-semibold text-purple-500 bg-purple-50 px-2 py-0.5 rounded-full mt-1">
                            📐 Aspect Ratio: 16:9 recommended
                        </span>
                    </div>
                )}

                {/* Hidden file input */}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file);
                    }}
                />
            </div>

            {/* URL Input */}
            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Banner URL or Upload</label>
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-[9px] font-bold text-purple-600 hover:text-purple-700 uppercase tracking-widest flex items-center gap-1"
                    >
                        📤 Browse
                    </button>
                </div>
                <input
                    type="text"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="Paste URL or click to upload"
                    className="w-full px-4 py-3 bg-white/80 border border-gray-100 rounded-xl text-xs font-bold focus:ring-2 focus:ring-purple-100 transition-all"
                />
            </div>
        </div>
    );
}
