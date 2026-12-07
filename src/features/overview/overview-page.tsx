import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Bar, BarChart, Line, LineChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { ArrowUpRight, Calendar, Car, ChevronDown, CircleCheck, Clock, FileText, Minus, Plus, RefreshCw, TrendingUp, UserRound } from 'lucide-react'
import { cn } from 'cn'
import type { MessageKey } from '../../i18n/catalog.ts'
import { DEMO_TODAY, byId, latestEvent, pick, rideEnds, snapshotTrip } from '../../domain/derive.ts'
import { useI18n } from '../../i18n/language.tsx'
import { formatDate } from '../../lib/format.ts'
import { useDemo } from '../../store/demo-store.tsx'

type RevenueKey = 'annual' | 'monthly'
type WeekKey = 'this' | 'last'
type ShipmentStatus = 'inTransit' | 'pickedUp' | 'assigned' | 'cancelled' | 'completed'

const revenueRanges: Record<RevenueKey, { value: string; delta: string }> = {
  annual: { value: '€145,230', delta: '-3%' },
  monthly: { value: '€12,110', delta: '-1%' },
}

const weekBars: Record<WeekKey, { profitability: number; cost: number }[]> = {
  this: [
    { profitability: 62, cost: 46 },
    { profitability: 86, cost: 68 },
    { profitability: 100, cost: 80 },
    { profitability: 72, cost: 54 },
    { profitability: 94, cost: 74 },
    { profitability: 78, cost: 60 },
    { profitability: 40, cost: 28 },
  ],
  last: [
    { profitability: 48, cost: 55 },
    { profitability: 70, cost: 74 },
    { profitability: 82, cost: 88 },
    { profitability: 60, cost: 66 },
    { profitability: 76, cost: 80 },
    { profitability: 64, cost: 70 },
    { profitability: 36, cost: 42 },
  ],
}

const weekTotals: Record<WeekKey, { revenue: string; cost: string; profit: string }> = {
  this: { revenue: '323K PLN', cost: '216K PLN', profit: '107K PLN' },
  last: { revenue: '298K PLN', cost: '241K PLN', profit: '57K PLN' },
}

const statusTone: Record<ShipmentStatus, string> = {
  inTransit: 'bg-emerald-50 text-emerald-700',
  pickedUp: 'bg-violet-50 text-violet-600',
  assigned: 'bg-slate-100 text-slate-500',
  cancelled: 'bg-rose-50 text-rose-600',
  completed: 'bg-emerald-50 text-emerald-600',
}

const portraits = ['#3b82f6', '#0f766e', '#7c3aed', '#b45309']

