import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { notify } from '../../lib/notify.tsx'
import { ChevronRight, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { PageHeader } from '../../components/blocks.tsx'
import { StatusBadge } from '../../components/status-badge.tsx'
import { TripHistoryDialog } from '../../components/trip-history-dialog.tsx'
import { byId, guestSummary, pick, projectStatus, snapshotTrip } from '../../domain/derive.ts'
import type { RequestRecord, RideAssignment } from '../../domain/types.ts'
import { formatDate, formatDateTime } from '../../lib/format.ts'
import { useI18n } from '../../i18n/language.tsx'
import { useDemo } from '../../store/demo-store.tsx'

function slotsFor(request: RequestRecord, assignments: RideAssignment[]) {
  return request.rides.flatMap((ride) => {
    const filled = assignments.filter((row) => row.rideId === ride.id && row.vehicleId)
    const missing = Math.max(0, ride.vehiclesNeeded - filled.length)
    const blanks: RideAssignment[] = Array.from({ length: missing }, (_, index) => ({
      id: `slot-${ride.id}-${index}`,
      rideId: ride.id,
      vehicleId: '',
      driverId: '',
      escortId: '',
      guestIds: [],
      bags: false,
    }))
    return [...filled, ...blanks]
  })
}

export function BookingDetailPage() {
  const { id } = useParams()
  const { t, locale } = useI18n()
  const { state, can, saveAssignments } = useDemo()
  const navigate = useNavigate()
  const project = byId(state.projects, id)
  const request = byId(state.requests, project?.requestId)
  const [historyId, setHistoryId] = useState<string | null>(null)
  const [rows, setRows] = useState<RideAssignment[]>([])
  const canAssign = can('quotations', 'update')

  useEffect(() => {
    if (!request || !project) return
    setRows(slotsFor(request, project.assignments))
  }, [project, request])

  if (!project || !request) {
    return (
      <div>
        <PageHeader title={t('bookings.title')} />
        <p className="text-sm text-slate-600">{t('common.empty')}</p>
      </div>
    )
  }

  const client = byId(state.clients, request.clientId)
  const city = byId(state.cities, request.cityId)
  const status = projectStatus(project, state)
  const trips = state.trips.filter((trip) => trip.projectId === project.id)
  const historyTrip = trips.find((trip) => trip.id === historyId) ?? null

  function updateRow(rowId: string, next: Partial<RideAssignment>) {
    setRows((current) => current.map((row) => (row.id === rowId ? { ...row, ...next } : row)))
  }

  return (
    <div className="grid gap-6">
      <PageHeader title={project.id} subtitle={client ? pick(locale, client.name) : undefined}>
        <StatusBadge status={status} />
      </PageHeader>
      <Button type="button" variant="ghost" className="w-fit px-0" onClick={() => navigate('/bookings')}>
        <ChevronRight className="rotate-180 rtl:rotate-0" />
        {t('common.back')}
      </Button>
      <section className="rounded-xl border bg-white p-4">
        <dl className="grid gap-3 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-slate-500">{t('bookings.sourceRequest')}</dt>
            <dd className="font-medium">{request.id}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{t('bookings.sourceQuotation')}</dt>
            <dd>
              <Link className="font-medium text-brand" to={`/quotations/${project.quotationId}`}>
                {project.quotationId}
              </Link>
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">{t('common.guests')}</dt>
            <dd className="font-medium">{guestSummary(locale, request)}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{t('common.city')}</dt>
            <dd className="font-medium">{city ? pick(locale, city.name) : ''}</dd>
          </div>
        </dl>
      </section>
      <section className="grid gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink">{t('bookings.assignTitle')}</h2>
          <p className="text-sm text-slate-600">
            {canAssign ? t('bookings.assignHelp') : t('bookings.assignLocked')}
          </p>
        </div>
        {request.rides.map((ride) => {
          const rideRows = rows.filter((row) => row.rideId === ride.id)
          const filled = rideRows.filter((row) => row.vehicleId && row.driverId).length
          const guests = request.guests.filter((guest) => ride.guestIds.includes(guest.id))
          return (
            <div key={ride.id} className="overflow-hidden rounded-xl border bg-white">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b bg-slate-50 px-3 py-2">
                <div>
                  <p className="font-medium text-ink">{pick(locale, ride.label)}</p>
                  <p className="text-sm text-slate-600">
                    {formatDate(ride.date, locale)}
                    {ride.time ? ` ${ride.time}` : ''} · {pick(locale, ride.from)} → {pick(locale, ride.to)}
                  </p>
                </div>
                <p className="text-sm text-slate-600">
                  {t('bookings.carsProgress', { filled, needed: ride.vehiclesNeeded })}
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-start text-slate-500">
                    <tr>
                      <th className="px-3 py-2 font-medium">{t('common.vehicle')}</th>
                      <th className="px-3 py-2 font-medium">{t('common.driver')}</th>
                      <th className="px-3 py-2 font-medium">{t('common.escort')}</th>
                      <th className="px-3 py-2 font-medium">{t('common.guests')}</th>
                      <th className="px-3 py-2 font-medium">{t('common.activity')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rideRows.map((row) => {
                      const vehicle = byId(state.vehicles, row.vehicleId)
                      const driver = byId(state.drivers, row.driverId)
                      const trip = trips.find((item) => item.id === row.id)
                      const snap = trip ? snapshotTrip(trip, request) : null
                      return (
                        <tr key={row.id} className="border-t align-top">
                          <td className="px-3 py-2">
                            <Select
                              value={row.vehicleId}
                              disabled={!canAssign}
                              onValueChange={(vehicleId) => {
                                const nextVehicle = byId(state.vehicles, vehicleId)
                                updateRow(row.id, {
                                  vehicleId,
                                  driverId: nextVehicle?.driverId ?? '',
                                })
                              }}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t('common.vehicle')} />
                              </SelectTrigger>
                              <SelectContent>
                                {state.vehicles
                                  .filter(
                                    (item) =>
                                      (item.active && item.cityId === request.cityId) ||
                                      item.id === row.vehicleId,
                                  )
                                  .map((item) => (
                                    <SelectItem key={item.id} value={item.id}>
                                      {item.code} · {item.plate}
                                    </SelectItem>
                                  ))}
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="px-3 py-2">
                            {driver ? pick(locale, driver.name) : t('common.none')}
                            {vehicle ? <span className="block text-xs text-slate-500">{vehicle.code}</span> : null}
                          </td>
                          <td className="px-3 py-2">
                            <Select
                              value={row.escortId}
                              disabled={!canAssign || row.bags}
                              onValueChange={(escortId) => updateRow(row.id, { escortId })}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t('common.escort')} />
                              </SelectTrigger>
                              <SelectContent>
                                {state.escorts.map((escort) => (
                                  <SelectItem key={escort.id} value={escort.id}>
                                    {pick(locale, escort.name)}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="px-3 py-2">
                            {row.bags ? (
                              <div className="grid w-40 gap-1.5">
                                <div className="h-8 rounded-md border border-dashed border-slate-400 bg-white" />
                                <div className="flex h-8 items-center rounded-md bg-ink px-2 text-sm font-medium text-white">
                                  {t('common.baggage')}
                                </div>
                              </div>
                            ) : (
                              <>
                                <label className="mb-2 flex items-center gap-2">
                                  <Checkbox
                                    checked={row.bags}
                                    disabled={!canAssign}
                                    onCheckedChange={(value) =>
                                      updateRow(row.id, {
                                        bags: value === true,
                                        guestIds: value === true ? [] : row.guestIds,
                                        escortId: value === true ? '' : row.escortId,
                                      })
                                    }
                                  />
                                  {t('common.bags')}
                                </label>
                                <div className="grid gap-1">
                                  {guests.map((guest) => (
                                    <label key={guest.id} className="flex items-center gap-2">
                                      <Checkbox
                                        checked={row.guestIds.includes(guest.id)}
                                        disabled={!canAssign || row.bags}
                                        onCheckedChange={(value) => {
                                          const guestIds =
                                            value === true
                                              ? [...row.guestIds, guest.id]
                                              : row.guestIds.filter((guestId) => guestId !== guest.id)
                                          updateRow(row.id, { guestIds })
                                        }}
                                      />
                                      {pick(locale, guest.name)}
                                    </label>
                                  ))}
                                </div>
                              </>
                            )}
                          </td>
                          <td className="px-3 py-2">
                            {snap?.latest ? (
                              <span className="inline-flex items-center gap-2">
                                <StatusBadge status={snap.latest.action} />
                                <span className="text-slate-500">{formatDateTime(snap.latest.at, locale)}</span>
                              </span>
                            ) : (
                              t('common.none')
                            )}
                            {trip ? (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={t('trips.openHistory')}
                                onClick={() => setHistoryId(trip.id)}
                              >
                                <Eye />
                              </Button>
                            ) : null}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )
        })}
        {canAssign ? (
          <Button
            type="button"
            className="w-fit"
            onClick={() => {
              saveAssignments(project.id, rows)
              notify({ title: t('toast.savedTitle'), description: t('toast.assignmentsSaved') })
            }}
          >
            {t('bookings.saveAssignments')}
          </Button>
        ) : null}
      </section>
      <TripHistoryDialog
        trip={historyTrip}
        request={request}
        open={Boolean(historyTrip)}
        onOpenChange={(open) => !open && setHistoryId(null)}
      />
    </div>
  )
}
