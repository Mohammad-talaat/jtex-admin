import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Eye, ListFilter, MapPin } from 'lucide-react'
import type { LegacyColumnDef } from '@tanstack/react-table/legacy'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { DataTable } from '../../components/data-table.tsx'
import { FilterChips, PageHeader } from '../../components/blocks.tsx'
import { StatusBadge } from '../../components/status-badge.tsx'
import { TripHistoryDialog } from '../../components/trip-history-dialog.tsx'
import { byId, latestEvent, pick, rideEnds } from '../../domain/derive.ts'
import type { Trip, TripEvent, TripEventAction } from '../../domain/types.ts'
import { formatDate } from '../../lib/format.ts'
import { useI18n } from '../../i18n/language.tsx'
import { useDemo } from '../../store/demo-store.tsx'

type GroupBy = 'quotation' | 'vehicle' | 'client'

function groupingFrom(value: string | null): GroupBy {
  if (value === 'vehicle' || value === 'client') return value
  return 'quotation'
}

type TripRow = {
  id: string
  quotationId: string
  guest: string
  date: string
  dateSort: string
  hasGuest: boolean
  hasBags: boolean
  baggage: string
  from: string
  to: string
  scheduled: string
  action: TripEventAction | null
}

type TripGroup = {
  id: string
  title: string
  rows: TripRow[]
}

function formatClock(time: string) {
  const match = /^(\d{2}):(\d{2})/.exec(time)
  if (!match) return ''
  const hour = Number(match[1])
  const suffix = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 || 12
  return `${String(hour12).padStart(2, '0')}:${match[2]} ${suffix}`
}

