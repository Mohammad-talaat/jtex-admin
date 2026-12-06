import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ChevronRight, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '../../components/blocks.tsx'
import { StatusBadge } from '../../components/status-badge.tsx'
import { TripHistoryDialog } from '../../components/trip-history-dialog.tsx'
import { byId, pick, projectStatus, snapshotTrip } from '../../domain/derive.ts'
import { formatDate, formatDateTime } from '../../lib/format.ts'
import { useI18n } from '../../i18n/language.tsx'
import { useDemo } from '../../store/demo-store.tsx'

export function BookingDetailPage() {
  const { id } = useParams()
  const { t, locale } = useI18n()
  const { state } = useDemo()
  const navigate = useNavigate()
  const project = byId(state.projects, id)
  const request = byId(state.requests, project?.requestId)
  const [historyId, setHistoryId] = useState<string | null>(null)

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
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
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
            <dt className="text-slate-500">{t('common.guest')}</dt>
            <dd className="font-medium">{pick(locale, request.guestName)}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{t('common.phone')}</dt>
            <dd className="font-medium">{request.guestPhone}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{t('common.city')}</dt>
            <dd className="font-medium">{city ? pick(locale, city.name) : ''}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{t('common.startDate')}</dt>
            <dd className="font-medium">{formatDate(request.startDate, locale)}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{t('common.pickup')}</dt>
            <dd className="font-medium">{pick(locale, request.pickup)}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{t('common.dropoff')}</dt>
            <dd className="font-medium">{pick(locale, request.dropoff)}</dd>
          </div>
        </dl>
      </section>
      <section>
        <h2 className="mb-3 text-base font-semibold text-ink">{t('bookings.trips')}</h2>
        <div className="overflow-hidden rounded-xl border bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-start text-slate-500">
              <tr>
                <th className="px-3 py-2 font-medium">{t('common.vehicle')}</th>
                <th className="px-3 py-2 font-medium">{t('common.driver')}</th>
                <th className="px-3 py-2 font-medium">{t('common.latestAction')}</th>
                <th className="px-3 py-2 font-medium">{t('common.activity')}</th>
              </tr>
            </thead>
            <tbody>
              {trips.map((trip) => {
                const vehicle = byId(state.vehicles, trip.vehicleId)
                const driver = byId(state.drivers, trip.driverId)
                const snap = snapshotTrip(trip, request)
                return (
                  <tr key={trip.id} className="border-t">
                    <td className="px-3 py-2">{vehicle?.code}</td>
                    <td className="px-3 py-2">{driver ? pick(locale, driver.name) : ''}</td>
                    <td className="px-3 py-2">
                      {snap.latest ? (
                        <span className="inline-flex items-center gap-2">
                          <StatusBadge status={snap.latest.action} />
                          <span className="text-slate-500">{formatDateTime(snap.latest.at, locale)}</span>
                        </span>
                      ) : (
                        t('common.none')
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={t('trips.openHistory')}
                        onClick={() => setHistoryId(trip.id)}
                      >
                        <Eye />
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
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
