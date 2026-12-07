import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import type { LegacyColumnDef } from '@tanstack/react-table/legacy'
import { DataTable } from '../../components/data-table.tsx'
import { FilterChips, PageHeader } from '../../components/blocks.tsx'
import { StatusBadge } from '../../components/status-badge.tsx'
import { byId, guestSummary, pick, projectStatus } from '../../domain/derive.ts'
import type { ProjectStatus } from '../../domain/types.ts'
import { formatDate } from '../../lib/format.ts'
import { useI18n } from '../../i18n/language.tsx'
import { useDemo } from '../../store/demo-store.tsx'

type BookingRow = {
  id: string
  status: ProjectStatus
  guest: string
  city: string
  start: string
  route: string
}

export function BookingsPage() {
  const { t, locale } = useI18n()
  const { state } = useDemo()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const status = params.get('status') ?? 'all'

  const rows = useMemo<BookingRow[]>(() => {
    return state.projects
      .map((project) => {
        const request = byId(state.requests, project.requestId)
        const city = byId(state.cities, request?.cityId)
        const derived = projectStatus(project, state)
        return {
          id: project.id,
          status: derived,
          guest: request ? guestSummary(locale, request) : '',
          city: city ? pick(locale, city.name) : '',
          start: request ? formatDate(request.startDate, locale) : '',
          route: request?.rides[0]
            ? `${pick(locale, request.rides[0].from)} → ${pick(locale, request.rides[0].to)}`
            : '',
        }
      })
      .filter((row) => {
        if (status === 'all') return true
        if (status === 'active') return row.status === 'scheduled' || row.status === 'in_progress'
        return row.status === status
      })
  }, [locale, state, status])

  const columns = useMemo<LegacyColumnDef<BookingRow>[]>(
    () => [
      { accessorKey: 'id', header: t('common.project') },
      {
        accessorKey: 'status',
        header: t('common.status'),
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      { accessorKey: 'guest', header: t('common.guest') },
      { accessorKey: 'city', header: t('common.city') },
      { accessorKey: 'start', header: t('common.startDate') },
      { accessorKey: 'route', header: t('common.route') },
    ],
    [t],
  )

  return (
    <div>
      <PageHeader title={t('bookings.title')} subtitle={t('bookings.subtitle')} />
      <FilterChips
        value={status}
        onChange={(next) => {
          const nextParams = new URLSearchParams(params)
          if (next === 'all') nextParams.delete('status')
          else nextParams.set('status', next)
          setParams(nextParams)
        }}
        options={[
          { value: 'all', label: t('common.all') },
          { value: 'active', label: t('filters.active') },
          { value: 'scheduled', label: t('status.scheduled') },
          { value: 'in_progress', label: t('status.in_progress') },
          { value: 'completed', label: t('status.completed') },
        ]}
      />
      <DataTable
        data={rows}
        columns={columns}
        empty={t('common.empty')}
        onRowClick={(row) => navigate(`/bookings/${row.id}`)}
      />
    </div>
  )
}