export function OverviewPage() {
  const { t, locale } = useI18n()
  const { state } = useDemo()
  const [revenueRange, setRevenueRange] = useState<RevenueKey>('annual')
  const [week, setWeek] = useState<WeekKey>('this')
  const [zoom, setZoom] = useState(1)
  const [selectedDate, setSelectedDate] = useState(DEMO_TODAY)
  const revenue = revenueRanges[revenueRange]
  const days = (['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const).map((day, index) => ({
    day: t(`overview.day.${day}` as MessageKey),
    ...weekBars[week][index],
  }))
  const tripRows = state.trips.flatMap((trip) => {
    const project = byId(state.projects, trip.projectId)
    const request = byId(state.requests, project?.requestId)
    if (!request) return []
    const ride = request.rides.find((item) => item.id === trip.rideId)
    const ends = rideEnds(trip, request)
    const client = byId(state.clients, request.clientId)
    const vehicle = byId(state.vehicles, trip.vehicleId)
    const action = latestEvent(trip)?.action ?? null
    const finished = snapshotTrip(trip, request).finished
    const status: ShipmentStatus = finished || action === 'arrived' ? 'completed' : action === 'departed' || action === 'on_board' ? 'inTransit' : 'assigned'
    return [{
      id: trip.id,
      time: ride?.time?.slice(0, 5) || t('common.none'),
      destination: pick(locale, ends.to),
      customer: client ? pick(locale, client.name) : t('common.none'),
      status,
      statusLabel: action ? t(`status.${action}` as MessageKey) : t('status.scheduled'),
      vehicle: vehicle?.code || t('common.none'),
      face: [...trip.driverId].reduce((sum, char) => sum + char.charCodeAt(0), 0) % portraits.length,
      finished,
      sort: `${ride?.date || request.startDate}T${ride?.time || '00:00'}`,
    }]
  }).sort((a, b) => a.sort.localeCompare(b.sort) || a.id.localeCompare(b.id))
  const pickups = selectedDate === DEMO_TODAY
    ? tripRows.filter((row) => row.sort.startsWith(DEMO_TODAY) && (row.id.startsWith('TRP-2407-') || row.id === 'TRP-2413')).slice(0, 3)
    : tripRows.filter((row) => row.sort.startsWith(selectedDate)).slice(0, 6)
  const todayRows = pickups
  const todayLabel = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-SA' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Riyadh',
  }).format(new Date(`${selectedDate}T12:00:00+03:00`))

  return (
    <div className="grid items-start gap-4">
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{t('overview.title')}</h1>
          <p className="mt-1 text-xs text-slate-500">{t('overview.subtitle')}</p>
        </div>
        <label className="relative flex shrink-0 cursor-pointer items-center gap-2 pt-1 text-sm font-medium text-ink">
          <Calendar className="size-4 text-brand" />
          <span>{todayLabel}</span>
          <ChevronDown className="size-4 text-slate-400" />
          <input
            type="date"
            value={selectedDate}
            aria-label={t('overview.chooseDate')}
            onChange={(event) => {
              if (event.target.value) setSelectedDate(event.target.value)
            }}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
      </header>
      <InsightBoard
        date={selectedDate}
        revenue={revenue.value}
        revenueDelta={revenue.delta}
        revenueRange={revenueRange}
        onRevenueRange={setRevenueRange}
      />
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.85fr)_minmax(280px,0.9fr)]">
      <div className="grid gap-4">
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-ink">{t('overview.today')}</h2>
            <TextLink to="/trips">{t('overview.viewAll')}</TextLink>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-start text-sm">
              <thead>
                <tr className="text-xs text-slate-400">
                  <th className="pb-3 font-medium">{t('overview.col.id')}</th>
                  <th className="pb-3 font-medium">{t('overview.col.time')}</th>
                  <th className="pb-3 font-medium">{t('overview.col.destination')}</th>
                  <th className="pb-3 font-medium">{t('overview.col.customer')}</th>
                  <th className="pb-3 font-medium">{t('overview.col.status')}</th>
                  <th className="pb-3 font-medium">{t('overview.col.vehicle')}</th>
                  <th className="pb-3 font-medium">{t('overview.col.driver')}</th>
                </tr>
              </thead>
              <tbody>
                {todayRows.map((row) => (
                  <tr key={row.id} className="border-t border-slate-100 text-slate-700">
                    <td className="py-3">
                      <span className="inline-flex items-center gap-2 font-medium text-ink">
                        <span className="size-1.5 rounded-full bg-orange-400" />
                        {row.id}
                      </span>
                    </td>
                    <td className="py-3" dir="ltr">{row.time}</td>
                    <td className="py-3">{row.destination}</td>
                    <td className="py-3">{row.customer}</td>
                    <td className="py-3">
                      <StatusPill status={row.status} label={row.statusLabel} />
                    </td>
                    <td className="py-3" dir="ltr">{row.vehicle}</td>
                    <td className="py-3">
                      <Portrait color={portraits[row.face]} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <div className="grid gap-4">
        <Panel>
          <div className="flex items-center justify-between gap-3">
            <h2 className="inline-flex items-center gap-2 text-base font-semibold text-ink">
              <span className="text-slate-400">
                <TrendingUp className="size-4" />
              </span>
              {t('overview.costTitle')}
            </h2>
            <span className="text-sm font-medium text-blue-600">{t('overview.more')}</span>
          </div>
          <div className="mt-2 h-44" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={days} barGap={3} barCategoryGap="32%">
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Bar dataKey="profitability" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="cost" fill="#bfdbfe" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-1 grid grid-cols-3 gap-2 text-center" dir="ltr">
            <Total amount={weekTotals[week].revenue} label={t('overview.totalRevenue')} />
            <Total amount={weekTotals[week].cost} label={t('overview.totalCost')} />
            <Total amount={weekTotals[week].profit} label={t('overview.netProfit')} />
          </div>
          <div className="mt-3 flex items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-3">
              <LegendSwatch color="bg-blue-500" label={t('overview.profitability')} />
              <LegendSwatch color="bg-blue-200" label={t('overview.cost')} />
            </div>
            <RangeSelect
              value={week}
              options={[
                { value: 'this', label: t('overview.thisWeek') },
                { value: 'last', label: t('overview.lastWeek') },
              ]}
              onChange={(value) => setWeek(value as WeekKey)}
            />
          </div>
        </Panel>

        <Panel>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-ink">{t('overview.live')}</h2>
            <span className="text-sm font-medium text-blue-600">{t('overview.more')}</span>
          </div>
          <div className="relative mt-3 overflow-hidden rounded-xl bg-[#eef2f6]">
            <svg viewBox="0 0 320 250" className="h-64 w-full" role="img" aria-label={t('overview.live')}>
              <g transform={`translate(160 125) scale(${zoom}) translate(-160 -125)`}>
                <path d="M20 40 H300 M40 20 V230 M70 70 H250 M110 30 V210 M180 50 V220 M240 40 V200 M30 150 H290 M50 190 H220" stroke="#d5dde6" strokeWidth="10" strokeLinecap="round" fill="none" />
                <path d="M20 40 H300 M40 20 V230 M70 70 H250 M110 30 V210 M180 50 V220 M240 40 V200 M30 150 H290 M50 190 H220" stroke="#f8fafc" strokeWidth="2" fill="none" />
                <MapPin x={78} y={48} color="#3b82f6" label="V-09" />
                <MapPin x={168} y={58} color="#ef4444" label="V-15" />
                <MapPin x={262} y={108} color="#3b82f6" label="V-01" />
                <MapPin x={92} y={168} color="#f59e0b" label="V-22" />
                <MapPin x={128} y={186} color="#22c55e" label="V-03" />
                <MapPin x={236} y={176} color="#3b82f6" label="V-11" />
                <MapPin x={196} y={220} color="#3b82f6" label="" />
              </g>
            </svg>
            <div className="absolute bottom-3 start-3 flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
              <button type="button" className="px-2 py-1 text-slate-600 hover:bg-slate-50" onClick={() => setZoom((value) => Math.min(1.6, value + 0.2))} aria-label="+">
                <Plus className="size-3.5" />
              </button>
              <button type="button" className="border-t border-slate-200 px-2 py-1 text-slate-600 hover:bg-slate-50" onClick={() => setZoom((value) => Math.max(0.8, value - 0.2))} aria-label="-">
                <Minus className="size-3.5" />
              </button>
            </div>
          </div>
        </Panel>
      </div>
      </div>
    </div>
  )
}

function InsightBoard({
  date,
  revenue,
  revenueDelta,
  revenueRange,
  onRevenueRange,
}: {
  date: string
  revenue: string
  revenueDelta: string
  revenueRange: RevenueKey
  onRevenueRange: (value: RevenueKey) => void
}) {
  const { t, locale } = useI18n()
  const { state } = useDemo()
  const contexts = state.trips.flatMap((trip) => {
    const project = byId(state.projects, trip.projectId)
    const request = byId(state.requests, project?.requestId)
    if (!request) return []
    const ride = request.rides.find((item) => item.id === trip.rideId)
    return [{ trip, request, ride, snap: snapshotTrip(trip, request) }]
  })
  const approved = state.quotations.filter((quotation) => quotation.status === 'approved').length
  const rejected = state.quotations.filter((quotation) => quotation.status === 'rejected').length
  const approvalRate = approved + rejected === 0 ? 0 : Math.round((approved / (approved + rejected)) * 100)
  const pendingQuotations = state.quotations.filter((quotation) => quotation.status === 'sent').length
  const due = contexts.filter((item) => (item.ride?.date || item.request.startDate) <= date)
  const onTimeRate = due.length === 0 ? 0 : Math.round((due.filter((item) => item.snap.finished).length / due.length) * 100)
  const busyVehicles = new Set(contexts.filter((item) => !item.snap.finished).map((item) => item.trip.vehicleId))
  const activeVehicles = state.vehicles.filter((vehicle) => vehicle.active)
  const fleetRate = activeVehicles.length === 0 ? 0 : Math.round((busyVehicles.size / activeVehicles.length) * 100)
  const activeTrips = contexts.filter((item) => !item.snap.finished).length
  const completedTrips = contexts.filter((item) => item.snap.finished).length
  const onTheRoad = contexts.filter((item) => item.snap.enRoute).length
  const todayTrips = contexts.flatMap((item) => {
    if (item.ride?.date !== date || !item.ride.time) return []
    const arrivedAt = item.snap.latest?.action === 'arrived' ? item.snap.latest.at : ''
    return [{ hour: Number(item.ride.time.slice(0, 2)), arrivedHour: arrivedAt ? Number(arrivedAt.slice(11, 13)) : null, finished: item.snap.finished }]
  })
  const hours = [8, 12, 16, 20]
  const series = hours.map((hour) => ({
    label: new Intl.DateTimeFormat(locale === 'ar' ? 'ar-SA' : 'en-GB', { hour: 'numeric', timeZone: 'Asia/Riyadh' }).format(new Date(`${date}T${String(hour).padStart(2, '0')}:00:00+03:00`)),
    trips: todayTrips.filter((item) => item.hour <= hour).length,
    completed: todayTrips.filter((item) => item.finished && item.arrivedHour !== null && item.arrivedHour <= hour).length,
  }))
  const [finalizedRange, setFinalizedRange] = useState('30')
  const pending = state.requests.filter((request) => request.status === 'pending').length
  const spotlight = [
    state.requests.find((request) => request.status === 'pending'),
    state.requests.find((request) => request.status === 'change_requested'),
  ].flatMap((request) => (request ? [request] : []))

  return (
    <div className="grid gap-4">
      <section className="grid grid-cols-2 overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm sm:grid-cols-4">
        <SummaryMetric icon={<FileText className="size-4 text-amber-500" strokeWidth={1.75} />} label={t('overview.pendingRequests')} value={String(pending)} />
        <SummaryMetric
          icon={<CircleCheck className="size-4 text-emerald-600" strokeWidth={1.75} />}
          label={t('overview.finalized')}
          value={String(completedTrips)}
          ltr
          delta={<span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-xs font-bold text-emerald-600">+8%</span>}
          extra={
            <RangeSelect
              value={finalizedRange}
              options={[
                { value: '7', label: t('overview.range7') },
                { value: '30', label: t('overview.range30') },
                { value: '90', label: t('overview.range90') },
              ]}
              onChange={setFinalizedRange}
              className="font-bold"
            />
          }
        />
        <SummaryMetric icon={<FileText className="size-4 text-amber-500" strokeWidth={1.75} />} label={t('overview.quotationsWaiting')} value={String(pendingQuotations)} />
        <SummaryMetric
          icon={<TrendingUp className="size-4 text-brand" strokeWidth={1.75} />}
          label={t('overview.revenue')}
          value={revenue}
          ltr
          delta={<span className="rounded-md bg-rose-50 px-1.5 py-0.5 text-xs font-bold text-rose-500">{revenueDelta}</span>}
          extra={
            <RangeSelect
              value={revenueRange}
              options={[
                { value: 'annual', label: t('overview.annual') },
                { value: 'monthly', label: t('overview.monthly') },
              ]}
              onChange={(value) => onRevenueRange(value as RevenueKey)}
              className="font-bold"
            />
          }
        />
      </section>
      <section className="grid gap-4 sm:grid-cols-2">
        {spotlight.map((request) => {
          const names = request.guests.map((guest) => pick(locale, guest.name)).filter(Boolean)
          const lead = names[0] || pick(locale, request.guestName)
          const extra = names.length > 1 ? names.length - 1 : 0
          const tone = request.status === 'pending'
            ? { wrap: 'bg-rose-50 text-rose-500', icon: FileText }
            : { wrap: 'bg-blue-50 text-blue-600', icon: RefreshCw }
          const Icon = tone.icon
          return (
            <Link
              key={request.id}
              to="/requests"
              className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-200/70 bg-white px-4 py-3.5 shadow-sm"
            >
              <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl', tone.wrap)}>
                <Icon className="size-4" strokeWidth={1.75} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-ink">
                  {request.id}
                  <span className="text-slate-300"> · </span>
                  {lead}
                  {extra > 0 ? <span className="text-slate-500"> + {extra}</span> : null}
                </span>
                <span className="mt-0.5 block truncate text-xs text-slate-500">
                  {t(`status.${request.status}` as MessageKey)}
                  <span className="text-slate-300"> · </span>
                  <span dir="ltr">{formatDate(request.startDate, locale)}</span>
                </span>
              </span>
              <ArrowUpRight className="size-4 shrink-0 text-slate-300" />
            </Link>
          )
        })}
      </section>
      <section className="grid items-stretch gap-4 sm:grid-cols-2">
      <article className="flex h-full min-w-0 flex-col rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-ink">{t('overview.performance')}</h2>
        <ul className="mt-4 flex flex-1 flex-col justify-between gap-3">
          {[
            { label: t('overview.approvalRate'), value: approvalRate },
            { label: t('overview.onTimeRate'), value: onTimeRate },
            { label: t('overview.fleetUtilization'), value: fleetRate },
          ].map((rate) => (
            <li key={rate.label} className="flex min-w-0 items-center gap-3">
              <Ring value={rate.value} />
              <p className="min-w-0 text-sm font-medium text-ink">{rate.label}</p>
            </li>
          ))}
        </ul>
      </article>
      <article className="flex h-full min-w-0 flex-col rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-ink">{t('overview.operations')}</h2>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-brand" />{t('overview.seriesTrips')}</span>
              <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-emerald-500" />{t('overview.seriesCompleted')}</span>
              <span className="inline-flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-emerald-500" />{t('overview.liveNow')}</span>
            </div>
          </div>
          <div className="mt-4 grid flex-1 content-center gap-4 sm:grid-cols-[minmax(0,1fr)_148px]">
            <div className="h-48" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={series} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis hide domain={[0, 'dataMax + 1']} />
                  <Line type="monotone" dataKey="trips" stroke="#1d4e89" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="completed" stroke="#10b981" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="grid content-center gap-2">
              <Stat tone="blue" icon={<Car className="size-4" strokeWidth={1.75} />} value={activeTrips} label={t('overview.activeTrips')} />
              <Stat tone="green" icon={<CircleCheck className="size-4" strokeWidth={1.75} />} value={completedTrips} label={t('overview.completedTrips')} />
              <Stat tone="red" icon={<Clock className="size-4" strokeWidth={1.75} />} value={onTheRoad} label={t('overview.onTheRoad')} />
            </div>
          </div>
        </article>
      </section>
    </div>
  )
}

const statTone = {
  green: { wrap: 'bg-emerald-50', icon: 'bg-white text-emerald-600', text: 'text-emerald-700' },
  blue: { wrap: 'bg-blue-50', icon: 'bg-white text-blue-600', text: 'text-blue-700' },
  red: { wrap: 'bg-red-50', icon: 'bg-white text-red-600', text: 'text-red-700' },
}

function percentTone(value: number) {
  if (value >= 80) return { stroke: '#10b981', text: '#047857', track: '#d1fae5', spark: '#10b981', fill: '#ecfdf5' }
  if (value >= 50) return { stroke: '#f59e0b', text: '#b45309', track: '#fef3c7', spark: '#f59e0b', fill: '#fffbeb' }
  return { stroke: '#ef4444', text: '#b91c1c', track: '#fee2e2', spark: '#ef4444', fill: '#fef2f2' }
}

function Ring({ value }: { value: number }) {
  const tone = percentTone(value)
  const radius = 24
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (Math.min(100, Math.max(0, value)) / 100) * circumference
  return (
    <div className="relative size-16 shrink-0">
      <svg viewBox="0 0 64 64" className="size-full" aria-hidden>
        <circle cx="32" cy="32" r={radius} fill="none" stroke={tone.track} strokeWidth="5" />
        <circle cx="32" cy="32" r={radius} fill="none" stroke={tone.stroke} strokeWidth="5" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} transform="rotate(-90 32 32)" />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold" style={{ color: tone.text }}>
        {value}%
      </span>
    </div>
  )
}

function SummaryMetric({
  icon,
  label,
  value,
  ltr,
  delta,
  extra,
}: {
  icon: ReactNode
  label: string
  value: string
  ltr?: boolean
  delta?: ReactNode
  extra?: ReactNode
}) {
  return (
    <div className="flex h-full min-w-0 flex-col border-slate-100 px-4 py-4 max-sm:nth-[n+3]:border-t sm:border-s sm:first:border-s-0">
      <div className="flex items-start gap-2 text-sm font-bold text-slate-600">
        <span className="mt-0.5 shrink-0">{icon}</span>
        <span className="min-w-0 leading-snug">{label}</span>
      </div>
      <p className="flex flex-1 flex-wrap items-center gap-2" dir={ltr ? 'ltr' : undefined}>
        <span className="text-3xl font-bold tracking-tight text-ink">{value}</span>
        {delta}
        {extra ? <span className="ms-auto">{extra}</span> : null}
      </p>
    </div>
  )
}

function Stat({ icon, value, label, tone }: { icon: ReactNode; value: number; label: string; tone: keyof typeof statTone }) {
  const colors = statTone[tone]
  return (
    <div className={cn('flex items-center gap-3 rounded-xl px-3 py-2.5', colors.wrap)}>
      <span className={cn('flex size-8 items-center justify-center rounded-full shadow-sm', colors.icon)}>{icon}</span>
      <span>
        <span className={cn('block text-lg font-semibold leading-none', colors.text)}>{value}</span>
        <span className={cn('mt-1 block text-[11px] font-medium', colors.text)}>{label}</span>
      </span>
    </div>
  )
}

function Panel({ children }: { children: ReactNode }) {
  return <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">{children}</section>
}

function TextLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="text-sm font-medium text-blue-600 hover:text-blue-700">
      {children}
    </Link>
  )
}

