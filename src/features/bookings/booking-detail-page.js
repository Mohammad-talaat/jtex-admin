import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ChevronRight, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '../../components/blocks.tsx';
import { StatusBadge } from '../../components/status-badge.tsx';
import { TripHistoryDialog } from '../../components/trip-history-dialog.tsx';
import { byId, pick, projectStatus, snapshotTrip } from '../../domain/derive.ts';
import { formatDate, formatDateTime } from '../../lib/format.ts';
import { useI18n } from '../../i18n/language.tsx';
import { useDemo } from '../../store/demo-store.tsx';
export function BookingDetailPage() {
    const { id } = useParams();
    const { t, locale } = useI18n();
    const { state } = useDemo();
    const navigate = useNavigate();
    const project = byId(state.projects, id);
    const request = byId(state.requests, project?.requestId);
    const [historyId, setHistoryId] = useState(null);
    if (!project || !request) {
        return (_jsxs("div", { children: [_jsx(PageHeader, { title: t('bookings.title') }), _jsx("p", { className: "text-sm text-slate-600", children: t('common.empty') })] }));
    }
    const client = byId(state.clients, request.clientId);
    const city = byId(state.cities, request.cityId);
    const status = projectStatus(project, state);
    const trips = state.trips.filter((trip) => trip.projectId === project.id);
    const historyTrip = trips.find((trip) => trip.id === historyId) ?? null;
    return (_jsxs("div", { className: "grid gap-6", children: [_jsx(PageHeader, { title: project.id, subtitle: client ? pick(locale, client.name) : undefined, children: _jsx(StatusBadge, { status: status }) }), _jsxs(Button, { type: "button", variant: "ghost", className: "w-fit px-0", onClick: () => navigate('/bookings'), children: [_jsx(ChevronRight, { className: "rotate-180 rtl:rotate-0" }), t('common.back')] }), _jsx("section", { className: "rounded-xl border bg-white p-4", children: _jsxs("dl", { className: "grid gap-3 text-sm sm:grid-cols-2", children: [_jsxs("div", { children: [_jsx("dt", { className: "text-slate-500", children: t('bookings.sourceRequest') }), _jsx("dd", { className: "font-medium", children: request.id })] }), _jsxs("div", { children: [_jsx("dt", { className: "text-slate-500", children: t('bookings.sourceQuotation') }), _jsx("dd", { children: _jsx(Link, { className: "font-medium text-brand", to: `/quotations/${project.quotationId}`, children: project.quotationId }) })] }), _jsxs("div", { children: [_jsx("dt", { className: "text-slate-500", children: t('common.guest') }), _jsx("dd", { className: "font-medium", children: pick(locale, request.guestName) })] }), _jsxs("div", { children: [_jsx("dt", { className: "text-slate-500", children: t('common.phone') }), _jsx("dd", { className: "font-medium", children: request.guestPhone })] }), _jsxs("div", { children: [_jsx("dt", { className: "text-slate-500", children: t('common.city') }), _jsx("dd", { className: "font-medium", children: city ? pick(locale, city.name) : '' })] }), _jsxs("div", { children: [_jsx("dt", { className: "text-slate-500", children: t('common.startDate') }), _jsx("dd", { className: "font-medium", children: formatDate(request.startDate, locale) })] }), _jsxs("div", { children: [_jsx("dt", { className: "text-slate-500", children: t('common.pickup') }), _jsx("dd", { className: "font-medium", children: pick(locale, request.pickup) })] }), _jsxs("div", { children: [_jsx("dt", { className: "text-slate-500", children: t('common.dropoff') }), _jsx("dd", { className: "font-medium", children: pick(locale, request.dropoff) })] })] }) }), _jsxs("section", { children: [_jsx("h2", { className: "mb-3 text-base font-semibold text-ink", children: t('bookings.trips') }), _jsx("div", { className: "overflow-hidden rounded-xl border bg-white", children: _jsxs("table", { className: "w-full text-sm", children: [_jsx("thead", { className: "bg-slate-50 text-start text-slate-500", children: _jsxs("tr", { children: [_jsx("th", { className: "px-3 py-2 font-medium", children: t('common.vehicle') }), _jsx("th", { className: "px-3 py-2 font-medium", children: t('common.driver') }), _jsx("th", { className: "px-3 py-2 font-medium", children: t('common.latestAction') }), _jsx("th", { className: "px-3 py-2 font-medium", children: t('common.activity') })] }) }), _jsx("tbody", { children: trips.map((trip) => {
                                        const vehicle = byId(state.vehicles, trip.vehicleId);
                                        const driver = byId(state.drivers, trip.driverId);
                                        const snap = snapshotTrip(trip, request);
                                        return (_jsxs("tr", { className: "border-t", children: [_jsx("td", { className: "px-3 py-2", children: vehicle?.code }), _jsx("td", { className: "px-3 py-2", children: driver ? pick(locale, driver.name) : '' }), _jsx("td", { className: "px-3 py-2", children: snap.latest ? (_jsxs("span", { className: "inline-flex items-center gap-2", children: [_jsx(StatusBadge, { status: snap.latest.action }), _jsx("span", { className: "text-slate-500", children: formatDateTime(snap.latest.at, locale) })] })) : (t('common.none')) }), _jsx("td", { className: "px-3 py-2", children: _jsx(Button, { type: "button", variant: "ghost", size: "icon", "aria-label": t('trips.openHistory'), onClick: () => setHistoryId(trip.id), children: _jsx(Eye, {}) }) })] }, trip.id));
                                    }) })] }) })] }), _jsx(TripHistoryDialog, { trip: historyTrip, request: request, open: Boolean(historyTrip), onOpenChange: (open) => !open && setHistoryId(null) })] }));
}