export function TripsPage() {
  const { t, locale, dir } = useI18n()
  const { state } = useDemo()
  const [params, setParams] = useSearchParams()
  const action = params.get('action') ?? 'all'
  const quotationFilter = params.get('quotation')
  const grouping = groupingFrom(params.get('group'))
  const [historyId, setHistoryId] = useState<string | null>(null)
  const [detailId, setDetailId] = useState<string | null>(null)

  function setQuery(key: 'action' | 'group', value: string, clear: string) {
    const nextParams = new URLSearchParams(params)
    if (value === clear) nextParams.delete(key)
    else nextParams.set(key, value)
    setParams(nextParams)
  }

  const groups = useMemo<TripGroup[]>(() => {
    const buckets = new Map<string, TripGroup>()

    function add(key: string, title: string, row: TripRow) {
      const bucket = buckets.get(key) ?? { id: key, title, rows: [] }
      bucket.rows.push(row)
      buckets.set(key, bucket)
    }

    for (const trip of state.trips) {
      const project = byId(state.projects, trip.projectId)
      const request = byId(state.requests, project?.requestId)
      const latest = latestEvent(trip)
      if (action !== 'all' && latest?.action !== action) continue
      const ride = request?.rides.find((item) => item.id === trip.rideId)
      const ends = request ? rideEnds(trip, request) : null
      const when = ride?.date || request?.startDate || ''
      const guestNames = request
        ? request.guests.filter((guest) => trip.guestIds.includes(guest.id))
        : []
      const quotationId = project?.quotationId ?? ''
      if (quotationFilter && quotationId !== quotationFilter) continue
      const row: TripRow = {
        id: trip.id,
        quotationId,
        guest: guestNames.map((guest) => pick(locale, guest.name)).join(', '),
        hasGuest: guestNames.length > 0,
        date: when ? formatDate(when, locale) : t('common.none'),
        dateSort: `${when}T${ride?.time || '00:00'}`,
        hasBags: trip.bags,
        baggage: trip.bags ? t('common.baggage') : t('common.none'),
        from: ends ? pick(locale, ends.from) : t('common.none'),
        to: ends ? pick(locale, ends.to) : t('common.none'),
        scheduled: ride?.time ? formatClock(ride.time) : t('common.none'),
        action: latest?.action ?? null,
      }
      if (grouping === 'vehicle') {
        const vehicle = byId(state.vehicles, trip.vehicleId)
        add(trip.vehicleId, vehicle?.code || t('common.none'), row)
      } else if (grouping === 'client') {
        const client = byId(state.clients, request?.clientId)
        add(request?.clientId || 'none', client ? pick(locale, client.name) : t('common.none'), row)
      } else {
        add(quotationId || trip.projectId, quotationId || t('common.none'), row)
      }
    }

    return [...buckets.values()]
      .map((group) => ({
        ...group,
        rows: [...group.rows].sort((a, b) => a.dateSort.localeCompare(b.dateSort) || a.id.localeCompare(b.id)),
      }))
      .sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }))
  }, [action, grouping, locale, quotationFilter, state, t])

  const columns = useMemo<LegacyColumnDef<TripRow>[]>(
    () => [
      {
        accessorKey: 'id',
        header: t('trips.tripId'),
        cell: ({ row }) => (
          <button
            type="button"
            className="font-semibold text-brand underline decoration-brand/50 decoration-2 underline-offset-4 hover:decoration-brand"
            onClick={() => setDetailId(row.original.id)}
          >
            {row.original.id}
          </button>
        ),
      },
      {
        accessorKey: 'guest',
        header: t('common.guest'),
        cell: ({ row }) => (row.original.hasGuest ? row.original.guest : t('common.none')),
      },
      { accessorKey: 'date', header: t('trips.date') },
      {
        accessorKey: 'baggage',
        header: t('common.baggage'),
        meta: { align: 'center' },
        cell: ({ row }) => (
          <div className="flex justify-center">
            {row.original.hasBags ? (
              <span className="inline-flex rounded-md bg-ink px-2 py-1 text-xs font-medium text-white">
                {row.original.baggage}
              </span>
            ) : (
              row.original.baggage
            )}
          </div>
        ),
      },
      { accessorKey: 'from', header: t('common.currentDestination') },
      { accessorKey: 'to', header: t('common.nextDestination') },
      {
        accessorKey: 'scheduled',
        header: t('trips.scheduledTime'),
        cell: ({ row }) => <span dir="ltr">{row.original.scheduled}</span>,
      },
      {
        accessorKey: 'action',
        header: t('common.latestAction'),
        cell: ({ row }) => (row.original.action ? <StatusBadge status={row.original.action} /> : t('common.none')),
      },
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
            onClick={() => setHistoryId(row.original.id)}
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
  const detailTrip = byId(state.trips, detailId) ?? null

  return (
    <div>
      <PageHeader title={t('trips.title')} subtitle={t('trips.subtitle')} />
      <div className="mb-10 flex w-full items-center justify-between gap-3">
        <div className="[&>div]:mb-0">
          <FilterChips
            value={action}
            onChange={(next) => setQuery('action', next, 'all')}
            onReset={() => {
              const nextParams = new URLSearchParams(params)
              nextParams.delete('action')
              nextParams.delete('quotation')
              setParams(nextParams)
            }}
            options={[
              { value: 'all', label: t('common.all') },
              { value: 'departed', label: t('status.departed') },
              { value: 'arrived', label: t('status.arrived') },
            ]}
          />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="-me-4 flex shrink-0 items-center gap-2 rounded-lg border bg-white px-2 py-1 text-sm font-medium text-ink shadow-sm sm:-me-6"
            >
              <span>{t('trips.groupBy')}</span>
              <span
                className={`inline-flex size-8 items-center justify-center rounded-lg border bg-white ${
                  grouping === 'quotation' ? 'border-border text-ink' : 'border-brand text-brand'
                }`}
              >
                <ListFilter className="size-4" />
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-44">
            <DropdownMenuRadioGroup
              value={grouping}
              onValueChange={(next) => setQuery('group', next, 'quotation')}
            >
              <DropdownMenuRadioItem value="quotation">{t('common.quotation')}</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="vehicle">{t('common.vehicle')}</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="client">{t('common.client')}</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {groups.length === 0 ? (
        <p className="rounded-xl border bg-white px-4 py-10 text-center text-sm text-slate-500">{t('common.empty')}</p>
      ) : (
        <div className="grid gap-12">
          {groups.map((group) => (
            <section key={group.id}>
              <div className="mb-8 flex items-center gap-3">
                <h2 className="text-sm font-semibold text-ink">
                  {grouping === 'quotation' && group.id.startsWith('QTN-') ? (
                    <Link
                      to={`/quotations/${group.id}`}
                      className="text-brand underline decoration-brand/50 decoration-2 underline-offset-4 hover:decoration-brand"
                    >
                      {`${t('common.quotation')}- ${group.id.slice(4)}`}
                    </Link>
                  ) : (
                    group.title
                  )}
                </h2>
                <span className="text-xs text-slate-500">
                  {t(group.rows.length === 1 ? 'quotations.tripCountOne' : 'quotations.tripCount', {
                    count: group.rows.length,
                  })}
                </span>
              </div>
              <DataTable data={group.rows} columns={columns} empty={t('common.empty')} />
            </section>
          ))}
        </div>
      )}
      <TripHistoryDialog
        trip={historyTrip}
        request={historyRequest}
        open={Boolean(historyTrip)}
        onOpenChange={(open) => !open && setHistoryId(null)}
      />
      <Sheet open={Boolean(detailTrip)} onOpenChange={(open) => !open && setDetailId(null)}>
        <SheetContent
          side={dir === 'rtl' ? 'left' : 'right'}
          className="w-full overflow-y-auto p-6 data-[side=left]:sm:max-w-md data-[side=right]:sm:max-w-md"
        >
          {detailTrip ? <TripDetail trip={detailTrip} /> : null}
        </SheetContent>
      </Sheet>
    </div>
  )
}

function stampOf(events: TripEvent[], action: TripEventAction) {
  const match = events
    .filter((item) => item.action === action)
    .sort((a, b) => a.at.localeCompare(b.at))
    .at(-1)
  return match?.at ?? ''
}

function formatStamp(iso: string, locale: 'en' | 'ar') {
  if (!iso) return ''
  const clock = formatClock(iso.slice(11, 16))
  return clock ? `${formatDate(iso.slice(0, 10), locale)}, ${clock}` : formatDate(iso.slice(0, 10), locale)
}

function TripDetail({ trip }: { trip: Trip }) {
  const { t, locale } = useI18n()
  const { state } = useDemo()
  const vehicle = byId(state.vehicles, trip.vehicleId)
  const driver = byId(state.drivers, trip.driverId)
  const escort = byId(state.escorts, trip.escortId)
  const project = byId(state.projects, trip.projectId)
  const request = byId(state.requests, project?.requestId)
  const ends = request ? rideEnds(trip, request) : null
  const from = ends ? pick(locale, ends.from) : t('common.none')
  const to = ends ? pick(locale, ends.to) : t('common.none')
  const departedAt = formatStamp(stampOf(trip.events, 'departed'), locale)
  const arrivedAt = formatStamp(stampOf(trip.events, 'arrived'), locale)
  const fields: Array<{ label: string; value: string; ltr?: boolean }> = [
    { label: t('trips.tripId'), value: trip.id },
    { label: t('trips.assignedVehicle'), value: vehicle?.code || t('common.none') },
    { label: t('common.plate'), value: vehicle?.plate || t('common.none') },
    { label: t('trips.assignedDriver'), value: driver ? pick(locale, driver.name) : t('common.none') },
    { label: t('trips.driverPhone'), value: driver?.phone || t('common.none'), ltr: true },
    { label: t('trips.assignedEscort'), value: escort ? pick(locale, escort.name) : t('common.none') },
  ]
  return (
    <div className="grid gap-5">
      <SheetHeader className="p-0 pe-10">
        <SheetTitle>{trip.id}</SheetTitle>
        <p className="text-sm text-slate-500">{t('trips.assignment')}</p>
      </SheetHeader>
      <dl className="divide-y overflow-hidden rounded-xl border">
        {fields.map((field) => (
          <div key={field.label} className="grid gap-1 px-4 py-3">
            <dt className="text-xs text-slate-500">{field.label}</dt>
            <dd className="font-medium text-ink" dir={field.ltr ? 'ltr' : undefined}>
              {field.value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="rounded-xl border bg-white px-3">
        <div className="flex gap-3">
          <div className="flex w-5 flex-col items-center py-4">
            <span className="size-2.5 rounded-full border-2 border-blue-600" />
            <span className="my-1 w-px flex-1 border-s border-dashed border-slate-300" />
            <MapPin className="size-4 text-emerald-600" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="border-b py-3.5 text-sm font-medium text-ink">{from}</p>
            <p className="py-3.5 text-sm font-medium text-ink">{to}</p>
          </div>
        </div>
      </div>
      <div>
        <p className="mb-2 text-xs font-medium text-slate-500">{t('common.activity')}</p>
        <ul className="divide-y overflow-hidden rounded-xl border bg-white">
          <li className="flex items-start gap-3 px-3 py-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700">
              <span className="size-2.5 rounded-full border-2 border-current" />
            </span>
            <div className="min-w-0">
              <p className="font-medium text-ink">{from}</p>
              <p className="mt-0.5 text-sm">
                <span className="font-medium text-blue-700">{t('status.departed')}</span>
                <span className="text-slate-400"> · </span>
                <time className="text-slate-500" dir="ltr">
                  {departedAt || t('common.none')}
                </time>
              </p>
            </div>
          </li>
          <li className="flex items-start gap-3 px-3 py-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <MapPin className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="font-medium text-ink">{to}</p>
              <p className="mt-0.5 text-sm">
                <span className="font-medium text-emerald-700">{t('status.arrived')}</span>
                <span className="text-slate-400"> · </span>
                <time className="text-slate-500" dir="ltr">
                  {arrivedAt || t('common.none')}
                </time>
              </p>
            </div>
          </li>
        </ul>
      </div>
    </div>
  )
}
