import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Dialog, DialogContent, DialogHeader, DialogTitle, } from '@/components/ui/dialog';
import { pick, snapshotTrip } from '../domain/derive.ts';
import { formatDateTime } from '../lib/format.ts';
import { useI18n } from '../i18n/language.tsx';
import { StatusBadge } from './status-badge.tsx';
export function TripHistoryDialog({ trip, request, open, onOpenChange, }) {
    const { t, locale } = useI18n();
    const events = trip && request ? snapshotTrip(trip, request).events : [];
    return (_jsx(Dialog, { open: open, onOpenChange: onOpenChange, children: _jsxs(DialogContent, { children: [_jsx(DialogHeader, { children: _jsx(DialogTitle, { children: t('common.history') }) }), events.length === 0 ? (_jsx("p", { className: "text-sm text-slate-600", children: t('trips.noEvents') })) : (_jsx("ol", { className: "grid gap-3", children: events.map((event) => (_jsxs("li", { className: "flex items-start justify-between gap-3 border-b pb-3 last:border-0", children: [_jsxs("div", { children: [_jsx(StatusBadge, { status: event.action }), _jsx("p", { className: "mt-2 text-sm text-slate-800", children: pick(locale, event.destination) })] }), _jsx("time", { className: "text-sm text-slate-500", children: formatDateTime(event.at, locale) })] }, event.id))) }))] }) }));
}
