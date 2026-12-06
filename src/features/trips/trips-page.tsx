import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Eye } from 'lucide-react'
import type { LegacyColumnDef } from '@tanstack/react-table/legacy'
import { Button } from '@/components/ui/button'
import { DataTable } from '../../components/data-table.tsx'
import { FilterChips, PageHeader } from '../../components/blocks.tsx'
import { StatusBadge } from '../../components/status-badge.tsx'
import { TripHistoryDialog } from '../../components/trip-history-dialog.tsx'
import { byId, pick, snapshotTrip } from '../../domain/derive.ts'
import type { TripEventAction } from '../../domain/types.ts'
import { formatDateTime } from '../../lib/format.ts'
import { useI18n } from '../../i18n/language.tsx'
import { useDemo } from '../../store/demo-store.tsx'

type TripRow = {
  id: string
  projectId: string
  vehicle: string
  driver: string
  current: string
  next: string
  action: TripEventAction | null
  time: string
}

export function TripsPage() {
  const { t, locale } = useI18n()
  const { state } = useDemo()
  const [params, setParams] = useSearchParams()
  const action = params.get('action') ?? 'all'
  const [historyId, setHistoryId] = useState<string | null>(null)

  const rows = useMemo<TripRow[]>(() => {
    return state.trips
      .map((trip) => {
        const project = byId(state.projects, trip.projectId)
        const request = byId(state.requests, project?.requestId)
        const vehicle = byId(state.vehicles, trip.vehicleId)
        const driver = byId(state.drivers, trip.driverId)
        const snap = request
          ? snapshotTrip(trip, request)
          : { current: null, next: null, enRoute: false, latest: null }
        const latest = snap.latest
        return {
          id: trip.id,
          projectId: trip.projectId,
          vehicle: vehicle?.code ?? '',
          driver: driver ? pick(locale, driver.name) : '',
          current: snap.enRoute ? t('common.enRoute') : snap.current ? pick(locale, snap.current) : t('common.none'),
          next: snap.next ? pick(locale, snap.next) : t('common.none'),
          action: latest?.action ?? null,
          time: latest ? formatDateTime(latest.at, locale) : t('common.none'),
        }
      })
      .filter((row) => action === 'all' || row.action === action)
  }, [action, locale, state, t])

  const columns = useMemo<LegacyColumnDef<TripRow>[]>(
    () => [
      { accessorKey: 'projectId', header: t('common.project') },
      { accessorKey: 'vehicle', header: t('common.vehicle') },
      { accessorKey: 'driver', header: t('common.driver') },
      { accessorKey: 'current', header: t('common.currentDestination') },
      { accessorKey: 'next', header: t('common.nextDestination') },
      {
        accessorKey: 'action',
        header: t('common.latestAction'),
        cell: ({ row }) => (row.original.action ? <StatusBadge status={row.original.action} /> : t('common.none')),
      },
      { accessorKey: 'time', header: t('common.timestamp') },
      {
        id: 'activity',
        header: t('common.activity'),
        enableSorting: false,
        cell: ({ row }) => (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t('trips.openHistory')}
            onClick={(event) => {
              event.stopPropagation()
              setHistoryId(row.original.id)
            }}
          >
            <Eye />
          </Button>
        ),
      },
    ],
    [t],
  )

  const historyTrip = byId(state.trips, historyId) ?? null
  const historyProject = byId(state.projects, historyTrip?.projectId)
  const historyRequest = byId(state.requests, historyProject?.requestId) ?? null

  return (
    <div>
      <PageHeader title={t('trips.title')} subtitle={t('trips.subtitle')} />
      <FilterChips
        value={action}
        onChange={(next) => {
          const nextParams = new URLSearchParams(params)
          if (next === 'all') nextParams.delete('action')
          else nextParams.set('action', next)
          setParams(nextParams)
        }}
        options={[
          { value: 'all', label: t('common.all') },
          { value: 'departed', label: t('status.departed') },
          { value: 'arrived', label: t('status.arrived') },
        ]}
      />
      <DataTable data={rows} columns={columns} empty={t('common.empty')} />
      <TripHistoryDialog
        trip={historyTrip}
        request={historyRequest}
        open={Boolean(historyTrip)}
        onOpenChange={(open) => !open && setHistoryId(null)}
      />
    </div>
  )
}
