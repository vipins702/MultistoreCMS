"use client";

import { useState, useEffect, useCallback } from 'react';
import { DndContext, DragOverlay, closestCenter, PointerSensor, useSensor, useSensors, DragStartEvent, DragEndEvent, DragOverEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { useBuilderStore } from '@/lib/page-builder/builder-store';
import { createNewElement, BuilderElement, ELEMENT_LIBRARY } from '@/lib/page-builder/element-library';
import ElementPalette from './ElementPalette';
import Canvas from './Canvas';
import PropertyInspector from './PropertyInspector';

interface DndBuilderProps {
    initialElements?: BuilderElement[];
    onSave?: (elements: BuilderElement[]) => void;
    pageId?: string;
}

export default function DndBuilder({ initialElements = [], onSave, pageId }: DndBuilderProps) {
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

    // Load initial elements
    useEffect(() => {
        if (initialElements.length > 0) {
            setElements(initialElements);
        }
    }, []);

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

        // Adding new element from palette
        if (activeData?.fromPalette) {
            const type = activeData.type;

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
                        <ElementPalette onQuickAdd={handleQuickAdd} />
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

            {/* Drag Overlay */}
            <DragOverlay>
                {activeId && (
                    <div className="px-4 py-3 bg-white border-2 border-indigo-400 rounded-lg shadow-xl flex items-center gap-2">
                        {activeId.startsWith('palette-') ? (
                            <>
                                <span className="text-xl">
                                    {ELEMENT_LIBRARY[activeId.replace('palette-', '')]?.icon}
                                </span>
                                <span className="font-semibold text-sm text-slate-700">
                                    {ELEMENT_LIBRARY[activeId.replace('palette-', '')]?.label}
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
