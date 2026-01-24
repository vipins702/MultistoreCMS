"use client";

import { useState } from 'react';
import { BuilderElement } from '@/lib/page-builder/element-library';

interface FormRendererProps {
    element: BuilderElement;
    tenantId: string;
    pageId?: string;
}

export default function FormRenderer({ element, tenantId, pageId }: FormRendererProps) {
    const [formData, setFormData] = useState<Record<string, any>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleChange = (name: string, value: any) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        try {
            const res = await fetch('/api/forms/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    formId: element.props.formId || element.id,
                    tenantId,
                    pageId,
                    data: formData,
                }),
            });

            const data = await res.json();

            if (data.success) {
                setSubmitted(true);
            } else {
                setError(data.error || 'Submission failed');
            }
        } catch (err: any) {
            setError(err.message || 'Submission failed');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (submitted) {
        return (
            <div className="p-8 bg-green-50 border border-green-200 rounded-2xl text-center">
                <div className="text-4xl mb-4">✅</div>
                <h3 className="text-xl font-bold text-green-800 mb-2">Thank You!</h3>
                <p className="text-green-700">
                    {element.props.successMessage || 'Your form has been submitted successfully.'}
                </p>
                <button
                    onClick={() => {
                        setSubmitted(false);
                        setFormData({});
                    }}
                    className="mt-4 text-sm text-green-600 hover:underline"
                >
                    Submit another response
                </button>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                    {error}
                </div>
            )}

            {element.children.map((child) => (
                <FormField
                    key={child.id}
                    element={child}
                    value={formData[child.props.name]}
                    onChange={(value) => handleChange(child.props.name, value)}
                />
            ))}

            <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
                {isSubmitting ? 'Submitting...' : (element.props.submitText || 'Submit')}
            </button>
        </form>
    );
}

interface FormFieldProps {
    element: BuilderElement;
    value: any;
    onChange: (value: any) => void;
}

function FormField({ element, value, onChange }: FormFieldProps) {
    const { type, props } = element;
    const baseInputClass = "w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all";

    switch (type) {
        case 'input':
            return (
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                        {props.label}
                        {props.required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                    <input
                        type={props.type || 'text'}
                        name={props.name}
                        value={value || ''}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder={props.placeholder}
                        required={props.required}
                        className={baseInputClass}
                    />
                </div>
            );

        case 'textarea':
            return (
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                        {props.label}
                        {props.required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                    <textarea
                        name={props.name}
                        value={value || ''}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder={props.placeholder}
                        rows={props.rows || 4}
                        required={props.required}
                        className={baseInputClass + " resize-none"}
                    />
                </div>
            );

        case 'select':
            const options = props.options?.split(',').map((o: string) => o.trim()) || [];
            return (
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                        {props.label}
                        {props.required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                    <select
                        name={props.name}
                        value={value || ''}
                        onChange={(e) => onChange(e.target.value)}
                        required={props.required}
                        className={baseInputClass}
                    >
                        <option value="">Select...</option>
                        {options.map((opt: string) => (
                            <option key={opt} value={opt}>{opt}</option>
                        ))}
                    </select>
                </div>
            );

        case 'checkbox':
            return (
                <label className="flex items-center gap-3 cursor-pointer">
                    <input
                        type="checkbox"
                        name={props.name}
                        checked={value || false}
                        onChange={(e) => onChange(e.target.checked)}
                        required={props.required}
                        className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-sm text-slate-700">
                        {props.label}
                        {props.required && <span className="text-red-500 ml-1">*</span>}
                    </span>
                </label>
            );

        default:
            return null;
    }
}
