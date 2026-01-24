"use client";

import { useState } from 'react';
import { ELEMENT_LIBRARY, getAllCategories, getElementsByCategory, getCategoryLabel, ElementDefinition } from '@/lib/page-builder/element-library';
import { useBuilderStore } from '@/lib/page-builder/builder-store';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';

interface DraggableElementProps {
    element: ElementDefinition;
}

function DraggableElement({ element }: DraggableElementProps) {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: `palette-${element.type}`,
        data: {
            type: element.type,
            fromPalette: true,
        },
    });

    const style = {
        transform: CSS.Translate.toString(transform),
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...listeners}
            {...attributes}
            className={`
                flex items-center gap-3 p-3 bg-white border-2 border-slate-100 rounded-xl
                hover:border-indigo-200 hover:bg-indigo-50/50 cursor-grab active:cursor-grabbing
                transition-all group select-none
                ${isDragging ? 'ring-2 ring-indigo-500 shadow-lg' : ''}
            `}
        >
            <span className="text-xl w-8 h-8 flex items-center justify-center bg-slate-100 rounded-lg group-hover:bg-indigo-100 transition-colors">
                {element.icon}
            </span>
            <span className="text-sm font-semibold text-slate-700 group-hover:text-indigo-700">
                {element.label}
            </span>
        </div>
    );
}

interface ElementPaletteProps {
    onQuickAdd?: (type: string) => void;
}

export default function ElementPalette({ onQuickAdd }: ElementPaletteProps) {
    const [expandedCategory, setExpandedCategory] = useState<string | null>('layout');
    const [searchQuery, setSearchQuery] = useState('');

    const categories = getAllCategories();

    // Filter elements by search query
    const filteredElements = searchQuery
        ? Object.values(ELEMENT_LIBRARY).filter(el =>
            el.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
            el.type.toLowerCase().includes(searchQuery.toLowerCase())
        )
        : null;

    return (
        <div className="h-full flex flex-col bg-slate-50/50">
            {/* Header */}
            <div className="p-4 border-b border-slate-200 bg-white">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">
                    Elements
                </h3>
                <input
                    type="text"
                    placeholder="Search elements..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-100 border-0 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
            </div>

            {/* Element Categories */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {searchQuery && filteredElements ? (
                    // Search Results
                    <div className="space-y-2">
                        <p className="text-xs text-slate-400 font-medium px-1">
                            {filteredElements.length} results
                        </p>
                        {filteredElements.map((element) => (
                            <DraggableElement key={element.type} element={element} />
                        ))}
                        {filteredElements.length === 0 && (
                            <p className="text-sm text-slate-400 text-center py-8">
                                No elements found
                            </p>
                        )}
                    </div>
                ) : (
                    // Category Accordions
                    categories.map((category) => {
                        const elements = getElementsByCategory(category);
                        const isExpanded = expandedCategory === category;

                        return (
                            <div key={category} className="bg-white rounded-xl border border-slate-100 overflow-hidden">
                                <button
                                    onClick={() => setExpandedCategory(isExpanded ? null : category)}
                                    className="w-full flex items-center justify-between p-3 hover:bg-slate-50 transition-colors"
                                >
                                    <span className="text-sm font-bold text-slate-700">
                                        {getCategoryLabel(category)}
                                    </span>
                                    <span className={`text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
                                        ▼
                                    </span>
                                </button>

                                {isExpanded && (
                                    <div className="p-2 pt-0 space-y-2">
                                        {elements.map((element) => (
                                            <DraggableElement key={element.type} element={element} />
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>

            {/* Quick Actions */}
            <div className="p-3 border-t border-slate-200 bg-white">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Quick Add
                </p>
                <div className="flex gap-2">
                    {['section', 'heading', 'paragraph', 'button'].map((type) => {
                        const el = ELEMENT_LIBRARY[type];
                        return (
                            <button
                                key={type}
                                onClick={() => onQuickAdd?.(type)}
                                className="flex-1 py-2 bg-slate-100 hover:bg-indigo-100 rounded-lg text-lg transition-colors"
                                title={el.label}
                            >
                                {el.icon}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
