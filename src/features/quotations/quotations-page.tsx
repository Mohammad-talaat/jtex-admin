import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ChevronDown } from 'lucide-react'
import { notify } from '../../lib/notify.tsx'
import type { LegacyColumnDef } from '@tanstack/react-table/legacy'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import { DataTable } from '../../components/data-table.tsx'
import { Field, PageHeader, ResetFiltersButton } from '../../components/blocks.tsx'
import { StatusBadge } from '../../components/status-badge.tsx'
import { byId, DEMO_TODAY, pick, quotationReady } from '../../domain/derive.ts'
import type { Localized, Quotation, QuotationStatus } from '../../domain/types.ts'
import { formatDate, formatMoney } from '../../lib/format.ts'
import { useI18n } from '../../i18n/language.tsx'
import { useDemo } from '../../store/demo-store.tsx'
import { cn } from 'cn'

type QuoteFilter = 'all' | QuotationStatus | 'expired'

type QuoteRow = {
  id: string
  number: string
  client: string
  status: QuotationStatus
  city: string
  price: string
  valid: string
}

type FormState = {
  requestId: string
  price: string
  validUntil: string
  currency: string
  notes: string
  vehicleId: string
  driverId: string
  escortId: string
}

const statusOptions: QuoteFilter[] = ['all', 'approved', 'sent', 'rejected', 'expired', 'draft']

function blankForm(requestId = ''): FormState {
  return {
    requestId,
    price: '',
    validUntil: '',
    currency: 'SAR',
    notes: '',
    vehicleId: '',
    driverId: '',
    escortId: '',
  }
}

function listedStatus(quotation: Quotation): QuoteFilter {
  if (quotation.status !== 'approved' && quotation.validUntil && quotation.validUntil < DEMO_TODAY) {
    return 'expired'
  }
  return quotation.status
}

