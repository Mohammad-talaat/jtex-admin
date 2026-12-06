import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import type { LegacyColumnDef } from '@tanstack/react-table/legacy'
import { DemoCallout, Field, FilterChips, LockedNote, PageHeader, ReasonDialog } from '../../components/blocks.tsx'
import { DataTable } from '../../components/data-table.tsx'
import { StatusBadge } from '../../components/status-badge.tsx'
import { byId, pick } from '../../domain/derive.ts'
import type { Localized, RequestRecord, RequestStatus } from '../../domain/types.ts'
import { formatDate } from '../../lib/format.ts'
import { useI18n } from '../../i18n/language.tsx'
import { useDemo } from '../../store/demo-store.tsx'

type RequestRow = {
  id: string
  status: RequestStatus
  guest: string
  city: string
  start: string
  route: string
  quotation: string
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
        return {
          id: request.id,
          status: request.status,
          guest: pick(locale, request.guestName),
          city: city ? pick(locale, city.name) : '',
          start: formatDate(request.startDate, locale),
          route: `${pick(locale, request.pickup)} → ${pick(locale, request.dropoff)}`,
          quotation: request.quotationId ?? t('common.none'),
        }
      })
  }, [locale, state.cities, state.requests, status, t])

  const columns = useMemo<LegacyColumnDef<RequestRow>[]>(
    () => [
      { accessorKey: 'id', header: t('common.request') },
      {
        accessorKey: 'status',
        header: t('common.status'),
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      { accessorKey: 'guest', header: t('common.guest') },
      { accessorKey: 'city', header: t('common.city') },
      { accessorKey: 'start', header: t('common.startDate') },
      { accessorKey: 'route', header: t('common.route') },
      { accessorKey: 'quotation', header: t('common.linkedQuotation') },
    ],
    [t],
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
        options={[
          { value: 'all', label: t('common.all') },
          { value: 'pending', label: t('status.pending') },
          { value: 'change_requested', label: t('status.change_requested') },
          { value: 'approved', label: t('status.approved') },
        ]}
      />
      <DataTable data={rows} columns={columns} onRowClick={openRequest} empty={t('common.empty')} />
      <Sheet open={Boolean(request)} onOpenChange={(open) => !open && closeRequest()}>
        <SheetContent
          side={dir === 'rtl' ? 'left' : 'right'}
          className="w-full overflow-y-auto p-6 data-[side=left]:sm:max-w-xl data-[side=right]:sm:max-w-xl"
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
  const { state, saveRequest, requestChanges, approveRequest, resubmitRequest } = useDemo()
  const navigate = useNavigate()
  const [draft, setDraft] = useState(request)
  const [reasonOpen, setReasonOpen] = useState(false)
  const editable = canUpdate && request.status === 'pending'

  useEffect(() => {
    setDraft(request)
  }, [request])

  const city = byId(state.cities, request.cityId)
  const vehicleType = byId(state.vehicleTypes, request.vehicleTypeId)
  const client = byId(state.clients, request.clientId)

  function patchFromDraft() {
    return {
      vehicleTypeId: draft.vehicleTypeId,
      cityId: draft.cityId,
      startDate: draft.startDate,
      pickup: draft.pickup,
      dropoff: draft.dropoff,
      guestName: draft.guestName,
      guestPhone: draft.guestPhone,
    }
  }

  function updateLocalized(
    key: 'pickup' | 'dropoff' | 'guestName',
    language: 'en' | 'ar',
    value: string,
  ) {
    setDraft((current) => ({
      ...current,
      [key]: { ...current[key], [language]: value },
    }))
  }

  return (
    <div className="grid gap-4">
      <SheetHeader className="p-0 pe-10">
        <SheetTitle className="flex items-center gap-2">
          {request.id}
          <StatusBadge status={request.status} />
        </SheetTitle>
      </SheetHeader>
      <p className="text-sm text-slate-600">
        {client ? pick(locale, client.name) : ''}
        {city ? ` · ${pick(locale, city.name)}` : ''}
        {vehicleType ? ` · ${pick(locale, vehicleType.name)}` : ''}
      </p>
      {request.status === 'approved' ? <LockedNote>{t('lock.requestApproved')}</LockedNote> : null}
      {request.status === 'change_requested' && request.changeReason ? (
        <LockedNote>
          {t('lock.changeRequested')} {pick(locale, request.changeReason)}
        </LockedNote>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t('common.type')}>
          <Select
            value={draft.vehicleTypeId}
            disabled={!editable}
            onValueChange={(vehicleTypeId) => setDraft((current) => ({ ...current, vehicleTypeId }))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {state.vehicleTypes
                .filter((item) => item.active || item.id === draft.vehicleTypeId)
                .map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {pick(locale, item.name)}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label={t('common.city')}>
          <Select
            value={draft.cityId}
            disabled={!editable}
            onValueChange={(cityId) => setDraft((current) => ({ ...current, cityId }))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {state.cities
                .filter((item) => item.active || item.id === draft.cityId)
                .map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {pick(locale, item.name)}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label={t('common.startDate')}>
          <Input
            type="date"
            value={draft.startDate}
            disabled={!editable}
            onChange={(event) => setDraft((current) => ({ ...current, startDate: event.target.value }))}
          />
        </Field>
        <Field label={t('common.phone')}>
          <Input
            value={draft.guestPhone}
            disabled={!editable}
            onChange={(event) => setDraft((current) => ({ ...current, guestPhone: event.target.value }))}
          />
        </Field>
      </div>
      <LocalizedFields
        label={t('common.guest')}
        value={draft.guestName}
        disabled={!editable}
        onChange={(language, value) => updateLocalized('guestName', language, value)}
      />
      <LocalizedFields
        label={t('common.pickup')}
        value={draft.pickup}
        disabled={!editable}
        onChange={(language, value) => updateLocalized('pickup', language, value)}
      />
      <LocalizedFields
        label={t('common.dropoff')}
        value={draft.dropoff}
        disabled={!editable}
        onChange={(language, value) => updateLocalized('dropoff', language, value)}
      />
      {request.quotationId ? (
        <Button type="button" variant="outline" onClick={() => navigate(`/quotations/${request.quotationId}`)}>
          {t('requests.openQuotation')}
          <ChevronRight className="rtl:rotate-180" />
        </Button>
      ) : null}
      {editable ? (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              saveRequest(request.id, patchFromDraft())
              toast.success(t('toast.saved'))
            }}
          >
            {t('common.save')}
          </Button>
          <Button type="button" variant="outline" onClick={() => setReasonOpen(true)}>
            {t('requests.requestChanges')}
          </Button>
          <Button
            type="button"
            onClick={() => {
              saveRequest(request.id, patchFromDraft())
              const quotationId = approveRequest(request.id)
              if (!quotationId) return
              toast.success(t('toast.approvedRequest', { id: quotationId }))
              onClose()
              navigate(`/quotations/${quotationId}`)
            }}
          >
            {t('requests.approve')}
          </Button>
        </div>
      ) : null}
      {canUpdate && request.status === 'change_requested' ? (
        <DemoCallout>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              resubmitRequest(request.id)
              toast.success(t('toast.resubmitted'))
            }}
          >
            {t('requests.resubmit')}
          </Button>
        </DemoCallout>
      ) : null}
      <ReasonDialog
        open={reasonOpen}
        title={t('requests.changeTitle')}
        onOpenChange={setReasonOpen}
        onConfirm={(reason) => {
          saveRequest(request.id, patchFromDraft())
          requestChanges(request.id, reason)
          toast.success(t('toast.changesRequested'))
        }}
      />
    </div>
  )
}

function LocalizedFields({
  label,
  value,
  disabled,
  onChange,
}: {
  label: string
  value: Localized
  disabled: boolean
  onChange: (language: 'en' | 'ar', value: string) => void
}) {
  const { t } = useI18n()
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label={`${label} · ${t('common.en')}`}>
        <Input value={value.en} disabled={disabled} onChange={(event) => onChange('en', event.target.value)} />
      </Field>
      <Field label={`${label} · ${t('common.ar')}`}>
        <Input
          value={value.ar}
          disabled={disabled}
          dir="rtl"
          onChange={(event) => onChange('ar', event.target.value)}
        />
      </Field>
    </div>
  )
}
