import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { DataTable } from '../../components/data-table.tsx';
import { FilterChips, PageHeader } from '../../components/blocks.tsx';
import { StatusBadge } from '../../components/status-badge.tsx';
import { byId, pick, projectStatus } from '../../domain/derive.ts';
import { formatDate } from '../../lib/format.ts';
import { useI18n } from '../../i18n/language.tsx';
import { useDemo } from '../../store/demo-store.tsx';
export function BookingsPage() {
    const { t, locale } = useI18n();
    const { state } = useDemo();
    const [params, setParams] = useSearchParams();
    const navigate = useNavigate();
    const status = params.get('status') ?? 'all';
    const rows = useMemo(() => {
        return state.projects
            .map((project) => {
            const request = byId(state.requests, project.requestId);
            const city = byId(state.cities, request?.cityId);
            const derived = projectStatus(project, state);
            return {
                id: project.id,
                status: derived,
                guest: request ? pick(locale, request.guestName) : '',
                city: city ? pick(locale, city.name) : '',
                start: request ? formatDate(request.startDate, locale) : '',
                route: request ? `${pick(locale, request.pickup)} → ${pick(locale, request.dropoff)}` : '',
            };
        })
            .filter((row) => {
            if (status === 'all')
                return true;
            if (status === 'active')
                return row.status === 'scheduled' || row.status === 'in_progress';
            return row.status === status;
        });
    }, [locale, state, status]);
    const columns = useMemo(() => [
        { accessorKey: 'id', header: t('common.project') },
        {
            accessorKey: 'status',
            header: t('common.status'),
            cell: ({ row }) => _jsx(StatusBadge, { status: row.original.status }),
        },
        { accessorKey: 'guest', header: t('common.guest') },
        { accessorKey: 'city', header: t('common.city') },
        { accessorKey: 'start', header: t('common.startDate') },
        { accessorKey: 'route', header: t('common.route') },
    ], [t]);
    return (_jsxs("div", { children: [_jsx(PageHeader, { title: t('bookings.title'), subtitle: t('bookings.subtitle') }), _jsx(FilterChips, { value: status, onChange: (next) => {
                    const nextParams = new URLSearchParams(params);
                    if (next === 'all')
                        nextParams.delete('status');
                    else
                        nextParams.set('status', next);
                    setParams(nextParams);
                }, options: [
                    { value: 'all', label: t('common.all') },
                    { value: 'active', label: t('filters.active') },
                    { value: 'scheduled', label: t('status.scheduled') },
                    { value: 'in_progress', label: t('status.in_progress') },
                    { value: 'completed', label: t('status.completed') },
                ] }), _jsx(DataTable, { data: rows, columns: columns, empty: t('common.empty'), onRowClick: (row) => navigate(`/bookings/${row.id}`) })] }));
}
