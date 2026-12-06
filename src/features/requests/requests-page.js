import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { DemoCallout, Field, FilterChips, LockedNote, PageHeader, ReasonDialog } from '../../components/blocks.tsx';
import { DataTable } from '../../components/data-table.tsx';
import { StatusBadge } from '../../components/status-badge.tsx';
import { byId, pick } from '../../domain/derive.ts';
import { formatDate } from '../../lib/format.ts';
import { useI18n } from '../../i18n/language.tsx';
import { useDemo } from '../../store/demo-store.tsx';
export function RequestsPage() {
    const { t, locale, dir } = useI18n();
    const { state, can } = useDemo();
    const [params, setParams] = useSearchParams();
    const status = params.get('status') ?? 'all';
    const openId = params.get('id');
    const canUpdate = can('requests', 'update');
    const rows = useMemo(() => {
        return state.requests
            .filter((request) => status === 'all' || request.status === status)
            .map((request) => {
            const city = byId(state.cities, request.cityId);
            return {
                id: request.id,
                status: request.status,
                guest: pick(locale, request.guestName),
                city: city ? pick(locale, city.name) : '',
                start: formatDate(request.startDate, locale),
                route: `${pick(locale, request.pickup)} → ${pick(locale, request.dropoff)}`,
                quotation: request.quotationId ?? t('common.none'),
            };
        });
    }, [locale, state.cities, state.requests, status, t]);
    const columns = useMemo(() => [
        { accessorKey: 'id', header: t('common.request') },
        {
            accessorKey: 'status',
            header: t('common.status'),
            cell: ({ row }) => _jsx(StatusBadge, { status: row.original.status }),
        },
        { accessorKey: 'guest', header: t('common.guest') },
        { accessorKey: 'city', header: t('common.city') },
        { accessorKey: 'start', header: t('common.startDate') },
        { accessorKey: 'route', header: t('common.route') },
        { accessorKey: 'quotation', header: t('common.linkedQuotation') },
    ], [t]);
    function setStatus(next) {
        const nextParams = new URLSearchParams(params);
        if (next === 'all')
            nextParams.delete('status');
        else
            nextParams.set('status', next);
        setParams(nextParams);
    }
    function openRequest(row) {
        const nextParams = new URLSearchParams(params);
        nextParams.set('id', row.id);
        setParams(nextParams);
    }
    function closeRequest() {
        const nextParams = new URLSearchParams(params);
        nextParams.delete('id');
        setParams(nextParams);
    }
    const request = byId(state.requests, openId);
    return (_jsxs("div", { children: [_jsx(PageHeader, { title: t('requests.title'), subtitle: t('requests.subtitle') }), _jsx(FilterChips, { value: status, onChange: setStatus, options: [
                    { value: 'all', label: t('common.all') },
                    { value: 'pending', label: t('status.pending') },
                    { value: 'change_requested', label: t('status.change_requested') },
                    { value: 'approved', label: t('status.approved') },
                ] }), _jsx(DataTable, { data: rows, columns: columns, onRowClick: openRequest, empty: t('common.empty') }), _jsx(Sheet, { open: Boolean(request), onOpenChange: (open) => !open && closeRequest(), children: _jsx(SheetContent, { side: dir === 'rtl' ? 'left' : 'right', className: "w-full overflow-y-auto data-[side=left]:sm:max-w-xl data-[side=right]:sm:max-w-xl", children: request ? (_jsx(RequestEditor, { request: request, canUpdate: canUpdate, onClose: closeRequest })) : (_jsx(SheetHeader, { children: _jsx(SheetTitle, { children: t('requests.title') }) })) }) })] }));
}
function RequestEditor({ request, canUpdate, onClose, }) {
    const { t, locale } = useI18n();
    const { state, saveRequest, requestChanges, approveRequest, resubmitRequest } = useDemo();
    const navigate = useNavigate();
    const [draft, setDraft] = useState(request);
    const [reasonOpen, setReasonOpen] = useState(false);
    const editable = canUpdate && request.status === 'pending';
    useEffect(() => {
        setDraft(request);
    }, [request]);
    const city = byId(state.cities, request.cityId);
    const vehicleType = byId(state.vehicleTypes, request.vehicleTypeId);
    const client = byId(state.clients, request.clientId);
    function patchFromDraft() {
        return {
            vehicleTypeId: draft.vehicleTypeId,
            cityId: draft.cityId,
            startDate: draft.startDate,
            pickup: draft.pickup,
            dropoff: draft.dropoff,
            guestName: draft.guestName,
            guestPhone: draft.guestPhone,
        };
    }
    function updateLocalized(key, language, value) {
        setDraft((current) => ({
            ...current,
            [key]: { ...current[key], [language]: value },
        }));
    }
    return (_jsxs("div", { className: "grid gap-4", children: [_jsx(SheetHeader, { children: _jsxs(SheetTitle, { className: "flex items-center gap-2", children: [request.id, _jsx(StatusBadge, { status: request.status })] }) }), _jsxs("p", { className: "text-sm text-slate-600", children: [client ? pick(locale, client.name) : '', city ? ` · ${pick(locale, city.name)}` : '', vehicleType ? ` · ${pick(locale, vehicleType.name)}` : ''] }), request.status === 'approved' ? _jsx(LockedNote, { children: t('lock.requestApproved') }) : null, request.status === 'change_requested' && request.changeReason ? (_jsxs(LockedNote, { children: [t('lock.changeRequested'), " ", pick(locale, request.changeReason)] })) : null, _jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [_jsx(Field, { label: t('common.type'), children: _jsxs(Select, { value: draft.vehicleTypeId, disabled: !editable, onValueChange: (vehicleTypeId) => setDraft((current) => ({ ...current, vehicleTypeId })), children: [_jsx(SelectTrigger, { children: _jsx(SelectValue, {}) }), _jsx(SelectContent, { children: state.vehicleTypes
                                        .filter((item) => item.active || item.id === draft.vehicleTypeId)
                                        .map((item) => (_jsx(SelectItem, { value: item.id, children: pick(locale, item.name) }, item.id))) })] }) }), _jsx(Field, { label: t('common.city'), children: _jsxs(Select, { value: draft.cityId, disabled: !editable, onValueChange: (cityId) => setDraft((current) => ({ ...current, cityId })), children: [_jsx(SelectTrigger, { children: _jsx(SelectValue, {}) }), _jsx(SelectContent, { children: state.cities
                                        .filter((item) => item.active || item.id === draft.cityId)
                                        .map((item) => (_jsx(SelectItem, { value: item.id, children: pick(locale, item.name) }, item.id))) })] }) }), _jsx(Field, { label: t('common.startDate'), children: _jsx(Input, { type: "date", value: draft.startDate, disabled: !editable, onChange: (event) => setDraft((current) => ({ ...current, startDate: event.target.value })) }) }), _jsx(Field, { label: t('common.phone'), children: _jsx(Input, { value: draft.guestPhone, disabled: !editable, onChange: (event) => setDraft((current) => ({ ...current, guestPhone: event.target.value })) }) })] }), _jsx(LocalizedFields, { label: t('common.guest'), value: draft.guestName, disabled: !editable, onChange: (language, value) => updateLocalized('guestName', language, value) }), _jsx(LocalizedFields, { label: t('common.pickup'), value: draft.pickup, disabled: !editable, onChange: (language, value) => updateLocalized('pickup', language, value) }), _jsx(LocalizedFields, { label: t('common.dropoff'), value: draft.dropoff, disabled: !editable, onChange: (language, value) => updateLocalized('dropoff', language, value) }), request.quotationId ? (_jsxs(Button, { type: "button", variant: "outline", onClick: () => navigate(`/quotations/${request.quotationId}`), children: [t('requests.openQuotation'), _jsx(ChevronRight, { className: "rtl:rotate-180" })] })) : null, editable ? (_jsxs("div", { className: "flex flex-wrap gap-2", children: [_jsx(Button, { type: "button", variant: "outline", onClick: () => {
                            saveRequest(request.id, patchFromDraft());
                            toast.success(t('toast.saved'));
                        }, children: t('common.save') }), _jsx(Button, { type: "button", variant: "outline", onClick: () => setReasonOpen(true), children: t('requests.requestChanges') }), _jsx(Button, { type: "button", onClick: () => {
                            saveRequest(request.id, patchFromDraft());
                            const quotationId = approveRequest(request.id);
                            if (!quotationId)
                                return;
                            toast.success(t('toast.approvedRequest', { id: quotationId }));
                            onClose();
                            navigate(`/quotations/${quotationId}`);
                        }, children: t('requests.approve') })] })) : null, canUpdate && request.status === 'change_requested' ? (_jsx(DemoCallout, { children: _jsx(Button, { type: "button", variant: "outline", onClick: () => {
                        resubmitRequest(request.id);
                        toast.success(t('toast.resubmitted'));
                    }, children: t('requests.resubmit') }) })) : null, _jsx(ReasonDialog, { open: reasonOpen, title: t('requests.changeTitle'), onOpenChange: setReasonOpen, onConfirm: (reason) => {
                    saveRequest(request.id, patchFromDraft());
                    requestChanges(request.id, reason);
                    toast.success(t('toast.changesRequested'));
                } })] }));
}
function LocalizedFields({ label, value, disabled, onChange, }) {
    const { t } = useI18n();
    return (_jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [_jsx(Field, { label: `${label} · ${t('common.en')}`, children: _jsx(Input, { value: value.en, disabled: disabled, onChange: (event) => onChange('en', event.target.value) }) }), _jsx(Field, { label: `${label} · ${t('common.ar')}`, children: _jsx(Input, { value: value.ar, disabled: disabled, dir: "rtl", onChange: (event) => onChange('ar', event.target.value) }) })] }));
}