export function QuotationsPage() {
  const { t, locale, dir } = useI18n()
  const { state } = useDemo()
  const [params, setParams] = useSearchParams()
  const status = (params.get('status') as QuoteFilter | null) ?? 'all'
  const clientId = params.get('client') ?? 'all'
  const cityId = params.get('city') ?? 'all'
  const from = params.get('from') ?? ''
  const to = params.get('to') ?? ''
  const [openId, setOpenId] = useState<string | null>(null)

  function setQuery(key: string, value: string, clear: string) {
    const nextParams = new URLSearchParams(params)
    if (value === clear) nextParams.delete(key)
    else nextParams.set(key, value)
    setParams(nextParams)
  }

  const clientOptions = useMemo(() => {
    const ids = new Set(state.quotations.map((quotation) => byId(state.requests, quotation.requestId)?.clientId))
    return state.clients.filter((client) => ids.has(client.id))
  }, [state.clients, state.quotations, state.requests])

  const cityOptions = useMemo(() => {
    const ids = new Set(state.quotations.map((quotation) => byId(state.requests, quotation.requestId)?.cityId))
    return state.cities.filter((city) => ids.has(city.id))
  }, [state.cities, state.quotations, state.requests])

  const rows = useMemo<QuoteRow[]>(() => {
    return state.quotations
      .filter((quotation) => {
        const request = byId(state.requests, quotation.requestId)
        if (status !== 'all' && listedStatus(quotation) !== status) return false
        if (clientId !== 'all' && request?.clientId !== clientId) return false
        if (cityId !== 'all' && request?.cityId !== cityId) return false
        const day = request?.startDate ?? ''
        if (from && day < from) return false
        if (to && day > to) return false
        return true
      })
      .map((quotation) => {
        const request = byId(state.requests, quotation.requestId)
        const client = byId(state.clients, request?.clientId)
        const city = byId(state.cities, request?.cityId)
        return {
          id: quotation.id,
          number: quotation.number,
          client: client ? pick(locale, client.name) : '',
          status: quotation.status,
          city: city ? pick(locale, city.name) : '',
          price: quotation.price == null ? t('common.none') : formatMoney(quotation.price, locale),
          valid: quotation.validUntil ? formatDate(quotation.validUntil, locale) : t('common.none'),
        }
      })
  }, [cityId, clientId, from, locale, state.cities, state.clients, state.quotations, state.requests, status, t, to])

  const columns = useMemo<LegacyColumnDef<QuoteRow>[]>(
    () => [
      {
        accessorKey: 'number',
        header: t('common.quotation'),
        cell: ({ row }) => (
          <span className="font-semibold text-brand underline decoration-brand/50 decoration-2 underline-offset-4">
            {row.original.number}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: t('common.status'),
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      { accessorKey: 'client', header: t('common.client') },
      { accessorKey: 'city', header: t('common.city') },
      { accessorKey: 'price', header: t('common.price') },
      { accessorKey: 'valid', header: t('common.validUntil') },
    ],
    [t],
  )

  const openQuotation = byId(state.quotations, openId) ?? null
  const sheetOpen = Boolean(openQuotation)
  const dateLabel =
    from || to
      ? `${t('quotations.dateRange')} · ${from ? formatDate(from, locale) : '…'} – ${to ? formatDate(to, locale) : '…'}`
      : t('quotations.dateRange')

  return (
    <div>
      <PageHeader title={t('quotations.title')} subtitle={t('quotations.subtitle')} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <FilterMenu
          label={t('common.status')}
          value={statusOptions.includes(status) ? status : 'all'}
          active={status !== 'all'}
          options={statusOptions.map((value) => ({
            value,
            label: value === 'all' ? t('common.all') : t(`status.${value}`),
          }))}
          onChange={(next) => setQuery('status', next, 'all')}
        />
        <FilterMenu
          label={t('common.client')}
          value={clientId}
          active={clientId !== 'all'}
          options={[
            { value: 'all', label: t('common.all') },
            ...clientOptions.map((client) => ({ value: client.id, label: pick(locale, client.name) })),
          ]}
          onChange={(next) => setQuery('client', next, 'all')}
        />
        <FilterMenu
          label={t('common.city')}
          value={cityId}
          active={cityId !== 'all'}
          options={[
            { value: 'all', label: t('common.all') },
            ...cityOptions.map((city) => ({ value: city.id, label: pick(locale, city.name) })),
          ]}
          onChange={(next) => setQuery('city', next, 'all')}
        />
        <Popover>
          <PopoverTrigger asChild>
            <button type="button" className={chipClass(Boolean(from || to))}>
              {dateLabel}
              <ChevronDown className="size-3.5" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-64">
            <Field label={t('common.from')}>
              <Input type="date" value={from} onChange={(event) => setQuery('from', event.target.value, '')} />
            </Field>
            <Field label={t('common.to')}>
              <Input type="date" value={to} onChange={(event) => setQuery('to', event.target.value, '')} />
            </Field>
            {from || to ? (
              <Button
                type="button"
                variant="ghost"
                className="justify-start px-0"
                onClick={() => {
                  const nextParams = new URLSearchParams(params)
                  nextParams.delete('from')
                  nextParams.delete('to')
                  setParams(nextParams)
                }}
              >
                {t('common.all')}
              </Button>
            ) : null}
          </PopoverContent>
        </Popover>
        <ResetFiltersButton
          onClick={() => {
            const nextParams = new URLSearchParams(params)
            nextParams.delete('status')
            nextParams.delete('client')
            nextParams.delete('city')
            nextParams.delete('from')
            nextParams.delete('to')
            setParams(nextParams)
          }}
        />
      </div>
      <DataTable
        data={rows}
        columns={columns}
        empty={t('common.empty')}
        onRowClick={(row) => setOpenId(row.id)}
      />
      <Sheet
        open={sheetOpen}
        onOpenChange={(open) => {
          if (!open) setOpenId(null)
        }}
      >
        <SheetContent
          side={dir === 'rtl' ? 'left' : 'right'}
          className="w-full overflow-y-auto p-6 data-[side=left]:sm:max-w-md data-[side=right]:sm:max-w-md"
        >
          {openQuotation ? (
            <QuotationSheet
              key={openQuotation.id}
              quotation={openQuotation}
              onDone={() => setOpenId(null)}
            />
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  )
}

function chipClass(active: boolean) {
  return cn(
    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm',
    active ? 'border-brand bg-brand text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300',
  )
}

function FilterMenu({
  label,
  value,
  active,
  options,
  onChange,
}: {
  label: string
  value: string
  active: boolean
  options: Array<{ value: string; label: string }>
  onChange: (value: string) => void
}) {
  const current = options.find((option) => option.value === value)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className={chipClass(active)}>
          {`${label}: ${current?.label ?? ''}`}
          <ChevronDown className="size-3.5" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-44">
        {options.map((option) => (
          <DropdownMenuItem key={option.value} onSelect={() => onChange(option.value)}>
            {option.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function sheetSnapshot(form: FormState) {
  return JSON.stringify({
    price: form.price,
    validUntil: form.validUntil,
    currency: form.currency,
    notes: form.notes,
    vehicleId: form.vehicleId,
    driverId: form.driverId,
    escortId: form.escortId,
  })
}

function QuotationSheet({ quotation, onDone }: { quotation: Quotation; onDone: () => void }) {
  const { t, locale } = useI18n()
  const { state, can, saveQuotation } = useDemo()
  const [form, setForm] = useState<FormState>(() => blankForm())
  const [baseline, setBaseline] = useState('')

  useEffect(() => {
    const assignment = quotation.assignments[0]
    const nextForm = {
      requestId: quotation.requestId,
      price: quotation.price == null ? '' : String(quotation.price),
      validUntil: quotation.validUntil ?? '',
      currency: quotation.currency || 'SAR',
      notes: quotation.notes[locale] ?? '',
      vehicleId: assignment?.vehicleId ?? '',
      driverId: assignment?.driverId ?? '',
      escortId: assignment?.escortId ?? '',
    }
    setForm(nextForm)
    setBaseline(sheetSnapshot(nextForm))
  }, [locale, quotation])

  const request = byId(state.requests, form.requestId || quotation.requestId)
  const editable =
    can('quotations', 'update') && (quotation.status === 'draft' || quotation.status === 'rejected')

  function patch() {
    const price = form.price === '' ? null : Number(form.price)
    const notes: Localized = {
      en: locale === 'en' ? form.notes : (quotation?.notes.en ?? ''),
      ar: locale === 'ar' ? form.notes : (quotation?.notes.ar ?? ''),
    }
    const kept = quotation.assignments.slice(1)
    const assignments = form.vehicleId
      ? [
          {
            id: quotation.assignments[0]?.id ?? `ASG-${quotation.id}`,
            vehicleId: form.vehicleId,
            driverId: form.driverId,
            escortId: form.escortId,
          },
          ...kept,
        ]
      : kept
    return {
      price: Number.isFinite(price) ? price : null,
      validUntil: form.validUntil || null,
      currency: form.currency.trim() || 'SAR',
      notes,
      assignments,
      rideAssignments: [],
    }
  }

  const tripCount = state.trips.filter((trip) => {
    const project = byId(state.projects, trip.projectId)
    return project?.quotationId === quotation.id
  }).length
  const rejected = quotation.status === 'rejected'
  const readyToSend = quotationReady(
    {
      id: quotation.id,
      number: quotation.number,
      requestId: form.requestId,
      status: quotation.status,
      rejectionReason: quotation.rejectionReason,
      ...patch(),
    },
    request,
  )

  function submit() {
    const next = patch()
    if (!readyToSend) {
      notify({ title: t('toast.blockedTitle'), description: t('toast.invalidSend'), tone: 'error' })
      return
    }
    const sent = saveQuotation(quotation.id, next, true)
    if (!sent) {
      notify({ title: t('toast.blockedTitle'), description: t('toast.invalidSend'), tone: 'error' })
      return
    }
    notify({ title: t('toast.sentTitle'), description: t('toast.sent') })
    onDone()
  }

  const city = byId(state.cities, request?.cityId)
  const vehicleType = byId(state.vehicleTypes, request?.vehicleTypeId)
  const guest = request
    ? request.guests.map((item) => pick(locale, item.name)).filter(Boolean).join(', ') ||
      pick(locale, request.guestName)
    : ''
  const details = request
    ? [
        { label: t('common.city'), value: city ? pick(locale, city.name) : t('common.none') },
        { label: t('common.guest'), value: guest || t('common.none') },
        { label: t('common.type'), value: vehicleType ? pick(locale, vehicleType.name) : t('common.none') },
        { label: t('common.startDate'), value: formatDate(request.startDate, locale) },
        { label: t('common.pickup'), value: pick(locale, request.pickup) },
        { label: t('common.dropoff'), value: pick(locale, request.dropoff) },
        { label: t('common.phone'), value: request.guestPhone || t('common.none'), ltr: true },
      ]
    : []

  return (
    <div className="grid gap-6">
      <SheetHeader className="p-0 pe-10">
        <SheetTitle>{quotation.number}</SheetTitle>
        <StatusBadge status={quotation.status} />
      </SheetHeader>

      <section className="grid gap-3">
        <h2 className="text-sm font-semibold text-ink">
          {request ? request.id : t('quotations.requestDetails')}
        </h2>
        {details.length > 0 ? (
          <dl className="divide-y overflow-hidden rounded-xl border">
            {details.map((field) => (
              <div key={field.label} className="grid gap-1 px-4 py-3">
                <dt className="text-xs text-slate-500">{field.label}</dt>
                <dd className="font-medium text-ink" dir={field.ltr ? 'ltr' : undefined}>
                  {field.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </section>

      {editable ? (
        <section className="grid gap-3">
          <h2 className="text-sm font-semibold text-ink">{t('quotations.assignment')}</h2>
          <Choice
            placeholder={t('common.vehicle')}
            value={form.vehicleId}
            options={state.vehicles
              .filter((vehicle) => vehicle.active || vehicle.id === form.vehicleId)
              .map((vehicle) => ({ value: vehicle.id, label: vehicle.code }))}
            onChange={(vehicleId) => {
              const vehicle = byId(state.vehicles, vehicleId)
              setForm((current) => ({
                ...current,
                vehicleId,
                driverId: vehicle?.driverId || current.driverId,
              }))
            }}
          />
          <Choice
            placeholder={t('common.driver')}
            value={form.driverId}
            options={state.drivers
              .filter((driver) => driver.active || driver.id === form.driverId)
              .map((driver) => ({ value: driver.id, label: pick(locale, driver.name) }))}
            onChange={(driverId) => setForm((current) => ({ ...current, driverId }))}
          />
          <Choice
            placeholder={t('common.escort')}
            value={form.escortId}
            options={state.escorts.map((escort) => ({ value: escort.id, label: pick(locale, escort.name) }))}
            onChange={(escortId) => setForm((current) => ({ ...current, escortId }))}
          />
        </section>
      ) : null}

      <section className="grid gap-3">
        <h2 className="text-sm font-semibold text-ink">{t('quotations.preparation')}</h2>
        <Field label={t('common.price')}>
          <Input
            type="number"
            min={0}
            disabled={!editable}
            value={form.price}
            onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))}
          />
        </Field>
        <Field label={t('common.validUntil')}>
          <Input
            type="date"
            disabled={!editable}
            value={form.validUntil}
            onChange={(event) => setForm((current) => ({ ...current, validUntil: event.target.value }))}
          />
        </Field>
        <Field label={t('common.currency')}>
          <Input
            disabled={!editable}
            value={form.currency}
            onChange={(event) => setForm((current) => ({ ...current, currency: event.target.value }))}
          />
        </Field>
        <Field label={t('quotations.notesOptional')}>
          <Textarea
            disabled={!editable}
            value={form.notes}
            onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
          />
        </Field>
        {editable ? (
          <Button
            type="button"
            disabled={rejected ? sheetSnapshot(form) === baseline : !readyToSend}
            className={
              rejected
                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                : 'bg-brand text-white hover:bg-brand/90'
            }
            onClick={submit}
          >
            {t(rejected ? 'quotations.resend' : 'quotations.sendQuotation')}
          </Button>
        ) : null}
      </section>
      {quotation.status === 'approved' ? (
        <Button variant="outline" className="h-9 w-full gap-2" asChild>
          <Link to={`/trips?quotation=${quotation.id}`}>
            <span>{t('quotations.viewTrips')}</span>
            <span className="text-xs font-normal text-slate-500">
              {t(tripCount === 1 ? 'quotations.tripCountOne' : 'quotations.tripCount', { count: tripCount })}
            </span>
          </Link>
        </Button>
      ) : null}
    </div>
  )
}

function Choice({
  placeholder,
  value,
  options,
  onChange,
}: {
  placeholder: string
  value: string
  options: Array<{ value: string; label: string }>
  onChange: (value: string) => void
}) {
  return (
    <Select value={value || undefined} onValueChange={onChange}>
      <SelectTrigger className="w-full data-placeholder:text-muted-foreground">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
