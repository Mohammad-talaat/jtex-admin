import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { ChevronRight, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { DemoCallout, Field, LockedNote, PageHeader, ReasonDialog } from '../../components/blocks.tsx';
import { StatusBadge } from '../../components/status-badge.tsx';
import { byId, pick, quotationReady } from '../../domain/derive.ts';
import { formatDate } from '../../lib/format.ts';
import { useI18n } from '../../i18n/language.tsx';
import { useDemo } from '../../store/demo-store.tsx';
export function QuotationDetailPage() {
    const { id } = useParams();
    const { t, locale } = useI18n();
    const { state, can, saveQuotation, rejectQuotation, approveQuotation } = useDemo();
    const navigate = useNavigate();
    const quotation = byId(state.quotations, id);
    const request = byId(state.requests, quotation?.requestId);
    const [draft, setDraft] = useState(quotation ?? null);
    const [reasonOpen, setReasonOpen] = useState(false);
    useEffect(() => {
        setDraft(quotation ?? null);
    }, [quotation]);
    if (!quotation || !request || !draft) {
        return (_jsxs("div", { children: [_jsx(PageHeader, { title: t('quotations.title') }), _jsx("p", { className: "text-sm text-slate-600", children: t('common.empty') })] }));
    }
    const client = byId(state.clients, request.clientId);
    const city = byId(state.cities, request.cityId);
    const vehicleType = byId(state.vehicleTypes, request.vehicleTypeId);
    const project = state.projects.find((item) => item.quotationId === quotation.id);
    const editable = can('quotations', 'update') && (quotation.status === 'draft' || quotation.status === 'rejected');
    const ready = quotationReady({ ...draft, status: quotation.status }, request, state.vehicles);
    function patch() {
        return {
            price: draft?.price ?? null,
            validUntil: draft?.validUntil ?? null,
            notes: draft?.notes ?? { en: '', ar: '' },
            assignments: (draft?.assignments ?? []).filter((row) => row.vehicleId && row.driverId),
        };
    }
    function updateRow(rowId, next) {
        setDraft((current) => current
            ? {
                ...current,
                assignments: current.assignments.map((row) => (row.id === rowId ? { ...row, ...next } : row)),
            }
            : current);
    }
    return (_jsxs("div", { className: "grid gap-6", children: [_jsx(PageHeader, { title: quotation.number, subtitle: client ? pick(locale, client.name) : undefined, children: _jsx(StatusBadge, { status: quotation.status }) }), _jsxs(Button, { type: "button", variant: "ghost", className: "w-fit px-0", onClick: () => navigate('/quotations'), children: [_jsx(ChevronRight, { className: "rotate-180 rtl:rotate-0" }), t('common.back')] }), quotation.status === 'sent' ? _jsx(LockedNote, { children: t('lock.quotationSent') }) : null, quotation.status === 'approved' ? _jsx(LockedNote, { children: t('lock.quotationApproved') }) : null, quotation.status === 'rejected' && quotation.rejectionReason ? (_jsx(LockedNote, { children: pick(locale, quotation.rejectionReason) })) : null, _jsxs("section", { className: "rounded-xl border bg-white p-4", children: [_jsx("h2", { className: "mb-3 text-sm font-semibold text-ink", children: t('quotations.requestDetails') }), _jsxs("dl", { className: "grid gap-2 text-sm sm:grid-cols-2", children: [_jsx(Info, { label: t('common.request'), value: request.id }), _jsx(Info, { label: t('common.guest'), value: pick(locale, request.guestName) }), _jsx(Info, { label: t('common.city'), value: city ? pick(locale, city.name) : '' }), _jsx(Info, { label: t('common.type'), value: vehicleType ? pick(locale, vehicleType.name) : '' }), _jsx(Info, { label: t('common.startDate'), value: formatDate(request.startDate, locale) }), _jsx(Info, { label: t('common.phone'), value: request.guestPhone }), _jsx(Info, { label: t('common.pickup'), value: pick(locale, request.pickup) }), _jsx(Info, { label: t('common.dropoff'), value: pick(locale, request.dropoff) })] })] }), _jsxs("section", { className: "grid gap-4 rounded-xl border bg-white p-4", children: [_jsxs("div", { className: "grid gap-3 sm:grid-cols-3", children: [_jsx(Field, { label: t('common.price'), children: _jsx(Input, { type: "number", min: 0, disabled: !editable, value: draft.price ?? '', onChange: (event) => setDraft((current) => current
                                        ? { ...current, price: event.target.value === '' ? null : Number(event.target.value) }
                                        : current) }) }), _jsx(Field, { label: t('common.currency'), children: _jsx(Input, { value: "SAR", disabled: true }) }), _jsx(Field, { label: t('common.validUntil'), children: _jsx(Input, { type: "date", disabled: !editable, value: draft.validUntil ?? '', onChange: (event) => setDraft((current) => current ? { ...current, validUntil: event.target.value || null } : current) }) })] }), _jsx(NoteFields, { value: draft.notes, disabled: !editable, onChange: (notes) => setDraft((current) => (current ? { ...current, notes } : current)) }), _jsxs("div", { className: "grid gap-3", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsx("h2", { className: "text-sm font-semibold text-ink", children: t('common.assignments') }), editable ? (_jsxs(Button, { type: "button", variant: "outline", size: "sm", onClick: () => setDraft((current) => current
                                            ? {
                                                ...current,
                                                assignments: [
                                                    ...current.assignments,
                                                    { id: `new-${crypto.randomUUID()}`, vehicleId: '', driverId: '' },
                                                ],
                                            }
                                            : current), children: [_jsx(Plus, {}), t('quotations.addAssignment')] })) : null] }), draft.assignments.map((row) => (_jsxs("div", { className: "grid gap-2 sm:grid-cols-[1fr_1fr_auto]", children: [_jsxs(Select, { value: row.vehicleId || undefined, disabled: !editable, onValueChange: (vehicleId) => updateRow(row.id, { vehicleId }), children: [_jsx(SelectTrigger, { children: _jsx(SelectValue, { placeholder: t('common.vehicle') }) }), _jsx(SelectContent, { children: state.vehicles
                                                    .filter((vehicle) => vehicle.vehicleTypeId === request.vehicleTypeId &&
                                                    (vehicle.active || vehicle.id === row.vehicleId))
                                                    .map((vehicle) => (_jsx(SelectItem, { value: vehicle.id, children: vehicle.code }, vehicle.id))) })] }), _jsxs(Select, { value: row.driverId || undefined, disabled: !editable, onValueChange: (driverId) => updateRow(row.id, { driverId }), children: [_jsx(SelectTrigger, { children: _jsx(SelectValue, { placeholder: t('common.driver') }) }), _jsx(SelectContent, { children: state.drivers
                                                    .filter((driver) => driver.active || driver.id === row.driverId)
                                                    .map((driver) => (_jsx(SelectItem, { value: driver.id, children: pick(locale, driver.name) }, driver.id))) })] }), editable ? (_jsx(Button, { type: "button", variant: "ghost", size: "icon", "aria-label": t('common.remove'), onClick: () => setDraft((current) => current
                                            ? { ...current, assignments: current.assignments.filter((item) => item.id !== row.id) }
                                            : current), children: _jsx(Trash2, {}) })) : null] }, row.id))), editable && !ready ? _jsx("p", { className: "text-sm text-slate-500", children: t('quotations.sendBlocked') }) : null] }), editable ? (_jsxs("div", { className: "flex flex-wrap gap-2", children: [_jsx(Button, { type: "button", variant: "outline", onClick: () => {
                                    saveQuotation(quotation.id, patch(), false);
                                    toast.success(t('quotations.saved'));
                                }, children: t('common.save') }), _jsx(Button, { type: "button", disabled: !ready, onClick: () => {
                                    const ok = saveQuotation(quotation.id, patch(), true);
                                    if (!ok) {
                                        toast.error(t('toast.invalidSend'));
                                        return;
                                    }
                                    toast.success(t('toast.sent'));
                                }, children: t('quotations.send') })] })) : null] }), can('quotations', 'update') && quotation.status === 'sent' ? (_jsx(DemoCallout, { children: _jsxs("div", { className: "flex flex-wrap gap-2", children: [_jsx(Button, { type: "button", variant: "outline", onClick: () => setReasonOpen(true), children: t('quotations.reject') }), _jsx(Button, { type: "button", onClick: () => {
                                const projectId = approveQuotation(quotation.id);
                                if (!projectId)
                                    return;
                                toast.success(t('toast.approvedQuotation', { id: projectId }));
                                navigate(`/bookings/${projectId}`);
                            }, children: t('quotations.approve') })] }) })) : null, project ? (_jsx(Button, { type: "button", variant: "outline", className: "w-fit", asChild: true, children: _jsxs(Link, { to: `/bookings/${project.id}`, children: [project.id, _jsx(ChevronRight, { className: "rtl:rotate-180" })] }) })) : null, _jsx(ReasonDialog, { open: reasonOpen, title: t('quotations.rejectTitle'), onOpenChange: setReasonOpen, onConfirm: (reason) => {
                    rejectQuotation(quotation.id, reason);
                    toast.success(t('toast.rejected'));
                } })] }));
}
function Info({ label, value }) {
    return (_jsxs("div", { children: [_jsx("dt", { className: "text-slate-500", children: label }), _jsx("dd", { className: "font-medium text-slate-900", children: value })] }));
}
function NoteFields({ value, disabled, onChange, }) {
    const { t } = useI18n();
    return (_jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [_jsx(Field, { label: `${t('common.notes')} · ${t('common.en')}`, children: _jsx(Textarea, { value: value.en, disabled: disabled, onChange: (event) => onChange({ ...value, en: event.target.value }) }) }), _jsx(Field, { label: `${t('common.notes')} · ${t('common.ar')}`, children: _jsx(Textarea, { dir: "rtl", value: value.ar, disabled: disabled, onChange: (event) => onChange({ ...value, ar: event.target.value }) }) })] }));
}
