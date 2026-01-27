"use client";

import { useState, useEffect, useCallback } from 'react';
import { DndContext, DragOverlay, closestCenter, PointerSensor, useSensor, useSensors, DragStartEvent, DragEndEvent, DragOverEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { useBuilderStore } from '@/lib/page-builder/builder-store';
import { createNewElement, BuilderElement, ELEMENT_LIBRARY } from '@/lib/page-builder/element-library';
import { useTenant } from '@/contexts/TenantContext';
import { showToast } from '@/components/ToastProvider';
import ElementPalette from './ElementPalette';
import Canvas from './Canvas';
import PropertyInspector from './PropertyInspector';

interface DndBuilderProps {
    initialElements?: BuilderElement[];
    onSave?: (elements: BuilderElement[]) => void;
    pageId?: string;
    pageName?: string;
    availablePages?: { id: string; title: string; slug: string }[];
    onPageChange?: (pageId: string) => void;
}

export default function DndBuilder({ initialElements = [], onSave, pageId, pageName, availablePages = [], onPageChange }: DndBuilderProps) {
    const { selectedTenantId } = useTenant();
    const {
        elements,
        setElements,
        addElement,
        moveElement,
        undo,
        redo,
        history,
        historyIndex,
        pasteElement,
        clipboard,
        selectedId,
    } = useBuilderStore();

    const [activeId, setActiveId] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // Onboarding Tour State
    const [showGuide, setShowGuide] = useState(false);
    const [guideStep, setGuideStep] = useState(0);

    const [templates, setTemplates] = useState<any[]>([]);
    const [templatesLoading, setTemplatesLoading] = useState(false);

    // Fetch templates
    useEffect(() => {
        const loadTemplates = async () => {
            try {
                setTemplatesLoading(true);
                // Even without a specific tenant, we can fetch system templates
                const queryParam = selectedTenantId ? `?tenantId=${selectedTenantId}` : '';
                const res = await fetch(`/api/templates${queryParam}`);
                if (res.ok) {
                    const data = await res.json();
                    setTemplates(data.templates || []);
                }
            } catch (err) {
                console.error('Failed to load templates into builder');
            } finally {
                setTemplatesLoading(false);
            }
        };
        loadTemplates();
    }, [selectedTenantId, pageId]);

    // Show guide automatically for empty pages
    useEffect(() => {
        if (elements.length === 0 && !initialElements.length) {
            const timer = setTimeout(() => setShowGuide(true), 1500);
            return () => clearTimeout(timer);
        }
    }, [elements.length, initialElements.length]);

    // Load initial elements - reset when page changes
    // Use JSON.stringify for stable dependency comparison
    const initialElementsKey = JSON.stringify(initialElements);
    useEffect(() => {
        // When pageId or initialElements change, reset the builder
        setElements(initialElements.length > 0 ? initialElements : []);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pageId, initialElementsKey]);

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key.toLowerCase()) {
                    case 'z':
                        if (e.shiftKey) {
                            e.preventDefault();
                            redo();
                        } else {
                            e.preventDefault();
                            undo();
                        }
                        break;
                    case 'y':
                        e.preventDefault();
                        redo();
                        break;
                    case 's':
                        e.preventDefault();
                        handleSave();
                        break;
                    case 'v':
                        if (clipboard) {
                            e.preventDefault();
                            pasteElement(selectedId || undefined);
                        }
                        break;
                }
            }

            // Delete selected element
            if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
                // Don't delete if editing text input
                if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
                    return;
                }
                e.preventDefault();
                useBuilderStore.getState().removeElement(selectedId);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [undo, redo, clipboard, selectedId, pasteElement]);

    // DnD Sensors
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        })
    );

    // Handle drag start
    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string);
        setIsDragging(true);
    };

    // Handle drag end
    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveId(null);
        setIsDragging(false);

        if (!over) return;

        const activeData = active.data.current;
        const overData = over.data.current;

        // Adding new element/template from palette
        if (activeData?.fromPalette) {
            const { type, templateData } = activeData;

            if (type === 'template' && templateData) {
                // Handle Template Drop
                try {
                    const content = typeof templateData.content === 'string'
                        ? JSON.parse(templateData.content)
                        : templateData.content;

                    const templateElements = content.elements || [];

                    if (overData?.isCanvas || over.id === 'canvas-root') {
                        useBuilderStore.getState().addTemplate(templateElements);
                    } else if (overData?.parentId && overData?.canHaveChildren) {
                        useBuilderStore.getState().addTemplate(templateElements, overData.parentId);
                    } else {
                        const overId = over.id as string;
                        const overIndex = elements.findIndex(el => el.id === overId);
                        useBuilderStore.getState().addTemplate(templateElements, undefined, overIndex + 1);
                    }
                    showToast('success', `Added ${templateData.name} block`);
                } catch (e) {
                    showToast('error', 'Failed to parse template content');
                }
                return;
            }

            // Existing single element logic
            if (overData?.isCanvas) {
                // Drop on canvas root
                addElement(type);
            } else if (overData?.parentId && overData?.canHaveChildren) {
                // Drop inside a container
                addElement(type, overData.parentId);
            } else if (over.id === 'canvas-root') {
                addElement(type);
            } else {
                // Drop on another element - add after it
                const overId = over.id as string;
                const overIndex = elements.findIndex(el => el.id === overId);
                if (overIndex !== -1) {
                    addElement(type, undefined, overIndex + 1);
                } else {
                    addElement(type);
                }
            }
            return;
        }

        // Moving existing element
        if (!activeData?.fromPalette && active.id !== over.id) {
            const oldIndex = elements.findIndex(el => el.id === active.id);
            const newIndex = elements.findIndex(el => el.id === over.id);

            if (oldIndex !== -1 && newIndex !== -1) {
                const newElements = arrayMove(elements, oldIndex, newIndex);
                setElements(newElements);
            }
        }
    };

    // Save handler
    const handleSave = useCallback(async () => {
        if (!onSave) return;

        setIsSaving(true);
        try {
            await onSave(elements);
        } finally {
            setIsSaving(false);
        }
    }, [elements, onSave]);

    // Quick add handler
    const handleQuickAdd = (type: string) => {
        addElement(type);
    };

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
        >
            <div className="h-screen flex flex-col bg-slate-100">
                {/* Toolbar */}
                <div className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 shrink-0">
                    <div className="flex items-center gap-4">
                        <h1 className="text-lg font-bold text-slate-900">Page Builder</h1>
                        <div className="h-6 w-px bg-slate-200" />

                        {/* Page Selection Dropdown */}
                        {availablePages.length > 0 && (
                            <select
                                value={pageId || ''}
                                onChange={(e) => onPageChange?.(e.target.value)}
                                className="px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 max-w-[200px] truncate"
                            >
                                <option value="" disabled>Select Page...</option>
                                {availablePages.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.title} (/{p.slug})
                                    </option>
                                ))}
                            </select>
                        )}

                        {pageName && (
                            <span className="text-sm font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                                📄 {pageName}
                            </span>
                        )}

                        <div className="flex items-center gap-2 text-sm text-slate-500">
                            <span>{elements.length} elements</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {/* Undo/Redo */}
                        <div className="flex items-center bg-slate-100 rounded-lg p-1">
                            <button
                                onClick={undo}
                                disabled={historyIndex <= 0}
                                className="p-2 hover:bg-white rounded-md disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                title="Undo (Ctrl+Z)"
                            >
                                ↩️
                            </button>
                            <button
                                onClick={redo}
                                disabled={historyIndex >= history.length - 1}
                                className="p-2 hover:bg-white rounded-md disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                title="Redo (Ctrl+Y)"
                            >
                                ↪️
                            </button>
                        </div>

                        <div className="h-6 w-px bg-slate-200" />

                        {/* Save Button */}
                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="px-4 py-2 bg-indigo-600 text-white font-semibold text-sm rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors flex items-center gap-2"
                        >
                            {isSaving ? (
                                <>
                                    <span className="animate-spin">⏳</span>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    💾 Save
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 flex overflow-hidden">
                    {/* Left Panel - Element Palette */}
                    <div className="w-72 border-r border-slate-200 bg-white overflow-hidden">
                        <ElementPalette
                            onQuickAdd={handleQuickAdd}
                            templates={templates}
                            templatesLoading={templatesLoading}
                        />
                    </div>

                    {/* Center - Canvas */}
                    <div className="flex-1 overflow-auto">
                        <Canvas isDragActive={isDragging} />
                    </div>

                    {/* Right Panel - Property Inspector */}
                    <div className="w-80 border-l border-slate-200 bg-white overflow-hidden">
                        <PropertyInspector />
                    </div>
                </div>

                {/* Keyboard Shortcuts Hint */}
                <div className="h-8 bg-slate-800 text-slate-400 text-xs flex items-center justify-center gap-6">
                    <span><kbd className="px-1 bg-slate-700 rounded">Ctrl+Z</kbd> Undo</span>
                    <span><kbd className="px-1 bg-slate-700 rounded">Ctrl+Y</kbd> Redo</span>
                    <span><kbd className="px-1 bg-slate-700 rounded">Ctrl+S</kbd> Save</span>
                    <span><kbd className="px-1 bg-slate-700 rounded">Delete</kbd> Remove</span>
                    <span><kbd className="px-1 bg-slate-700 rounded">Ctrl+V</kbd> Paste</span>
                </div>
            </div>

            {/* Onboarding Guide Overlay */}
            {showGuide && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 pointer-events-none">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm pointer-events-auto" onClick={() => setShowGuide(false)} />

                    <div className="relative w-full max-w-md bg-white rounded-[3rem] p-10 shadow-2xl pointer-events-auto animate-in zoom-in-95 duration-500 border border-slate-100">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-3">
                                <span className="text-2xl">💡</span>
                                <h3 className="text-xl font-black text-slate-900 tracking-tighter">Architect Guide</h3>
                            </div>
                            <span className="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-400">Step {guideStep + 1}/3</span>
                        </div>

                        <div className="space-y-6">
                            {guideStep === 0 && (
                                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-3xl mb-4">🧱</div>
                                    <p className="text-slate-900 font-900 text-lg leading-tight tracking-tight">The Registry of Elements</p>
                                    <p className="text-slate-500 text-sm font-medium leading-relaxed">
                                        On your <b>left</b>, you have the Element Palette. Simply <b>drag any component</b> (Hero, Text, Grid) and drop it onto the center canvas to begin.
                                    </p>
                                </div>
                            )}

                            {guideStep === 1 && (
                                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center text-3xl mb-4">🎨</div>
                                    <p className="text-slate-900 font-900 text-lg leading-tight tracking-tight">Styling Your Vision</p>
                                    <p className="text-slate-500 text-sm font-medium leading-relaxed">
                                        Once an element is on the canvas, <b>click it</b>. The Inspector on the <b>right</b> will light up, allowing you to change colors, text, and spacing.
                                    </p>
                                </div>
                            )}

                            {guideStep === 2 && (
                                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center text-3xl mb-4">🚀</div>
                                    <p className="text-slate-900 font-900 text-lg leading-tight tracking-tight">Persistence is Key</p>
                                    <p className="text-slate-500 text-sm font-medium leading-relaxed">
                                        Use <kbd className="px-1.5 py-0.5 bg-slate-100 rounded border border-slate-200">Ctrl+S</kbd> to save your progress. You can undo any mistakes with the history controls in the top bar.
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-4 mt-12">
                            {guideStep < 2 ? (
                                <>
                                    <button onClick={() => setShowGuide(false)} className="px-6 py-4 text-slate-400 font-black text-[10px] uppercase tracking-widest hover:text-slate-600 transition-all">Skip Guide</button>
                                    <button onClick={() => setGuideStep(s => s + 1)} className="flex-1 py-4 bg-slate-900 text-white font-black rounded-2xl text-[10px] uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-xl shadow-indigo-100">Next Concept →</button>
                                </>
                            ) : (
                                <button onClick={() => setShowGuide(false)} className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl text-[10px] uppercase tracking-widest hover:bg-slate-900 transition-all shadow-2xl shadow-indigo-100">Initialize Building 🧱</button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Drag Overlay */}
            <DragOverlay>
                {activeId && (
                    <div className="px-4 py-3 bg-white border-2 border-indigo-400 rounded-lg shadow-xl flex items-center gap-2">
                        {activeId.startsWith('palette-') ? (
                            <>
                                <span className="text-xl">
                                    {activeId === 'palette-template'
                                        ? '💎'
                                        : ELEMENT_LIBRARY[activeId.replace('palette-', '')]?.icon
                                    }
                                </span>
                                <span className="font-semibold text-sm text-slate-700">
                                    {activeId === 'palette-template'
                                        ? 'Template Block'
                                        : ELEMENT_LIBRARY[activeId.replace('palette-', '')]?.label
                                    }
                                </span>
                            </>
                        ) : (
                            <span className="font-semibold text-sm text-slate-700">
                                Moving element...
                            </span>
                        )}
                    </div>
                )}
            </DragOverlay>
        </DndContext>
    );
}
