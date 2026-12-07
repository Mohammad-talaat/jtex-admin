import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { notify } from '../../lib/notify.tsx'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import type { LegacyColumnDef } from '@tanstack/react-table/legacy'
import { FilterChips, LockedNote, PageHeader, ReasonDialog } from '../../components/blocks.tsx'
import { DataTable } from '../../components/data-table.tsx'
import { StatusBadge } from '../../components/status-badge.tsx'
import { byId, DEMO_TODAY, pick } from '../../domain/derive.ts'
import type { Quotation, RequestRecord, RequestStatus } from '../../domain/types.ts'
import { formatDate } from '../../lib/format.ts'
import { useI18n } from '../../i18n/language.tsx'
import { useDemo } from '../../store/demo-store.tsx'

type RequestRow = {
  id: string
  status: RequestStatus
  guest: string
  guestCount: number
  city: string
  start: string
  route: string
  quotationId: string | null
}

export function RequestsPage() {
  const { t, locale, dir } = useI18n()
  const { state, can } = useDemo()
  const [params, setParams] = useSearchParams()
  const status = params.get('status') ?? 'all'
  const openId = params.get('id')
  const canUpdate = can('requests', 'update')

  const rows = useMemo<RequestRow[]>(() => {
    return state.requests
      .filter((request) => status === 'all' || request.status === status)
      .map((request) => {
        const city = byId(state.cities, request.cityId)
        const guestNames = request.guests.map((guest) => pick(locale, guest.name)).filter(Boolean)
        return {
          id: request.id,
          status: request.status,
          guest: guestNames[0] || pick(locale, request.guestName),
          guestCount: guestNames.length || (request.guestName.en || request.guestName.ar ? 1 : 0),
          city: city ? pick(locale, city.name) : '',
          start: formatDate(request.startDate, locale),
          route: request.rides[0]
            ? `${pick(locale, request.rides[0].from)} → ${pick(locale, request.rides[0].to)}`
            : `${pick(locale, request.pickup)} → ${pick(locale, request.dropoff)}`,
          quotationId: request.quotationId,
        }
      })
  }, [locale, state.cities, state.requests, status])

  const columns = useMemo<LegacyColumnDef<RequestRow>[]>(
    () => [
      { accessorKey: 'id', header: t('common.request') },
      {
        accessorKey: 'status',
        header: t('common.status'),
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        accessorKey: 'guest',
        header: t('common.guest'),
        cell: ({ row }) => <GuestCount name={row.original.guest} count={row.original.guestCount} label={t('common.guests')} />,
      },
      { accessorKey: 'city', header: t('common.city') },
      { accessorKey: 'start', header: t('common.startDate') },
      { accessorKey: 'route', header: t('common.route') },
      {
        accessorKey: 'quotationId',
        header: t('common.linkedQuotation'),
        cell: ({ row }) => {
          const id = row.original.quotationId
          if (!id) return t('common.none')
          const quotation = byId(state.quotations, id)
          const filter = quotation ? quotationFilter(quotation) : 'all'
          return (
            <Link
              to={filter === 'all' ? '/quotations' : `/quotations?status=${filter}`}
              className="font-semibold text-brand underline decoration-brand/50 decoration-2 underline-offset-4 hover:decoration-brand"
              onClick={(event) => event.stopPropagation()}
            >
              {id}
            </Link>
          )
        },
      },
    ],
    [state.quotations, t],
  )

  function setStatus(next: string) {
    const nextParams = new URLSearchParams(params)
    if (next === 'all') nextParams.delete('status')
    else nextParams.set('status', next)
    setParams(nextParams)
  }

  function openRequest(row: RequestRow) {
    const nextParams = new URLSearchParams(params)
    nextParams.set('id', row.id)
    setParams(nextParams)
  }

  function closeRequest() {
    const nextParams = new URLSearchParams(params)
    nextParams.delete('id')
    setParams(nextParams)
  }

  const request = byId(state.requests, openId)

  return (
    <div>
      <PageHeader title={t('requests.title')} subtitle={t('requests.subtitle')} />
      <FilterChips
        value={status}
        onChange={setStatus}
        onReset={() => setStatus('all')}
        options={[
          { value: 'all', label: `${t('common.all')} : ${state.requests.length}` },
          {
            value: 'pending',
            label: `${t('status.pending')} : ${state.requests.filter((request) => request.status === 'pending').length}`,
          },
          {
            value: 'change_requested',
            label: `${t('status.change_requested')} : ${state.requests.filter((request) => request.status === 'change_requested').length}`,
          },
          {
            value: 'approved',
            label: `${t('status.approved')} : ${state.requests.filter((request) => request.status === 'approved').length}`,
          },
        ]}
      />
      <DataTable data={rows} columns={columns} onRowClick={openRequest} empty={t('common.empty')} />
      <Sheet open={Boolean(request)} onOpenChange={(open) => !open && closeRequest()}>
        <SheetContent
          side={dir === 'rtl' ? 'left' : 'right'}
          className="w-full overflow-y-auto p-6 data-[side=left]:sm:max-w-4xl data-[side=right]:sm:max-w-4xl"
        >
          {request ? (
            <RequestEditor request={request} canUpdate={canUpdate} onClose={closeRequest} />
          ) : (
            <SheetHeader>
              <SheetTitle>{t('requests.title')}</SheetTitle>
            </SheetHeader>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}

function RequestEditor({
  request,
  canUpdate,
  onClose,
}: {
  request: RequestRecord
  canUpdate: boolean
  onClose: () => void
}) {
  const { t, locale } = useI18n()
  const { state, requestChanges, approveRequest, resubmitRequest } = useDemo()
  const [reasonOpen, setReasonOpen] = useState(false)
  const city = byId(state.cities, request.cityId)
  const vehicleType = byId(state.vehicleTypes, request.vehicleTypeId)
  const guests = request.guests.map((item) => pick(locale, item.name)).filter(Boolean)
  const guestLabel = guests.length > 1 ? t('common.guests') : t('common.guest')
  const details = [
    { label: t('common.city'), value: city ? pick(locale, city.name) : t('common.none') },
    {
      label: guestLabel,
      count: guests.length > 1 ? guests.length : undefined,
      value:
        guests.length > 1 ? (
          <span className="flex flex-col gap-1.5">
            {guests.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </span>
        ) : (
          guests[0] || pick(locale, request.guestName) || t('common.none')
        ),
    },
    { label: t('common.type'), value: vehicleType ? pick(locale, vehicleType.name) : t('common.none') },
    { label: t('common.startDate'), value: formatDate(request.startDate, locale) },
    { label: t('common.pickup'), value: pick(locale, request.pickup) },
    { label: t('common.dropoff'), value: pick(locale, request.dropoff) },
    { label: t('common.phone'), value: request.guestPhone || t('common.none'), ltr: true },
  ]

  return (
    <div className="grid gap-6">
      <SheetHeader className="p-0 pe-10">
        <SheetTitle className="flex items-center gap-2">
          {request.id}
          <StatusBadge status={request.status} />
        </SheetTitle>
      </SheetHeader>
      {request.status === 'approved' ? <LockedNote>{t('lock.requestApproved')}</LockedNote> : null}
      {request.status === 'change_requested' && request.changeReason ? (
        <LockedNote>{pick(locale, request.changeReason)}</LockedNote>
      ) : null}
      <dl className="divide-y overflow-hidden rounded-xl border">
        {details.map((field) => (
          <div key={field.label} className="grid gap-1 px-4 py-3">
            <dt className="flex items-center gap-2 text-xs text-slate-500">
              {field.label}
              {field.count ? <CountMark count={field.count} label={field.label} /> : null}
            </dt>
            <dd className="font-medium text-ink" dir={field.ltr ? 'ltr' : undefined}>
              {field.value}
            </dd>
          </div>
        ))}
      </dl>
      {canUpdate && request.status === 'pending' ? (
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => setReasonOpen(true)}>
            {t('requests.requestChanges')}
          </Button>
          <Button
            type="button"
            onClick={() => {
              const quotationId = approveRequest(request.id)
              if (!quotationId) return
              notify({
                title: t('toast.approvedTitle'),
                description: <ApprovedRequestToast id={quotationId} />,
                duration: 8000,
              })
              onClose()
            }}
          >
            {t('requests.approve')}
          </Button>
        </div>
      ) : null}
      {canUpdate && request.status === 'change_requested' ? (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={() => {
              resubmitRequest(request.id)
              notify({
                title: t('toast.submittedTitle'),
                description: t('toast.resubmitted'),
              })
              onClose()
            }}
          >
            {t('requests.submit')}
          </Button>
          <Button type="button" variant="outline" onClick={() => setReasonOpen(true)}>
            {t('requests.revise')}
          </Button>
        </div>
      ) : null}
      <ReasonDialog
        open={reasonOpen}
        title={request.status === 'change_requested' ? t('requests.revise') : t('requests.changeTitle')}
        onOpenChange={setReasonOpen}
        onConfirm={(reason) => {
          requestChanges(request.id, reason)
          notify({
            title:
              request.status === 'change_requested' ? t('toast.revisedTitle') : t('toast.changesTitle'),
            description:
              request.status === 'change_requested' ? t('toast.revised') : t('toast.changesRequested'),
          })
        }}
      />
    </div>
  )
}

function CountMark({ count, label }: { count: number; label: string }) {
  return (
    <span
      className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-brand px-1.5 text-xs font-semibold text-white"
      aria-label={`${count} ${label}`}
    >
      {count}
    </span>
  )
}

function GuestCount({ name, count, label }: { name: string; count: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-2.5 pe-3">
      <span>{name}</span>
      {count > 1 ? <CountMark count={count} label={label} /> : null}
    </span>
  )
}

function quotationFilter(quotation: Quotation) {
  if (quotation.status !== 'approved' && quotation.validUntil && quotation.validUntil < DEMO_TODAY) {
    return 'expired'
  }
  return quotation.status
}

function ApprovedRequestToast({ id }: { id: string }) {
  const { t } = useI18n()
  const message = t('toast.approvedRequest', { id })
  const [before, after] = message.split(id)
  return (
    <span>
      {before}
      <Link to="/quotations?status=draft" className="font-semibold underline underline-offset-2">
        {id}
      </Link>
      {after}
    </span>
  )
}

