import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable } from '../../components/data-table.tsx';
import { FilterChips, PageHeader } from '../../components/blocks.tsx';
import { StatusBadge } from '../../components/status-badge.tsx';
import { TripHistoryDialog } from '../../components/trip-history-dialog.tsx';
import { byId, pick, snapshotTrip } from '../../domain/derive.ts';
import { formatDateTime } from '../../lib/format.ts';
import { useI18n } from '../../i18n/language.tsx';
import { useDemo } from '../../store/demo-store.tsx';
export function TripsPage() {
    const { t, locale } = useI18n();
    const { state } = useDemo();
    const [params, setParams] = useSearchParams();
    const action = params.get('action') ?? 'all';
    const [historyId, setHistoryId] = useState(null);
    const rows = useMemo(() => {
        return state.trips
            .map((trip) => {
            const project = byId(state.projects, trip.projectId);
            const request = byId(state.requests, project?.requestId);
            const vehicle = byId(state.vehicles, trip.vehicleId);
            const driver = byId(state.drivers, trip.driverId);
            const snap = request
                ? snapshotTrip(trip, request)
                : { current: null, next: null, enRoute: false, latest: null };
            const latest = snap.latest;
            return {
                id: trip.id,
                projectId: trip.projectId,
                vehicle: vehicle?.code ?? '',
                driver: driver ? pick(locale, driver.name) : '',
                current: snap.enRoute ? t('common.enRoute') : snap.current ? pick(locale, snap.current) : t('common.none'),
                next: snap.next ? pick(locale, snap.next) : t('common.none'),
                action: latest?.action ?? null,
                time: latest ? formatDateTime(latest.at, locale) : t('common.none'),
            };
        })
            .filter((row) => action === 'all' || row.action === action);
    }, [action, locale, state, t]);
    const columns = useMemo(() => [
        { accessorKey: 'projectId', header: t('common.project') },
        { accessorKey: 'vehicle', header: t('common.vehicle') },
        { accessorKey: 'driver', header: t('common.driver') },
        { accessorKey: 'current', header: t('common.currentDestination') },
        { accessorKey: 'next', header: t('common.nextDestination') },
        {
            accessorKey: 'action',
            header: t('common.latestAction'),
            cell: ({ row }) => (row.original.action ? _jsx(StatusBadge, { status: row.original.action }) : t('common.none')),
        },
        { accessorKey: 'time', header: t('common.timestamp') },
        {
            id: 'activity',
            header: t('common.activity'),
            enableSorting: false,
            cell: ({ row }) => (_jsx(Button, { type: "button", variant: "ghost", size: "icon", "aria-label": t('trips.openHistory'), onClick: (event) => {
                    event.stopPropagation();
                    setHistoryId(row.original.id);
                }, children: _jsx(Eye, {}) })),
        },
    ], [t]);
    const historyTrip = byId(state.trips, historyId) ?? null;
    const historyProject = byId(state.projects, historyTrip?.projectId);
    const historyRequest = byId(state.requests, historyProject?.requestId) ?? null;
    return (_jsxs("div", { children: [_jsx(PageHeader, { title: t('trips.title'), subtitle: t('trips.subtitle') }), _jsx(FilterChips, { value: action, onChange: (next) => {
                    const nextParams = new URLSearchParams(params);
                    if (next === 'all')
                        nextParams.delete('action');
                    else
                        nextParams.set('action', next);
                    setParams(nextParams);
                }, options: [
                    { value: 'all', label: t('common.all') },
                    { value: 'departed', label: t('status.departed') },
                    { value: 'arrived', label: t('status.arrived') },
                ] }), _jsx(DataTable, { data: rows, columns: columns, empty: t('common.empty') }), _jsx(TripHistoryDialog, { trip: historyTrip, request: historyRequest, open: Boolean(historyTrip), onOpenChange: (open) => !open && setHistoryId(null) })] }));
}
