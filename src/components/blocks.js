import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useI18n } from '../i18n/language.tsx';
import { cn } from 'cn';
export function PageHeader({ title, subtitle, children, }) {
    return (_jsxs("div", { className: "mb-6 flex flex-wrap items-end justify-between gap-3", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-semibold tracking-tight text-ink", children: title }), subtitle ? _jsx("p", { className: "mt-1 max-w-2xl text-sm text-slate-600", children: subtitle }) : null] }), children] }));
}
export function FilterChips({ value, options, onChange, }) {
    return (_jsx("div", { className: "mb-4 flex flex-wrap gap-2", children: options.map((option) => (_jsx("button", { type: "button", onClick: () => onChange(option.value), className: cn('rounded-full border px-3 py-1 text-sm', value === option.value
                ? 'border-brand bg-brand text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'), children: option.label }, option.value))) }));
}
export function Field({ label, children }) {
    return (_jsxs("div", { className: "grid gap-1.5", children: [_jsx(Label, { children: label }), children] }));
}
export function LockedNote({ children }) {
    return _jsx("p", { className: "rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600", children: children });
}
export function DemoCallout({ children }) {
    const { t } = useI18n();
    return (_jsxs("div", { className: "rounded-lg border border-dashed border-brand/40 bg-blue-50/70 p-3", children: [_jsx("p", { className: "mb-2 text-xs font-semibold tracking-wide text-brand uppercase", children: t('common.demo') }), children] }));
}
export function ReasonDialog({ open, title, onOpenChange, onConfirm, }) {
    const { t } = useI18n();
    const [english, setEnglish] = useState('');
    const [arabic, setArabic] = useState('');
    useEffect(() => {
        if (!open)
            return;
        setEnglish('');
        setArabic('');
    }, [open]);
    const ready = english.trim().length > 0 || arabic.trim().length > 0;
    return (_jsx(Dialog, { open: open, onOpenChange: onOpenChange, children: _jsxs(DialogContent, { children: [_jsx(DialogHeader, { children: _jsx(DialogTitle, { children: title }) }), _jsxs("div", { className: "grid gap-3", children: [_jsx(Field, { label: t('common.en'), children: _jsx(Textarea, { value: english, onChange: (event) => setEnglish(event.target.value) }) }), _jsx(Field, { label: t('common.ar'), children: _jsx(Textarea, { value: arabic, onChange: (event) => setArabic(event.target.value), dir: "rtl" }) })] }), _jsxs(DialogFooter, { children: [_jsx(Button, { type: "button", variant: "outline", onClick: () => onOpenChange(false), children: t('common.cancel') }), _jsx(Button, { type: "button", disabled: !ready, onClick: () => {
                                const en = english.trim();
                                const ar = arabic.trim();
                                onConfirm({ en: en || ar, ar: ar || en });
                                onOpenChange(false);
                            }, children: t('common.save') })] })] }) }));
}