function StatusPill({ status, label }: { status: ShipmentStatus; label: string }) {
  return <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium', statusTone[status])}>{label}</span>
}

function Portrait({ color }: { color: string }) {
  return (
    <span className="inline-flex size-7 items-center justify-center rounded-full" style={{ backgroundColor: color }}>
      <UserRound className="size-3.5 text-white" />
    </span>
  )
}

function Total({ amount, label }: { amount: string; label: string }) {
  return (
    <div>
      <p className="text-sm font-semibold text-ink">{amount}</p>
      <p className="text-[11px] text-slate-400">{label}</p>
    </div>
  )
}

function LegendSwatch({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn('size-2 rounded-sm', color)} />
      {label}
    </span>
  )
}

function RangeSelect({
  value,
  options,
  onChange,
  className,
}: {
  value: string
  options: Array<{ value: string; label: string }>
  onChange: (value: string) => void
  className?: string
}) {
  return (
    <label className="relative inline-flex items-center text-xs text-slate-500">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn('cursor-pointer appearance-none bg-transparent py-0.5 pe-4 font-medium outline-none', className)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute end-0 size-3" />
    </label>
  )
}

function MapPin({ x, y, color, label }: { x: number; y: number; color: string; label: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r="7" fill={color} stroke="#fff" strokeWidth="2" />
      {label ? (
        <g>
          <rect x={x + 10} y={y - 9} width={label.length * 7 + 10} height="16" rx="8" fill="#fff" />
          <text x={x + 15} y={y + 3} fill="#334155" fontSize="9" fontFamily="IBM Plex Sans Arabic, sans-serif">
            {label}
          </text>
        </g>
      ) : null}
    </g>
  )
}
