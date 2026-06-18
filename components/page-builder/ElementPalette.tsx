"use client";

import { useState } from 'react';
import { ELEMENT_LIBRARY, getAllCategories, getElementsByCategory, getCategoryLabel, ElementDefinition } from '@/lib/page-builder/element-library';
import { useBuilderStore } from '@/lib/page-builder/builder-store';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';

import {
    Box,
    Layers,
    Columns,
    ArrowUpDown,
    Type,
    AlignLeft,
    Image,
    Video,
    MousePointer2,
    Minus,
    Grid,
    GalleryHorizontal,
    FileText,
    TextCursorInput,
    AlignJustify,
    List,
    CheckSquare,
    ChevronDownSquare,
    Tally2
} from 'lucide-react';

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

    // Use definition icon (emojis) as fallback if Lucide icon not found
    const getIcon = () => {
        const iconMap: Record<string, React.ReactNode> = {
            'container': <Box size={16} />,
            'section': <Layers size={16} />,
            'columns': <Columns size={16} />,
            'spacer': <ArrowUpDown size={16} />,
            'heading': <Type size={16} />,
            'paragraph': <AlignLeft size={16} />,
            'image': <Image size={16} />,
            'video': <Video size={16} />,
            'button': <MousePointer2 size={16} />,
            'divider': <Minus size={16} />,
            'product-grid': <Grid size={16} />,
            'product-slider': <GalleryHorizontal size={16} />,
            'form': <FileText size={16} />,
            'input': <TextCursorInput size={16} />,
            'textarea': <AlignJustify size={16} />,
            'select': <List size={16} />,
            'checkbox': <CheckSquare size={16} />,
            'accordion': <ChevronDownSquare size={16} />,
            'tabs': <Tally2 size={16} />,
        };

        return iconMap[element.type] || <span className="text-sm">{element.icon}</span>;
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
                ${isDragging ? 'ring-2 ring-indigo-500 shadow-xl z-50' : ''}
            `}
        >
            <span className="w-8 h-8 flex items-center justify-center bg-slate-100 rounded-lg group-hover:bg-indigo-100 text-slate-600 group-hover:text-indigo-600 transition-colors">
                {getIcon()}
            </span>
            <span className="text-xs font-black text-slate-600 uppercase tracking-widest group-hover:text-indigo-700">
                {element.label}
            </span>
        </div>
    );
}


interface ElementPaletteProps {
    onQuickAdd?: (type: string) => void;
    templates?: any[];
    templatesLoading?: boolean;
}

function DraggableTemplate({ template }: { template: any }) {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: `palette-template-${template.id}`,
        data: {
            type: 'template',
            templateData: template,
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
                flex items-center gap-3 p-3 bg-indigo-50/30 border-2 border-indigo-100/50 rounded-xl
                hover:border-indigo-400 hover:bg-indigo-50 cursor-grab active:cursor-grabbing
                transition-all group select-none relative overflow-hidden
                ${isDragging ? 'ring-2 ring-indigo-500 shadow-xl z-50' : ''}
            `}
        >
            <div className="absolute top-0 right-0 w-8 h-8 bg-indigo-500/5 rounded-full -mr-4 -mt-4" />
            <span className="w-8 h-8 flex items-center justify-center bg-white rounded-lg group-hover:bg-indigo-600 text-indigo-500 group-hover:text-white transition-all shadow-sm">
                💎
            </span>
            <div className="flex-1 min-w-0">
                <p className="text-[10px] font-black text-slate-800 uppercase tracking-widest truncate group-hover:text-indigo-700">
                    {template.name}
                </p>
                <p className="text-[8px] text-slate-400 font-bold uppercase tracking-tighter truncate">
                    {template.category} block
                </p>
            </div>
        </div>
    );
}

export default function ElementPalette({ onQuickAdd, templates = [], templatesLoading = false }: ElementPaletteProps) {
    const [expandedCategory, setExpandedCategory] = useState<string | null>('templates');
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
                    <>
                        {/* Templates Category first if any */}
                        <div className="bg-indigo-500/5 rounded-xl border border-indigo-100 overflow-hidden mb-4">
                            <button
                                onClick={() => setExpandedCategory(expandedCategory === 'templates' ? null : 'templates')}
                                className="w-full flex items-center justify-between p-3 hover:bg-indigo-500/10 transition-colors"
                            >
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-black text-indigo-600 uppercase tracking-widest italic">💎 Templates</span>
                                    {templatesLoading && <div className="w-3 h-3 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />}
                                </div>
                                <span className={`text-indigo-400 transition-transform ${expandedCategory === 'templates' ? 'rotate-180' : ''}`}>
                                    ▼
                                </span>
                            </button>

                            {expandedCategory === 'templates' && (
                                <div className="p-3 pt-0 space-y-2">
                                    {templates.length > 0 ? (
                                        templates.map((t) => (
                                            <DraggableTemplate key={t.id} template={t} />
                                        ))
                                    ) : (
                                        <p className="text-[10px] text-indigo-400 text-center py-4 font-bold uppercase tracking-widest opacity-60">
                                            {templatesLoading ? 'Loading patterns...' : 'No templates found'}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>

                        {categories.map((category) => {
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
                        })}
                    </>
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
