"use client";

import { useBuilderStore } from '@/lib/page-builder/builder-store';
import { BuilderElement, ELEMENT_LIBRARY, PropDefinition } from '@/lib/page-builder/element-library';
import { useState, useEffect } from 'react';

export default function PropertyInspector() {
    const { selectedId, getElementById, updateElement, removeElement, duplicateElement, copyElement } = useBuilderStore();
    const [localProps, setLocalProps] = useState<Record<string, any>>({});

    const element = selectedId ? getElementById(selectedId) : null;
    const definition = element ? ELEMENT_LIBRARY[element.type] : null;

    // Sync local state with selected element
    useEffect(() => {
        if (element) {
            setLocalProps(element.props);
        }
    }, [element?.id, element?.props]);

    // Debounced update
    const handlePropChange = (name: string, value: any) => {
        setLocalProps(prev => ({ ...prev, [name]: value }));

        // Debounce the actual update
        const timeoutId = setTimeout(() => {
            if (selectedId) {
                updateElement(selectedId, { [name]: value });
            }
        }, 300);

        return () => clearTimeout(timeoutId);
    };

    if (!element || !definition) {
        return (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-slate-50/50">
                <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-3xl mb-4">
                    👆
                </div>
                <h3 className="text-lg font-bold text-slate-700 mb-2">No Element Selected</h3>
                <p className="text-sm text-slate-500">
                    Click on an element in the canvas to edit its properties
                </p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col bg-white">
            {/* Header */}
            <div className="p-4 border-b border-slate-200">
                <div className="flex items-center gap-3">
                    <span className="text-2xl">{definition.icon}</span>
                    <div>
                        <h3 className="text-sm font-bold text-slate-900">{definition.label}</h3>
                        <p className="text-xs text-slate-400 font-mono">{element.id.split('-')[0]}</p>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="flex gap-2 mt-4">
                    <button
                        onClick={() => duplicateElement(selectedId!)}
                        className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-semibold text-slate-600 transition-colors"
                    >
                        📋 Duplicate
                    </button>
                    <button
                        onClick={() => copyElement(selectedId!)}
                        className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-semibold text-slate-600 transition-colors"
                    >
                        📑 Copy
                    </button>
                    <button
                        onClick={() => {
                            if (confirm('Delete this element?')) {
                                removeElement(selectedId!);
                            }
                        }}
                        className="flex-1 py-2 bg-red-50 hover:bg-red-100 rounded-lg text-xs font-semibold text-red-600 transition-colors"
                    >
                        🗑️ Delete
                    </button>
                </div>
            </div>

            {/* Properties */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {definition.editableProps.map((prop) => (
                    <PropertyField
                        key={prop.name}
                        prop={prop}
                        value={localProps[prop.name]}
                        onChange={(value) => handlePropChange(prop.name, value)}
                    />
                ))}
            </div>
        </div>
    );
}

interface PropertyFieldProps {
    prop: PropDefinition;
    value: any;
    onChange: (value: any) => void;
}

function PropertyField({ prop, value, onChange }: PropertyFieldProps) {
    const baseInputClass = "w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all";

    return (
        <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                {prop.label}
            </label>

            {prop.type === 'text' && (
                <input
                    type="text"
                    value={value || ''}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={prop.placeholder}
                    className={baseInputClass}
                />
            )}

            {prop.type === 'textarea' && (
                <textarea
                    value={value || ''}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={prop.placeholder}
                    rows={4}
                    className={baseInputClass + " resize-none"}
                />
            )}

            {prop.type === 'number' && (
                <input
                    type="number"
                    value={value ?? prop.default ?? 0}
                    onChange={(e) => onChange(Number(e.target.value))}
                    className={baseInputClass}
                />
            )}

            {prop.type === 'select' && (
                <select
                    value={value || ''}
                    onChange={(e) => onChange(e.target.value)}
                    className={baseInputClass}
                >
                    {prop.options?.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
            )}

            {prop.type === 'color' && (
                <div className="flex gap-2">
                    <input
                        type="color"
                        value={value || prop.default || '#000000'}
                        onChange={(e) => onChange(e.target.value)}
                        className="w-12 h-10 rounded-lg border border-slate-200 cursor-pointer"
                    />
                    <input
                        type="text"
                        value={value || ''}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder={prop.default || '#000000'}
                        className={baseInputClass + " flex-1"}
                    />
                </div>
            )}

            {prop.type === 'boolean' && (
                <label className="flex items-center gap-3 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={value ?? prop.default ?? false}
                        onChange={(e) => onChange(e.target.checked)}
                        className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-sm text-slate-700">Enabled</span>
                </label>
            )}

            {prop.type === 'image' && (
                <div className="space-y-2">
                    {value && (
                        <div className="relative aspect-video bg-slate-100 rounded-lg overflow-hidden">
                            <img
                                src={value}
                                alt=""
                                className="w-full h-full object-cover"
                            />
                            <button
                                onClick={() => onChange('')}
                                className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full text-xs hover:bg-red-600"
                            >
                                ✕
                            </button>
                        </div>
                    )}
                    <input
                        type="text"
                        value={value || ''}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder="Image URL or upload..."
                        className={baseInputClass}
                    />
                </div>
            )}

            {prop.type === 'url' && (
                <input
                    type="url"
                    value={value || ''}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={prop.placeholder || 'https://...'}
                    className={baseInputClass}
                />
            )}
        </div>
    );
}
