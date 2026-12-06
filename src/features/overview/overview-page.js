import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis, } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { last14Days, pick, projectStatus, snapshotTrip } from '../../domain/derive.ts';
import { formatDayLabel } from '../../lib/format.ts';
import { useI18n } from '../../i18n/language.tsx';
import { useDemo } from '../../store/demo-store.tsx';
import { PageHeader } from '../../components/blocks.tsx';
const requestStatuses = ['pending', 'change_requested', 'approved'];
const quotationStatuses = ['draft', 'sent', 'rejected', 'approved'];
export function OverviewPage() {
    const { t, locale } = useI18n();
    const { state, can } = useDemo();
    const showRequests = can('requests', 'view');
    const showQuotations = can('quotations', 'view');
    const showBookings = can('bookings', 'view');
    const showTrips = can('trips', 'view');
    const pending = state.requests.filter((request) => request.status === 'pending').length;
    const changes = state.requests.filter((request) => request.status === 'change_requested').length;
    const waiting = state.quotations.filter((quotation) => quotation.status === 'sent').length;
    const activeProjects = state.projects.filter((project) => {
        const status = projectStatus(project, state);
        return status === 'scheduled' || status === 'in_progress';
    }).length;
    const departedTrips = state.trips.filter((trip) => {
        const project = state.projects.find((item) => item.id === trip.projectId);
        const request = state.requests.find((item) => item.id === project?.requestId);
        if (!request)
            return false;
        return snapshotTrip(trip, request).latest?.action === 'departed';
    }).length;
    const cards = [
        showRequests
            ? { label: t('cards.pending'), value: pending, to: '/requests?status=pending' }
            : null,
        showRequests
            ? { label: t('cards.changeRequests'), value: changes, to: '/requests?status=change_requested' }
            : null,
        showQuotations
            ? { label: t('cards.waiting'), value: waiting, to: '/quotations?status=sent' }
            : null,
        showBookings
            ? { label: t('cards.activeProjects'), value: activeProjects, to: '/bookings?status=active' }
            : null,
        showTrips
            ? { label: t('cards.departedTrips'), value: departedTrips, to: '/trips?action=departed' }
            : null,
    ].filter((card) => card !== null);
    const requestsByStatus = requestStatuses.map((status) => ({
        name: t(`status.${status}`),
        count: state.requests.filter((request) => request.status === status).length,
    }));
    const quotationsByStatus = quotationStatuses.map((status) => ({
        name: t(`status.${status}`),
        count: state.quotations.filter((quotation) => quotation.status === status).length,
    }));
    const byCity = state.cities.map((city) => ({
        name: pick(locale, city.name),
        count: state.requests.filter((request) => request.cityId === city.id).length,
    }));
    const events = last14Days().map((day) => {
        const flat = state.trips.flatMap((trip) => trip.events);
        return {
            day: formatDayLabel(day, locale),
            departed: flat.filter((event) => event.action === 'departed' && event.at.slice(0, 10) === day).length,
            arrived: flat.filter((event) => event.action === 'arrived' && event.at.slice(0, 10) === day).length,
        };
    });
    return (_jsxs("div", { children: [_jsx(PageHeader, { title: t('overview.title'), subtitle: t('overview.subtitle') }), _jsx("div", { className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-3", children: cards.map((card) => (_jsxs(Link, { to: card.to, className: "rounded-xl border bg-white p-4 shadow-sm transition hover:border-brand", children: [_jsx("p", { className: "text-sm text-slate-500", children: card.label }), _jsx("p", { className: "mt-2 text-3xl font-semibold text-ink", children: card.value })] }, card.to))) }), _jsxs("div", { className: "mt-6 grid gap-4 xl:grid-cols-2", children: [showRequests ? (_jsx(ChartCard, { title: t('charts.requestsByStatus'), children: _jsx(HorizontalBars, { data: requestsByStatus }) })) : null, showQuotations ? (_jsx(ChartCard, { title: t('charts.quotationsByStatus'), children: _jsx(HorizontalBars, { data: quotationsByStatus }) })) : null, showRequests ? (_jsx(ChartCard, { title: t('charts.byCity'), children: _jsx(HorizontalBars, { data: byCity }) })) : null, showTrips ? (_jsx(ChartCard, { title: t('charts.eventsOverTime'), children: _jsx("div", { className: "h-64", children: _jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(BarChart, { data: events, children: [_jsx(CartesianGrid, { stroke: "#e2e8f0", vertical: false }), _jsx(XAxis, { dataKey: "day", stroke: "#64748b", fontSize: 12 }), _jsx(YAxis, { allowDecimals: false, stroke: "#64748b", fontSize: 12 }), _jsx(Tooltip, {}), _jsx(Legend, {}), _jsx(Bar, { dataKey: "departed", name: t('status.departed'), fill: "#1d4e89", radius: 3 }), _jsx(Bar, { dataKey: "arrived", name: t('status.arrived'), fill: "#0f766e", radius: 3 })] }) }) }) })) : null] })] }));
}
function ChartCard({ title, children }) {
    return (_jsxs(Card, { className: "bg-white", children: [_jsx(CardHeader, { children: _jsx(CardTitle, { className: "text-base", children: title }) }), _jsx(CardContent, { children: children })] }));
}
function HorizontalBars({ data }) {
    return (_jsx("div", { className: "h-64", children: _jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(BarChart, { data: data, layout: "vertical", margin: { left: 8, right: 8 }, children: [_jsx(CartesianGrid, { stroke: "#e2e8f0", horizontal: false }), _jsx(XAxis, { type: "number", allowDecimals: false, stroke: "#64748b", fontSize: 12 }), _jsx(YAxis, { type: "category", dataKey: "name", width: 128, stroke: "#64748b", fontSize: 12 }), _jsx(Tooltip, {}), _jsx(Bar, { dataKey: "count", fill: "#1d4e89", radius: 4 })] }) }) }));
}
