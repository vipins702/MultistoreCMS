import { create } from 'zustand';
import { BuilderElement, createNewElement, ELEMENT_LIBRARY } from './element-library';

interface HistoryEntry {
    elements: BuilderElement[];
    timestamp: number;
}

interface BuilderStore {
    // Page content
    elements: BuilderElement[];

    // Selection
    selectedId: string | null;
    hoveredId: string | null;

    // History for undo/redo
    history: HistoryEntry[];
    historyIndex: number;

    // Clipboard
    clipboard: BuilderElement | null;

    // Drag state
    isDragging: boolean;
    draggedElement: BuilderElement | null;

    // Actions
    setElements: (elements: BuilderElement[]) => void;
    addElement: (type: string, parentId?: string, index?: number) => void;
    removeElement: (id: string) => void;
    updateElement: (id: string, props: Partial<BuilderElement['props']>) => void;
    moveElement: (id: string, newParentId: string | null, newIndex: number) => void;
    duplicateElement: (id: string) => void;
    addTemplate: (templateElements: BuilderElement[], parentId?: string, index?: number) => void;

    // Selection
    selectElement: (id: string | null) => void;
    setHoveredId: (id: string | null) => void;

    // History
    undo: () => void;
    redo: () => void;
    saveHistory: () => void;

    // Clipboard
    copyElement: (id: string) => void;
    pasteElement: (parentId?: string) => void;

    // Drag
    setIsDragging: (dragging: boolean) => void;
    setDraggedElement: (element: BuilderElement | null) => void;

    // Utilities
    getElementById: (id: string) => BuilderElement | null;
    getSelectedElement: () => BuilderElement | null;
}

// Helper to find element by ID in nested structure
function findElementById(elements: BuilderElement[], id: string): BuilderElement | null {
    for (const el of elements) {
        if (el.id === id) return el;
        if (el.children.length > 0) {
            const found = findElementById(el.children, id);
            if (found) return found;
        }
    }
    return null;
}

// Helper to update element in nested structure
function updateElementInTree(
    elements: BuilderElement[],
    id: string,
    updates: Partial<BuilderElement['props']>
): BuilderElement[] {
    return elements.map(el => {
        if (el.id === id) {
            return { ...el, props: { ...el.props, ...updates } };
        }
        if (el.children.length > 0) {
            return { ...el, children: updateElementInTree(el.children, id, updates) };
        }
        return el;
    });
}

// Helper to remove element from nested structure
function removeElementFromTree(elements: BuilderElement[], id: string): BuilderElement[] {
    return elements
        .filter(el => el.id !== id)
        .map(el => ({
            ...el,
            children: removeElementFromTree(el.children, id),
        }));
}

// Helper to add element to nested structure
function addElementToTree(
    elements: BuilderElement[],
    newElement: BuilderElement,
    parentId: string | null,
    index: number
): BuilderElement[] {
    if (parentId === null) {
        // Add to root level
        const newElements = [...elements];
        newElements.splice(index, 0, newElement);
        return newElements;
    }

    return elements.map(el => {
        if (el.id === parentId) {
            const canHaveChildren = ELEMENT_LIBRARY[el.type]?.canHaveChildren ?? false;
            if (!canHaveChildren) {
                console.warn(`Element ${el.type} cannot have children`);
                return el;
            }
            const newChildren = [...el.children];
            newChildren.splice(index, 0, newElement);
            return { ...el, children: newChildren };
        }
        if (el.children.length > 0) {
            return { ...el, children: addElementToTree(el.children, newElement, parentId, index) };
        }
        return el;
    });
}

