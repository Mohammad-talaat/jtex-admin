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
import { ArrowUpRight, Briefcase, FileText, Inbox, RefreshCw, Route } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { guestSummary, last14Days, pick, projectStatus, snapshotTrip } from '../../domain/derive.ts'
import type { QuotationStatus, RequestStatus } from '../../domain/types.ts'
import { formatDate, formatDayLabel } from '../../lib/format.ts'
import { cn } from 'cn'
import type { MessageKey } from '../../i18n/catalog.ts'
import { useI18n } from '../../i18n/language.tsx'
import { useDemo } from '../../store/demo-store.tsx'
import { PageHeader } from '../../components/blocks.tsx'

const requestStatuses: RequestStatus[] = ['pending', 'change_requested', 'approved']
const quotationStatuses: QuotationStatus[] = ['draft', 'sent', 'rejected', 'approved']

export function OverviewPage() {
  const { t, locale, dir } = useI18n()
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
      ? { label: t('cards.pending'), value: pending, to: '/requests?status=pending', icon: Inbox, tone: 'text-blue-600' }
      : null,
    showRequests
      ? {
          label: t('cards.changeRequests'),
          value: changes,
          to: '/requests?status=change_requested',
          icon: RefreshCw,
          tone: 'text-sky-600',
        }
      : null,
    showQuotations
      ? { label: t('cards.waiting'), value: waiting, to: '/quotations?status=sent', icon: FileText, tone: 'text-amber-600' }
      : null,
    showBookings
      ? {
          label: t('cards.activeProjects'),
          value: activeProjects,
          to: '/bookings?status=active',
          icon: Briefcase,
          tone: 'text-emerald-600',
        }
      : null,
    showTrips
      ? { label: t('cards.departedTrips'), value: departedTrips, to: '/trips?action=departed', icon: Route, tone: 'text-brand' }
      : null,
  ].filter((card) => card !== null)

  const notices = [
    showRequests
      ? state.requests
          .filter((request) => request.status === 'pending')
          .sort((a, b) => a.startDate.localeCompare(b.startDate))[0]
      : undefined,
    showRequests
      ? state.requests
          .filter((request) => request.status === 'change_requested')
          .sort((a, b) => a.startDate.localeCompare(b.startDate))[0]
      : undefined,
  ].filter((request) => request !== undefined)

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
      <div className="grid gap-px overflow-hidden rounded-lg border bg-slate-200 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Link key={card.to} to={card.to} className="bg-white px-5 py-4 transition hover:bg-slate-50">
              <span className="flex items-center gap-2 text-sm text-slate-600">
                <Icon className={cn('size-4', card.tone)} />
                {card.label}
              </span>
              <span className="mt-3 block text-3xl font-semibold tracking-tight text-ink">{card.value}</span>
            </Link>
          )
        })}
      </div>
      {notices.length > 0 ? (
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {notices.map((request) => (
            <Link
              key={request.id}
              to={`/requests?status=${request.status}&id=${request.id}`}
              className="flex items-center gap-3 rounded-lg border bg-white px-4 py-3 transition hover:bg-slate-50"
            >
              <span
                className={cn(
                  'flex size-9 shrink-0 items-center justify-center rounded-md',
                  request.status === 'pending' ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600',
                )}
              >
                {request.status === 'pending' ? <Inbox className="size-4" /> : <RefreshCw className="size-4" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-ink">
                  {request.id} · {guestSummary(locale, request)}
                </span>
                <span className="mt-0.5 block text-sm text-slate-500">
                  {t(request.status === 'pending' ? 'status.pending' : 'status.change_requested')}
                  {' · '}
                  {formatDate(request.startDate, locale)}
                </span>
              </span>
              <ArrowUpRight className={cn('size-4 shrink-0 text-slate-400', dir === 'rtl' && '-scale-x-100')} />
            </Link>
          ))}
        </div>
      ) : null}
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
    <Card className="rounded-lg bg-white">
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
