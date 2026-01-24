/**
 * Page Builder Element Library
 * Defines all available elements that can be dragged into the page builder
 */

export interface ElementDefinition {
    type: string;
    label: string;
    icon: string;
    category: 'layout' | 'content' | 'media' | 'commerce' | 'form' | 'interactive';
    canHaveChildren: boolean;
    defaultProps: Record<string, any>;
    editableProps: PropDefinition[];
}

export interface PropDefinition {
    name: string;
    label: string;
    type: 'text' | 'textarea' | 'number' | 'select' | 'color' | 'boolean' | 'image' | 'url' | 'json';
    options?: { value: string; label: string }[];
    default?: any;
    placeholder?: string;
}

export interface BuilderElement {
    id: string;
    type: string;
    props: Record<string, any>;
    children: BuilderElement[];
}

// ============ Element Definitions ============

export const ELEMENT_LIBRARY: Record<string, ElementDefinition> = {
    // ---- Layout Elements ----
    'container': {
        type: 'container',
        label: 'Container',
        icon: '📦',
        category: 'layout',
        canHaveChildren: true,
        defaultProps: {
            className: 'p-6 bg-white rounded-lg',
            maxWidth: 'full',
        },
        editableProps: [
            { name: 'className', label: 'CSS Classes', type: 'text', placeholder: 'p-6 bg-white rounded-lg' },
            {
                name: 'maxWidth', label: 'Max Width', type: 'select', options: [
                    { value: 'sm', label: 'Small (640px)' },
                    { value: 'md', label: 'Medium (768px)' },
                    { value: 'lg', label: 'Large (1024px)' },
                    { value: 'xl', label: 'XL (1280px)' },
                    { value: '2xl', label: '2XL (1536px)' },
                    { value: 'full', label: 'Full Width' },
                ]
            },
        ],
    },

    'section': {
        type: 'section',
        label: 'Section',
        icon: '▭',
        category: 'layout',
        canHaveChildren: true,
        defaultProps: {
            className: 'py-16 px-4',
            backgroundColor: '#ffffff',
        },
        editableProps: [
            { name: 'className', label: 'CSS Classes', type: 'text' },
            { name: 'backgroundColor', label: 'Background Color', type: 'color', default: '#ffffff' },
            { name: 'backgroundImage', label: 'Background Image', type: 'image' },
        ],
    },

    'columns': {
        type: 'columns',
        label: 'Columns',
        icon: '⬒',
        category: 'layout',
        canHaveChildren: true,
        defaultProps: {
            columns: 2,
            gap: 4,
            responsive: true,
        },
        editableProps: [
            {
                name: 'columns', label: 'Columns', type: 'select', options: [
                    { value: '2', label: '2 Columns' },
                    { value: '3', label: '3 Columns' },
                    { value: '4', label: '4 Columns' },
                ]
            },
            { name: 'gap', label: 'Gap', type: 'number', default: 4 },
            { name: 'responsive', label: 'Stack on Mobile', type: 'boolean', default: true },
        ],
    },

    'spacer': {
        type: 'spacer',
        label: 'Spacer',
        icon: '⬜',
        category: 'layout',
        canHaveChildren: false,
        defaultProps: {
            height: 48,
        },
        editableProps: [
            { name: 'height', label: 'Height (px)', type: 'number', default: 48 },
        ],
    },

    // ---- Content Elements ----
    'heading': {
        type: 'heading',
        label: 'Heading',
        icon: 'H',
        category: 'content',
        canHaveChildren: false,
        defaultProps: {
            text: 'Your Heading Here',
            level: 'h2',
            align: 'left',
            className: '',
        },
        editableProps: [
            { name: 'text', label: 'Text', type: 'text', placeholder: 'Enter heading text' },
            {
                name: 'level', label: 'Level', type: 'select', options: [
                    { value: 'h1', label: 'H1 - Main Title' },
                    { value: 'h2', label: 'H2 - Section Title' },
                    { value: 'h3', label: 'H3 - Subsection' },
                    { value: 'h4', label: 'H4 - Minor Title' },
                ]
            },
            {
                name: 'align', label: 'Alignment', type: 'select', options: [
                    { value: 'left', label: 'Left' },
                    { value: 'center', label: 'Center' },
                    { value: 'right', label: 'Right' },
                ]
            },
            { name: 'className', label: 'CSS Classes', type: 'text' },
        ],
    },

    'paragraph': {
        type: 'paragraph',
        label: 'Paragraph',
        icon: '¶',
        category: 'content',
        canHaveChildren: false,
        defaultProps: {
            text: 'Enter your paragraph text here. You can write as much as you want.',
            align: 'left',
        },
        editableProps: [
            { name: 'text', label: 'Text', type: 'textarea', placeholder: 'Enter paragraph text' },
            {
                name: 'align', label: 'Alignment', type: 'select', options: [
                    { value: 'left', label: 'Left' },
                    { value: 'center', label: 'Center' },
                    { value: 'right', label: 'Right' },
                    { value: 'justify', label: 'Justify' },
                ]
            },
        ],
    },

    'button': {
        type: 'button',
        label: 'Button',
        icon: '🔘',
        category: 'content',
        canHaveChildren: false,
        defaultProps: {
            text: 'Click Me',
            url: '#',
            variant: 'primary',
            size: 'medium',
            fullWidth: false,
        },
        editableProps: [
            { name: 'text', label: 'Button Text', type: 'text', placeholder: 'Click Me' },
            { name: 'url', label: 'Link URL', type: 'url', placeholder: 'https://...' },
            {
                name: 'variant', label: 'Style', type: 'select', options: [
                    { value: 'primary', label: 'Primary' },
                    { value: 'secondary', label: 'Secondary' },
                    { value: 'outline', label: 'Outline' },
                    { value: 'ghost', label: 'Ghost' },
                ]
            },
            {
                name: 'size', label: 'Size', type: 'select', options: [
                    { value: 'small', label: 'Small' },
                    { value: 'medium', label: 'Medium' },
                    { value: 'large', label: 'Large' },
                ]
            },
            { name: 'fullWidth', label: 'Full Width', type: 'boolean', default: false },
        ],
    },

    'divider': {
        type: 'divider',
        label: 'Divider',
        icon: '—',
        category: 'content',
        canHaveChildren: false,
        defaultProps: {
            style: 'solid',
            color: '#e5e7eb',
        },
        editableProps: [
            {
                name: 'style', label: 'Style', type: 'select', options: [
                    { value: 'solid', label: 'Solid' },
                    { value: 'dashed', label: 'Dashed' },
                    { value: 'dotted', label: 'Dotted' },
                ]
            },
            { name: 'color', label: 'Color', type: 'color', default: '#e5e7eb' },
        ],
    },

    // ---- Media Elements ----
    'image': {
        type: 'image',
        label: 'Image',
        icon: '🖼️',
        category: 'media',
        canHaveChildren: false,
        defaultProps: {
            src: '/placeholder.jpg',
            alt: 'Image',
            objectFit: 'cover',
            rounded: true,
        },
        editableProps: [
            { name: 'src', label: 'Image', type: 'image' },
            { name: 'alt', label: 'Alt Text', type: 'text', placeholder: 'Describe the image' },
            {
                name: 'objectFit', label: 'Fit', type: 'select', options: [
                    { value: 'cover', label: 'Cover' },
                    { value: 'contain', label: 'Contain' },
                    { value: 'fill', label: 'Fill' },
                ]
            },
            { name: 'rounded', label: 'Rounded Corners', type: 'boolean', default: true },
        ],
    },

    'video': {
        type: 'video',
        label: 'Video',
        icon: '▶️',
        category: 'media',
        canHaveChildren: false,
        defaultProps: {
            url: '',
            autoplay: false,
            muted: true,
            loop: true,
        },
        editableProps: [
            { name: 'url', label: 'Video URL (YouTube/Vimeo)', type: 'url', placeholder: 'https://youtube.com/watch?v=...' },
            { name: 'autoplay', label: 'Autoplay', type: 'boolean', default: false },
            { name: 'muted', label: 'Muted', type: 'boolean', default: true },
            { name: 'loop', label: 'Loop', type: 'boolean', default: true },
        ],
    },

    // ---- Commerce Elements ----
    'product-grid': {
        type: 'product-grid',
        label: 'Product Grid',
        icon: '🛍️',
        category: 'commerce',
        canHaveChildren: false,
        defaultProps: {
            source: 'featured',
            limit: 8,
            columns: 4,
            showPrice: true,
            showAddToCart: true,
        },
        editableProps: [
            {
                name: 'source', label: 'Products', type: 'select', options: [
                    { value: 'featured', label: 'Featured Products' },
                    { value: 'newest', label: 'Newest Products' },
                    { value: 'bestselling', label: 'Best Selling' },
                    { value: 'category', label: 'From Category' },
                ]
            },
            { name: 'categoryId', label: 'Category ID (if from category)', type: 'text' },
            { name: 'limit', label: 'Number of Products', type: 'number', default: 8 },
            {
                name: 'columns', label: 'Columns', type: 'select', options: [
                    { value: '2', label: '2 Columns' },
                    { value: '3', label: '3 Columns' },
                    { value: '4', label: '4 Columns' },
                ]
            },
            { name: 'showPrice', label: 'Show Price', type: 'boolean', default: true },
            { name: 'showAddToCart', label: 'Show Add to Cart', type: 'boolean', default: true },
        ],
    },

    'product-slider': {
        type: 'product-slider',
        label: 'Product Slider',
        icon: '◀ ▶',
        category: 'commerce',
        canHaveChildren: false,
        defaultProps: {
            source: 'featured',
            limit: 12,
            autoplay: true,
        },
        editableProps: [
            {
                name: 'source', label: 'Products', type: 'select', options: [
                    { value: 'featured', label: 'Featured Products' },
                    { value: 'newest', label: 'Newest Products' },
                    { value: 'bestselling', label: 'Best Selling' },
                ]
            },
            { name: 'limit', label: 'Number of Products', type: 'number', default: 12 },
            { name: 'autoplay', label: 'Autoplay', type: 'boolean', default: true },
        ],
    },

    // ---- Form Elements ----
    'form': {
        type: 'form',
        label: 'Form',
        icon: '📝',
        category: 'form',
        canHaveChildren: true,
        defaultProps: {
            formId: 'contact-form',
            submitText: 'Submit',
            successMessage: 'Thank you for your submission!',
        },
        editableProps: [
            { name: 'formId', label: 'Form ID', type: 'text', placeholder: 'contact-form' },
            { name: 'submitText', label: 'Submit Button Text', type: 'text', default: 'Submit' },
            { name: 'successMessage', label: 'Success Message', type: 'text' },
        ],
    },

    'input': {
        type: 'input',
        label: 'Text Input',
        icon: '⎕',
        category: 'form',
        canHaveChildren: false,
        defaultProps: {
            name: 'field_name',
            label: 'Field Label',
            type: 'text',
            placeholder: '',
            required: false,
        },
        editableProps: [
            { name: 'name', label: 'Field Name', type: 'text', placeholder: 'email, phone, etc.' },
            { name: 'label', label: 'Label', type: 'text' },
            {
                name: 'type', label: 'Type', type: 'select', options: [
                    { value: 'text', label: 'Text' },
                    { value: 'email', label: 'Email' },
                    { value: 'tel', label: 'Phone' },
                    { value: 'number', label: 'Number' },
                    { value: 'date', label: 'Date' },
                ]
            },
            { name: 'placeholder', label: 'Placeholder', type: 'text' },
            { name: 'required', label: 'Required', type: 'boolean', default: false },
        ],
    },

    'textarea': {
        type: 'textarea',
        label: 'Text Area',
        icon: '⎕⎕',
        category: 'form',
        canHaveChildren: false,
        defaultProps: {
            name: 'message',
            label: 'Message',
            rows: 4,
            placeholder: '',
            required: false,
        },
        editableProps: [
            { name: 'name', label: 'Field Name', type: 'text' },
            { name: 'label', label: 'Label', type: 'text' },
            { name: 'rows', label: 'Rows', type: 'number', default: 4 },
            { name: 'placeholder', label: 'Placeholder', type: 'text' },
            { name: 'required', label: 'Required', type: 'boolean', default: false },
        ],
    },

    'select': {
        type: 'select',
        label: 'Dropdown',
        icon: '▼',
        category: 'form',
        canHaveChildren: false,
        defaultProps: {
            name: 'option',
            label: 'Select Option',
            options: 'Option 1, Option 2, Option 3',
            required: false,
        },
        editableProps: [
            { name: 'name', label: 'Field Name', type: 'text' },
            { name: 'label', label: 'Label', type: 'text' },
            { name: 'options', label: 'Options (comma separated)', type: 'textarea', placeholder: 'Option 1, Option 2, Option 3' },
            { name: 'required', label: 'Required', type: 'boolean', default: false },
        ],
    },

    'checkbox': {
        type: 'checkbox',
        label: 'Checkbox',
        icon: '☑',
        category: 'form',
        canHaveChildren: false,
        defaultProps: {
            name: 'agree',
            label: 'I agree to the terms and conditions',
            required: false,
        },
        editableProps: [
            { name: 'name', label: 'Field Name', type: 'text' },
            { name: 'label', label: 'Label', type: 'text' },
            { name: 'required', label: 'Required', type: 'boolean', default: false },
        ],
    },

    // ---- Interactive Elements ----
    'accordion': {
        type: 'accordion',
        label: 'Accordion',
        icon: '≡',
        category: 'interactive',
        canHaveChildren: true,
        defaultProps: {
            title: 'Accordion Title',
            defaultOpen: false,
        },
        editableProps: [
            { name: 'title', label: 'Title', type: 'text' },
            { name: 'defaultOpen', label: 'Default Open', type: 'boolean', default: false },
        ],
    },

    'tabs': {
        type: 'tabs',
        label: 'Tabs',
        icon: '⊟',
        category: 'interactive',
        canHaveChildren: true,
        defaultProps: {
            tabs: 'Tab 1, Tab 2, Tab 3',
        },
        editableProps: [
            { name: 'tabs', label: 'Tab Names (comma separated)', type: 'text', placeholder: 'Tab 1, Tab 2, Tab 3' },
        ],
    },
};

// ============ Helper Functions ============

export function getElementsByCategory(category: ElementDefinition['category']) {
    return Object.values(ELEMENT_LIBRARY).filter(el => el.category === category);
}

export function getAllCategories(): ElementDefinition['category'][] {
    return ['layout', 'content', 'media', 'commerce', 'form', 'interactive'];
}

export function getCategoryLabel(category: ElementDefinition['category']): string {
    const labels: Record<string, string> = {
        layout: '📐 Layout',
        content: '📝 Content',
        media: '🖼️ Media',
        commerce: '🛍️ Commerce',
        form: '📋 Forms',
        interactive: '✨ Interactive',
    };
    return labels[category] || category;
}

export function createNewElement(type: string): BuilderElement {
    const definition = ELEMENT_LIBRARY[type];
    if (!definition) {
        throw new Error(`Unknown element type: ${type}`);
    }

    return {
        id: `${type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type,
        props: { ...definition.defaultProps },
        children: [],
    };
}
