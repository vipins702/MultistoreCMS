"use client";

import { useBuilderStore } from '@/lib/page-builder/builder-store';
import { BuilderElement, ELEMENT_LIBRARY } from '@/lib/page-builder/element-library';
import { useDroppable, useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { useSortable, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import * as Icons from 'lucide-react';

interface CanvasProps {
    isDragActive?: boolean;
}

export default function Canvas({ isDragActive }: CanvasProps) {
    const { elements, selectedId, selectElement, hoveredId, setHoveredId } = useBuilderStore();

    const { setNodeRef, isOver } = useDroppable({
        id: 'canvas-root',
        data: {
            isCanvas: true,
            parentId: null,
        },
    });

    return (
        <div
            ref={setNodeRef}
            className={`
                min-h-full p-6 transition-colors
                ${isOver ? 'bg-indigo-50' : 'bg-slate-100'}
                ${isDragActive ? 'ring-2 ring-inset ring-indigo-300 ring-dashed' : ''}
            `}
            onClick={(e) => {
                // Deselect when clicking empty canvas
                if (e.target === e.currentTarget) {
                    selectElement(null);
                }
            }}
        >
            {elements.length === 0 ? (
                <div className="h-96 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-2xl bg-white/50">
                    <div className="text-5xl mb-4 grayscale opacity-50">📦</div>
                    <h3 className="text-lg font-bold text-slate-500 mb-2">Empty Canvas</h3>
                    <p className="text-sm text-slate-400 text-center max-w-xs">
                        Drag elements from the left panel and drop them here to start building your page
                    </p>
                </div>
            ) : (
                <SortableContext items={elements.map(e => e.id)} strategy={verticalListSortingStrategy}>
                    <div className="space-y-3">
                        {elements.map((element, index) => (
                            <CanvasElement
                                key={element.id}
                                element={element}
                                depth={0}
                            />
                        ))}
                    </div>
                </SortableContext>
            )}
        </div>
    );
}

interface CanvasElementProps {
    element: BuilderElement;
    depth: number;
}

function CanvasElement({ element, depth }: CanvasElementProps) {
    const { selectedId, selectElement, hoveredId, setHoveredId } = useBuilderStore();
    const definition = ELEMENT_LIBRARY[element.type];
    const isSelected = selectedId === element.id;
    const isHovered = hoveredId === element.id;

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id: element.id,
        data: {
            type: element.type,
            element,
            fromPalette: false,
        },
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    // Droppable for container elements
    const { setNodeRef: setDropRef, isOver } = useDroppable({
        id: `drop-${element.id}`,
        data: {
            parentId: element.id,
            canHaveChildren: definition?.canHaveChildren,
        },
        disabled: !definition?.canHaveChildren,
    });

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`
                relative group rounded-lg transition-all
                ${isSelected ? 'ring-2 ring-indigo-500' : ''}
                ${isHovered && !isSelected ? 'ring-2 ring-indigo-300' : ''}
                ${isDragging ? 'z-50' : ''}
            `}
            onClick={(e) => {
                e.stopPropagation();
                selectElement(element.id);
            }}
            onMouseEnter={() => setHoveredId(element.id)}
            onMouseLeave={() => setHoveredId(null)}
        >
            {/* Element Label */}
            <div
                className={`
                    absolute -top-6 left-0 px-2 py-0.5 rounded text-xs font-semibold
                    transition-opacity z-10
                    ${isSelected || isHovered ? 'opacity-100' : 'opacity-0'}
                    ${isSelected ? 'bg-indigo-500 text-white' : 'bg-slate-700 text-white'}
                `}
            >
                {definition?.icon} {definition?.label}
            </div>

            {/* Drag Handle */}
            <div
                {...attributes}
                {...listeners}
                className={`
                    absolute -left-8 top-1/2 -translate-y-1/2 w-6 h-8 
                    flex items-center justify-center cursor-grab active:cursor-grabbing
                    bg-slate-200 hover:bg-indigo-500 hover:text-white rounded-l
                    transition-all opacity-0 group-hover:opacity-100
                `}
            >
                ⋮⋮
            </div>

            {/* Element Content Preview */}
            <div
                ref={definition?.canHaveChildren ? setDropRef : undefined}
                className={`
                    bg-white border-2 rounded-lg p-4 
                    ${definition?.canHaveChildren ? 'min-h-[80px]' : ''}
                    ${isOver ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200'}
                    ${isSelected ? 'border-indigo-300' : ''}
                `}
            >
                <ElementPreview element={element} />

                {/* Children */}
                {definition?.canHaveChildren && element.children.length > 0 && (
                    <SortableContext items={element.children.map(e => e.id)} strategy={verticalListSortingStrategy}>
                        <div className="mt-4 space-y-3 pl-4 border-l-2 border-slate-200">
                            {element.children.map((child) => (
                                <CanvasElement
                                    key={child.id}
                                    element={child}
                                    depth={depth + 1}
                                />
                            ))}
                        </div>
                    </SortableContext>
                )}

                {/* Empty children placeholder */}
                {definition?.canHaveChildren && element.children.length === 0 && (
                    <div className="mt-2 p-4 border-2 border-dashed border-slate-200 rounded-lg text-center">
                        <p className="text-xs text-slate-400">
                            Drop elements here
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}

interface ElementPreviewProps {
    element: BuilderElement;
}

function ElementPreview({ element }: ElementPreviewProps) {
    const { type, props } = element;

    switch (type) {
        case 'heading':
            const headingStyle = {
                fontSize: props.level === 'h1' ? '2rem' : props.level === 'h3' ? '1.25rem' : '1.5rem'
            };
            const headingClass = `font-bold ${props.align === 'center' ? 'text-center' : props.align === 'right' ? 'text-right' : 'text-left'}`;

            if (props.level === 'h1') {
                return <h1 className={headingClass} style={headingStyle}>{props.text || 'Heading'}</h1>;
            } else if (props.level === 'h3') {
                return <h3 className={headingClass} style={headingStyle}>{props.text || 'Heading'}</h3>;
            } else if (props.level === 'h4') {
                return <h4 className={headingClass} style={headingStyle}>{props.text || 'Heading'}</h4>;
            }
            return <h2 className={headingClass} style={headingStyle}>{props.text || 'Heading'}</h2>;

        case 'paragraph':
            return (
                <p className={`text-slate-600 ${props.align === 'center' ? 'text-center' : props.align === 'right' ? 'text-right' : ''}`}>
                    {props.text || 'Paragraph text...'}
                </p>
            );

        case 'button':
            const buttonClasses = {
                primary: 'bg-indigo-600 text-white hover:bg-indigo-700',
                secondary: 'bg-slate-200 text-slate-800 hover:bg-slate-300',
                outline: 'border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50',
                ghost: 'text-indigo-600 hover:bg-indigo-50',
            };
            const sizeClasses = {
                small: 'px-3 py-1.5 text-sm',
                medium: 'px-5 py-2.5',
                large: 'px-7 py-3.5 text-lg',
            };
            return (
                <button
                    className={`
                        rounded-lg font-semibold transition-colors pointer-events-none
                        ${buttonClasses[props.variant as keyof typeof buttonClasses] || buttonClasses.primary}
                        ${sizeClasses[props.size as keyof typeof sizeClasses] || sizeClasses.medium}
                        ${props.fullWidth ? 'w-full' : ''}
                    `}
                >
                    {props.text || 'Button'}
                </button>
            );

        case 'image':
            return (
                <div className="aspect-video bg-slate-100 rounded-lg overflow-hidden">
                    {props.src ? (
                        <img src={props.src} alt={props.alt || ''} className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                            🖼️ Image
                        </div>
                    )}
                </div>
            );

        case 'spacer':
            return (
                <div
                    className="bg-slate-100 border-2 border-dashed border-slate-300 rounded flex items-center justify-center text-slate-400 text-xs"
                    style={{ height: props.height || 48 }}
                >
                    Spacer ({props.height}px)
                </div>
            );

        case 'divider':
            return (
                <hr
                    className="my-2"
                    style={{
                        borderStyle: props.style || 'solid',
                        borderColor: props.color || '#e5e7eb'
                    }}
                />
            );

        case 'columns':
            return (
                <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${props.columns || 2}, 1fr)` }}>
                    {Array.from({ length: Number(props.columns || 2) }).map((_, i) => (
                        <div key={i} className="h-12 border border-dashed border-slate-200 rounded-lg flex items-center justify-center text-[10px] text-slate-300">
                            Column {i + 1}
                        </div>
                    ))}
                </div>
            );

        case 'accordion':
            return (
                <div className="border border-slate-200 rounded-lg overflow-hidden group/accordion">
                    <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-700">{props.title || 'Accordion Title'}</span>
                        <span className="text-slate-400 opacity-50">▼</span>
                    </div>
                    <div className="p-4 text-xs text-slate-400 italic">
                        Accordion content area
                    </div>
                </div>
            );

        case 'tabs':
            const tabList = (props.tabs || 'Tab 1, Tab 2, Tab 3').split(',').map((t: string) => t.trim());
            return (
                <div className="space-y-3">
                    <div className="flex gap-1 border-b border-slate-200">
                        {tabList.map((tab: string, i: number) => (
                            <div key={i} className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-widest border-b-2 ${i === 0 ? 'border-indigo-500 text-indigo-600 bg-indigo-50/50' : 'border-transparent text-slate-400'}`}>
                                {tab}
                            </div>
                        ))}
                    </div>
                    <div className="p-4 bg-slate-50/50 rounded-lg text-xs text-slate-400 italic">
                        Tab content area ({tabList[0]})
                    </div>
                </div>
            );

        case 'carousel':
            return (
                <div className="relative aspect-video bg-slate-100 rounded-xl overflow-hidden flex items-center justify-center border-2 border-slate-200">
                    <div className="absolute inset-0 flex items-center justify-between px-4">
                        <div className="w-8 h-8 rounded-full bg-white/50 backdrop-blur-sm flex items-center justify-center text-slate-400">◀</div>
                        <div className="w-8 h-8 rounded-full bg-white/50 backdrop-blur-sm flex items-center justify-center text-slate-400">▶</div>
                    </div>
                    <div className="text-center group-hover:scale-110 transition-transform">
                        <span className="text-4xl block mb-2">🎞️</span>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Image Carousel</p>
                    </div>
                </div>
            );

        case 'section':
            return (
                <div className="py-2 border-y-2 border-indigo-100/50 flex items-center justify-center gap-2">
                    <span className="text-lg opacity-30">▭</span>
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">Full Width Section Boundary</span>
                </div>
            );

        case 'container':
            return (
                <div className="p-2 border-2 border-indigo-100/50 rounded-xl flex items-center justify-center gap-2">
                    <span className="text-lg opacity-30">📦</span>
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">Container Wrapper</span>
                </div>
            );

        case 'spacer':
            return (
                <div
                    className="bg-indigo-50/30 border-2 border-dashed border-indigo-200/50 rounded-xl flex items-center justify-center text-indigo-300 text-[10px] font-black uppercase tracking-widest"
                    style={{ height: props.height || 48 }}
                >
                    <Icons.ArrowUpDown size={12} className="mr-2" />
                    Spacer ({props.height}px)
                </div>
            );

        case 'video':
            return (
                <div className="aspect-video bg-slate-900 rounded-xl overflow-hidden flex items-center justify-center relative group/video">
                    <div className="absolute inset-0 bg-indigo-600/20 opacity-0 group-hover/video:opacity-100 transition-opacity" />
                    <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white scale-100 group-hover/video:scale-110 transition-transform shadow-xl">
                        <Icons.Play size={24} fill="currentColor" />
                    </div>
                </div>
            );

        default:
            return (
                <div className="p-4 bg-slate-50 rounded-lg text-xs font-bold text-slate-400 uppercase tracking-widest border border-slate-100 flex items-center gap-2">
                    <span>{ELEMENT_LIBRARY[type]?.icon || '❓'}</span>
                    <span>{type} Preview (Pending)</span>
                </div>
            );

    }
}