// Deep clone element with new IDs
function deepCloneElement(element: BuilderElement): BuilderElement {
    return {
        ...element,
        id: `${element.type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        props: { ...element.props },
        children: element.children.map(deepCloneElement),
    };
}

// Find parent of element
function findParentId(elements: BuilderElement[], targetId: string, parentId: string | null = null): string | null {
    for (const el of elements) {
        if (el.id === targetId) return parentId;
        if (el.children.length > 0) {
            const found = findParentId(el.children, targetId, el.id);
            if (found !== undefined) return found;
        }
    }
    return null;
}

export const useBuilderStore = create<BuilderStore>((set, get) => ({
    // Initial state
    elements: [],
    selectedId: null,
    hoveredId: null,
    history: [],
    historyIndex: -1,
    clipboard: null,
    isDragging: false,
    draggedElement: null,

    // Set all elements (for loading from DB)
    setElements: (elements) => {
        set({ elements });
        get().saveHistory();
    },

    // Add new element
    addElement: (type, parentId = undefined, index = -1) => {
        const { elements, saveHistory } = get();
        const newElement = createNewElement(type);

        let newElements: BuilderElement[];
        if (parentId === undefined) {
            // Add to root
            newElements = index === -1
                ? [...elements, newElement]
                : addElementToTree(elements, newElement, null, index);
        } else {
            // Add to parent
            const parent = findElementById(elements, parentId);
            const insertIndex = index === -1 ? (parent?.children.length ?? 0) : index;
            newElements = addElementToTree(elements, newElement, parentId, insertIndex);
        }

        set({ elements: newElements, selectedId: newElement.id });
        saveHistory();
    },

    // Remove element
    removeElement: (id) => {
        const { elements, selectedId, saveHistory } = get();
        const newElements = removeElementFromTree(elements, id);
        set({
            elements: newElements,
            selectedId: selectedId === id ? null : selectedId,
        });
        saveHistory();
    },

    // Update element props
    updateElement: (id, props) => {
        const { elements, saveHistory } = get();
        const newElements = updateElementInTree(elements, id, props);
        set({ elements: newElements });
        saveHistory();
    },

    // Move element to new position
    moveElement: (id, newParentId, newIndex) => {
        const { elements, saveHistory } = get();
        const element = findElementById(elements, id);
        if (!element) return;

        // Remove from old position
        let newElements = removeElementFromTree(elements, id);

        // Add to new position
        newElements = addElementToTree(newElements, element, newParentId, newIndex);

        set({ elements: newElements });
        saveHistory();
    },

    // Duplicate element
    duplicateElement: (id) => {
        const { elements, saveHistory } = get();
        const element = findElementById(elements, id);
        if (!element) return;

        const cloned = deepCloneElement(element);
        const parentId = findParentId(elements, id);

        // Find current index
        const siblings = parentId
            ? findElementById(elements, parentId)?.children ?? []
            : elements;
        const currentIndex = siblings.findIndex(el => el.id === id);

        const newElements = addElementToTree(elements, cloned, parentId, currentIndex + 1);
        set({ elements: newElements, selectedId: cloned.id });
        saveHistory();
    },

    // Add Template (Bulk elements)
    addTemplate: (templateElements, parentId = undefined, index = -1) => {
        const { elements, saveHistory } = get();

        // Clone and get new IDs for all elements in the template
        const clonedElements = templateElements.map(el => deepCloneElement(el));

        let newElements = [...elements];

        if (parentId === undefined) {
            // Add to root
            const insertIndex = index === -1 ? newElements.length : index;
            newElements.splice(insertIndex, 0, ...clonedElements);
        } else {
            // Add to parent
            // We need a helper for bulk adding to tree or just loop
            clonedElements.reverse().forEach(el => {
                newElements = addElementToTree(newElements, el, parentId, index === -1 ? -1 : index);
            });
        }

        set({ elements: newElements, selectedId: clonedElements[0]?.id || null });
        saveHistory();
    },

    // Selection
    selectElement: (id) => set({ selectedId: id }),
    setHoveredId: (id) => set({ hoveredId: id }),

    // Undo
    undo: () => {
        const { history, historyIndex } = get();
        if (historyIndex > 0) {
            const newIndex = historyIndex - 1;
            set({
                elements: history[newIndex].elements,
                historyIndex: newIndex,
            });
        }
    },

    // Redo
    redo: () => {
        const { history, historyIndex } = get();
        if (historyIndex < history.length - 1) {
            const newIndex = historyIndex + 1;
            set({
                elements: history[newIndex].elements,
                historyIndex: newIndex,
            });
        }
    },

    // Save to history
    saveHistory: () => {
        const { elements, history, historyIndex } = get();
        // Remove any future history if we've undone
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push({
            elements: JSON.parse(JSON.stringify(elements)),
            timestamp: Date.now(),
        });
        // Limit history to 50 entries
        if (newHistory.length > 50) {
            newHistory.shift();
        }
        set({
            history: newHistory,
            historyIndex: newHistory.length - 1,
        });
    },

    // Copy
    copyElement: (id) => {
        const { elements } = get();
        const element = findElementById(elements, id);
        if (element) {
            set({ clipboard: deepCloneElement(element) });
        }
    },

    // Paste
    pasteElement: (parentId) => {
        const { clipboard, elements, saveHistory } = get();
        if (!clipboard) return;

        const cloned = deepCloneElement(clipboard);
        const targetParent = parentId ?? null;
        const newElements = addElementToTree(
            elements,
            cloned,
            targetParent,
            targetParent
                ? (findElementById(elements, targetParent)?.children.length ?? 0)
                : elements.length
        );

        set({ elements: newElements, selectedId: cloned.id });
        saveHistory();
    },

    // Drag state
    setIsDragging: (dragging) => set({ isDragging: dragging }),
    setDraggedElement: (element) => set({ draggedElement: element }),

    // Utilities
    getElementById: (id) => {
        const { elements } = get();
        return findElementById(elements, id);
    },

    getSelectedElement: () => {
        const { elements, selectedId } = get();
        if (!selectedId) return null;
        return findElementById(elements, selectedId);
    },
}));
