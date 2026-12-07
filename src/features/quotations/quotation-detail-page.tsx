import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { notify } from '../../lib/notify.tsx'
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
import { Textarea } from '@/components/ui/textarea'
import { DemoCallout, Field, LockedNote, PageHeader, ReasonDialog } from '../../components/blocks.tsx'
import { RidesTable } from '../../components/rides-table.tsx'
import { StatusBadge } from '../../components/status-badge.tsx'
import { byId, pick, quotationReady } from '../../domain/derive.ts'
import type { Localized, Quotation } from '../../domain/types.ts'
import { formatDate } from '../../lib/format.ts'
import { useI18n } from '../../i18n/language.tsx'
import { useDemo } from '../../store/demo-store.tsx'

export function QuotationDetailPage() {
  const { id } = useParams()
  const { t, locale } = useI18n()
  const { state, can, saveQuotation, rejectQuotation, approveQuotation } = useDemo()
  const navigate = useNavigate()
  const quotation = byId(state.quotations, id)
  const request = byId(state.requests, quotation?.requestId)
  const [draft, setDraft] = useState<Quotation | null>(quotation ?? null)
  const [reasonOpen, setReasonOpen] = useState(false)

  useEffect(() => {
    setDraft(quotation ?? null)
  }, [quotation])

  if (!quotation || !request || !draft) {
    return (
      <div>
        <PageHeader title={t('quotations.title')} />
        <p className="text-sm text-slate-600">{t('common.empty')}</p>
      </div>
    )
  }

  const client = byId(state.clients, request.clientId)
  const city = byId(state.cities, request.cityId)
  const vehicleType = byId(state.vehicleTypes, request.vehicleTypeId)
  const editable = can('quotations', 'update') && (quotation.status === 'draft' || quotation.status === 'rejected')
  const ready = quotationReady({ ...draft, status: quotation.status }, request)

  function patch() {
    return {
      price: draft?.price ?? null,
      validUntil: draft?.validUntil ?? null,
      currency: draft?.currency || 'SAR',
      notes: draft?.notes ?? { en: '', ar: '' },
      assignments: (draft?.assignments ?? []).filter((row) => row.vehicleId && row.driverId),
      rideAssignments: [],
    }
  }

  function setAssignment(next: { vehicleId?: string; driverId?: string; escortId?: string }) {
    setDraft((current) => {
      if (!current) return current
      const first = current.assignments[0] ?? {
        id: `ASG-${current.id}`,
        vehicleId: '',
        driverId: '',
        escortId: '',
      }
      return {
        ...current,
        assignments: [{ ...first, ...next }, ...current.assignments.slice(1)],
      }
    })
  }

  return (
    <div className="grid gap-6">
      <PageHeader title={quotation.number} subtitle={client ? pick(locale, client.name) : undefined}>
        <StatusBadge status={quotation.status} />
      </PageHeader>
      <Button type="button" variant="ghost" className="w-fit px-0" onClick={() => navigate('/quotations')}>
        <ChevronRight className="rotate-180 rtl:rotate-0" />
        {t('common.back')}
      </Button>
      {quotation.status === 'sent' ? <LockedNote>{t('lock.quotationSent')}</LockedNote> : null}
      {quotation.status === 'approved' ? <LockedNote>{t('lock.quotationApproved')}</LockedNote> : null}
      {quotation.status === 'rejected' && quotation.rejectionReason ? (
        <LockedNote>{pick(locale, quotation.rejectionReason)}</LockedNote>
      ) : null}
      <section className="rounded-xl border bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-ink">{t('quotations.requestDetails')}</h2>
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <Info label={t('common.request')} value={request.id} />
          <Info label={t('common.guests')} value={request.guests.map((guest) => pick(locale, guest.name)).join(', ')} />
          <Info label={t('common.city')} value={city ? pick(locale, city.name) : ''} />
          <Info label={t('common.type')} value={vehicleType ? pick(locale, vehicleType.name) : ''} />
          <Info label={t('common.startDate')} value={formatDate(request.startDate, locale)} />
        </dl>
        <p className="mt-4 text-sm text-slate-600">{t('quotations.ridesNote')}</p>
        <div className="mt-3">
          <RidesTable request={request} />
        </div>
      </section>
      {editable ? (
        <section className="grid gap-3 rounded-xl border bg-white p-4">
          <h2 className="text-sm font-semibold text-ink">{t('quotations.assignment')}</h2>
          <AssignmentSelect
            placeholder={t('common.vehicle')}
            value={draft.assignments[0]?.vehicleId ?? ''}
            options={state.vehicles
              .filter((vehicle) => vehicle.active || vehicle.id === draft.assignments[0]?.vehicleId)
              .map((vehicle) => ({ value: vehicle.id, label: vehicle.code }))}
            onChange={(vehicleId) => {
              const vehicle = byId(state.vehicles, vehicleId)
              setAssignment({ vehicleId, driverId: vehicle?.driverId ?? draft.assignments[0]?.driverId ?? '' })
            }}
          />
          <AssignmentSelect
            placeholder={t('common.driver')}
            value={draft.assignments[0]?.driverId ?? ''}
            options={state.drivers
              .filter((driver) => driver.active || driver.id === draft.assignments[0]?.driverId)
              .map((driver) => ({ value: driver.id, label: pick(locale, driver.name) }))}
            onChange={(driverId) => setAssignment({ driverId })}
          />
          <AssignmentSelect
            placeholder={t('common.escort')}
            value={draft.assignments[0]?.escortId ?? ''}
            options={state.escorts.map((escort) => ({ value: escort.id, label: pick(locale, escort.name) }))}
            onChange={(escortId) => setAssignment({ escortId })}
          />
        </section>
      ) : null}
      <section className="grid gap-4 rounded-xl border bg-white p-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label={t('common.price')}>
            <Input
              type="number"
              min={0}
              disabled={!editable}
              value={draft.price ?? ''}
              onChange={(event) =>
                setDraft((current) =>
                  current
                    ? { ...current, price: event.target.value === '' ? null : Number(event.target.value) }
                    : current,
                )
              }
            />
          </Field>
          <Field label={t('common.currency')}>
            <Input value="SAR" disabled />
          </Field>
          <Field label={t('common.validUntil')}>
            <Input
              type="date"
              disabled={!editable}
              value={draft.validUntil ?? ''}
              onChange={(event) =>
                setDraft((current) =>
                  current ? { ...current, validUntil: event.target.value || null } : current,
                )
              }
            />
          </Field>
        </div>
        <NoteFields
          value={draft.notes}
          disabled={!editable}
          onChange={(notes) => setDraft((current) => (current ? { ...current, notes } : current))}
        />
        {editable && !ready ? <p className="text-sm text-slate-500">{t('quotations.sendBlocked')}</p> : null}
        {editable ? (
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                saveQuotation(quotation.id, patch(), false)
                notify({ title: t('toast.savedTitle'), description: t('quotations.saved') })
              }}
            >
              {t('common.save')}
            </Button>
            <Button
              type="button"
              disabled={!ready}
              onClick={() => {
                const ok = saveQuotation(quotation.id, patch(), true)
                if (!ok) {
                  notify({ title: t('toast.blockedTitle'), description: t('toast.invalidSend'), tone: 'error' })
                  return
                }
                notify({ title: t('toast.sentTitle'), description: t('toast.sent') })
              }}
            >
              {t('quotations.send')}
            </Button>
          </div>
        ) : null}
      </section>
      {can('quotations', 'update') && quotation.status === 'sent' ? (
        <DemoCallout>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => setReasonOpen(true)}>
              {t('quotations.reject')}
            </Button>
            <Button
              type="button"
              onClick={() => {
                const projectId = approveQuotation(quotation.id)
                if (!projectId) return
                notify({
                  title: t('toast.approvedTitle'),
                  description: t('toast.approvedQuotation'),
                })
              }}
            >
              {t('quotations.approve')}
            </Button>
          </div>
        </DemoCallout>
      ) : null}
      <ReasonDialog
        open={reasonOpen}
        title={t('quotations.rejectTitle')}
        onOpenChange={setReasonOpen}
        onConfirm={(reason) => {
          rejectQuotation(quotation.id, reason)
          notify({ title: t('toast.rejectedTitle'), description: t('toast.rejected') })
        }}
      />
    </div>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-900">{value}</dd>
    </div>
  )
}

function NoteFields({
  value,
  disabled,
  onChange,
}: {
  value: Localized
  disabled: boolean
  onChange: (value: Localized) => void
}) {
  const { t } = useI18n()
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label={`${t('common.notes')} · ${t('common.en')}`}>
        <Textarea
          value={value.en}
          disabled={disabled}
          onChange={(event) => onChange({ ...value, en: event.target.value })}
        />
      </Field>
      <Field label={`${t('common.notes')} · ${t('common.ar')}`}>
        <Textarea
          dir="rtl"
          value={value.ar}
          disabled={disabled}
          onChange={(event) => onChange({ ...value, ar: event.target.value })}
        />
      </Field>
    </div>
  )
}

function AssignmentSelect({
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
