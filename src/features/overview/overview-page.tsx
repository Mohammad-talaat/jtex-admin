import type { ReactNode } from 'react'
import { Link } from 'react-router'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { last14Days, pick, projectStatus, snapshotTrip } from '../../domain/derive.ts'
import type { QuotationStatus, RequestStatus } from '../../domain/types.ts'
import { formatDayLabel } from '../../lib/format.ts'
import type { MessageKey } from '../../i18n/catalog.ts'
import { useI18n } from '../../i18n/language.tsx'
import { useDemo } from '../../store/demo-store.tsx'
import { PageHeader } from '../../components/blocks.tsx'

const requestStatuses: RequestStatus[] = ['pending', 'change_requested', 'approved']
const quotationStatuses: QuotationStatus[] = ['draft', 'sent', 'rejected', 'approved']

export function OverviewPage() {
  const { t, locale } = useI18n()
  const { state, can } = useDemo()
  const showRequests = can('requests', 'view')
  const showQuotations = can('quotations', 'view')
  const showBookings = can('bookings', 'view')
  const showTrips = can('trips', 'view')

  const pending = state.requests.filter((request) => request.status === 'pending').length
  const changes = state.requests.filter((request) => request.status === 'change_requested').length
  const waiting = state.quotations.filter((quotation) => quotation.status === 'sent').length
  const activeProjects = state.projects.filter((project) => {
    const status = projectStatus(project, state)
    return status === 'scheduled' || status === 'in_progress'
  }).length
  const departedTrips = state.trips.filter((trip) => {
    const project = state.projects.find((item) => item.id === trip.projectId)
    const request = state.requests.find((item) => item.id === project?.requestId)
    if (!request) return false
    return snapshotTrip(trip, request).latest?.action === 'departed'
  }).length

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
  ].filter((card) => card !== null)

  const requestsByStatus = requestStatuses.map((status) => ({
    name: t(`status.${status}` as MessageKey),
    count: state.requests.filter((request) => request.status === status).length,
  }))
  const quotationsByStatus = quotationStatuses.map((status) => ({
    name: t(`status.${status}` as MessageKey),
    count: state.quotations.filter((quotation) => quotation.status === status).length,
  }))
  const byCity = state.cities.map((city) => ({
    name: pick(locale, city.name),
    count: state.requests.filter((request) => request.cityId === city.id).length,
  }))
  const events = last14Days().map((day) => {
    const flat = state.trips.flatMap((trip) => trip.events)
    return {
      day: formatDayLabel(day, locale),
      departed: flat.filter((event) => event.action === 'departed' && event.at.slice(0, 10) === day).length,
      arrived: flat.filter((event) => event.action === 'arrived' && event.at.slice(0, 10) === day).length,
    }
  })

  return (
    <div>
      <PageHeader title={t('overview.title')} subtitle={t('overview.subtitle')} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.to}
            to={card.to}
            className="rounded-xl border bg-white p-4 shadow-sm transition hover:border-brand"
          >
            <p className="text-sm text-slate-500">{card.label}</p>
            <p className="mt-2 text-3xl font-semibold text-ink">{card.value}</p>
          </Link>
        ))}
      </div>
      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        {showRequests ? (
          <ChartCard title={t('charts.requestsByStatus')}>
            <HorizontalBars data={requestsByStatus} />
          </ChartCard>
        ) : null}
        {showQuotations ? (
          <ChartCard title={t('charts.quotationsByStatus')}>
            <HorizontalBars data={quotationsByStatus} />
          </ChartCard>
        ) : null}
        {showRequests ? (
          <ChartCard title={t('charts.byCity')}>
            <HorizontalBars data={byCity} />
          </ChartCard>
        ) : null}
        {showTrips ? (
          <ChartCard title={t('charts.eventsOverTime')}>
            <div className="h-72" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={events} margin={{ left: 8, right: 8, bottom: 8 }}>
                  <CartesianGrid stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                  <YAxis allowDecimals={false} stroke="#64748b" fontSize={12} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="departed" name={t('status.departed')} fill="#1d4e89" radius={3} />
                  <Bar dataKey="arrived" name={t('status.arrived')} fill="#0f766e" radius={3} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        ) : null}
      </div>
    </div>
  )
}

function ChartCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

function HorizontalBars({ data }: { data: Array<{ name: string; count: number }> }) {
  return (
    <div className="h-72" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16, top: 8, bottom: 8 }}>
          <CartesianGrid stroke="#e2e8f0" horizontal={false} />
          <XAxis type="number" allowDecimals={false} stroke="#64748b" fontSize={12} />
          <YAxis type="category" dataKey="name" width={148} stroke="#64748b" fontSize={12} />
          <Tooltip />
          <Bar dataKey="count" fill="#1d4e89" radius={4} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
