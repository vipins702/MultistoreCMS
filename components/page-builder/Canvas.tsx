"use client";

import { useBuilderStore } from '@/lib/page-builder/builder-store';
import { BuilderElement, ELEMENT_LIBRARY } from '@/lib/page-builder/element-library';
import { useDroppable, useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { useSortable, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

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

        case 'section':
        case 'container':
        case 'columns':
            return (
                <div className="text-xs text-slate-400 font-medium">
                    {ELEMENT_LIBRARY[type]?.icon} {ELEMENT_LIBRARY[type]?.label}
                </div>
            );

        case 'form':
            return (
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <p className="text-sm font-semibold text-slate-700 mb-2">📝 Form: {props.formId}</p>
                    <p className="text-xs text-slate-500">Drop form fields inside</p>
                </div>
            );

        case 'input':
            return (
                <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700">{props.label || 'Label'}</label>
                    <input
                        type={props.type || 'text'}
                        placeholder={props.placeholder || 'Enter value...'}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg pointer-events-none"
                        readOnly
                    />
                </div>
            );

        case 'textarea':
            return (
                <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700">{props.label || 'Label'}</label>
                    <textarea
                        placeholder={props.placeholder || 'Enter text...'}
                        rows={props.rows || 4}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg pointer-events-none resize-none"
                        readOnly
                    />
                </div>
            );

        case 'select':
            return (
                <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700">{props.label || 'Label'}</label>
                    <select className="w-full px-3 py-2 border border-slate-300 rounded-lg pointer-events-none">
                        <option>Select...</option>
                    </select>
                </div>
            );

        case 'checkbox':
            return (
                <label className="flex items-center gap-2">
                    <input type="checkbox" className="w-4 h-4 rounded pointer-events-none" disabled />
                    <span className="text-sm text-slate-700">{props.label || 'Checkbox'}</span>
                </label>
            );

        case 'product-grid':
            return (
                <div className="p-4 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-lg border border-indigo-200">
                    <p className="text-sm font-semibold text-indigo-700">🛍️ Product Grid</p>
                    <p className="text-xs text-indigo-600 mt-1">
                        {props.limit} products • {props.columns} columns
                    </p>
                </div>
            );

        case 'product-slider':
            return (
                <div className="p-4 bg-gradient-to-br from-pink-50 to-purple-50 rounded-lg border border-purple-200">
                    <p className="text-sm font-semibold text-purple-700">◀ ▶ Product Slider</p>
                    <p className="text-xs text-purple-600 mt-1">{props.limit} products</p>
                </div>
            );

        case 'video':
            return (
                <div className="aspect-video bg-slate-900 rounded-lg flex items-center justify-center">
                    <span className="text-4xl">▶️</span>
                </div>
            );

        default:
            return (
                <div className="p-4 bg-slate-50 rounded text-sm text-slate-500">
                    {ELEMENT_LIBRARY[type]?.icon || '❓'} {type}
                </div>
            );
    }
}
