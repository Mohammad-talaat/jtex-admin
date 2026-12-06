import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { ChevronRight, Plus, Trash2 } from 'lucide-react'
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
import { StatusBadge } from '../../components/status-badge.tsx'
import { byId, pick, quotationReady } from '../../domain/derive.ts'
import type { Assignment, Localized, Quotation } from '../../domain/types.ts'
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
  const project = state.projects.find((item) => item.quotationId === quotation.id)
  const editable = can('quotations', 'update') && (quotation.status === 'draft' || quotation.status === 'rejected')
  const ready = quotationReady(
    { ...draft, status: quotation.status },
    request,
    state.vehicles,
  )

  function patch() {
    return {
      price: draft?.price ?? null,
      validUntil: draft?.validUntil ?? null,
      notes: draft?.notes ?? { en: '', ar: '' },
      assignments: (draft?.assignments ?? []).filter((row) => row.vehicleId && row.driverId),
    }
  }

  function updateRow(rowId: string, next: Partial<Assignment>) {
    setDraft((current) =>
      current
        ? {
            ...current,
            assignments: current.assignments.map((row) => (row.id === rowId ? { ...row, ...next } : row)),
          }
        : current,
    )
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
          <Info label={t('common.guest')} value={pick(locale, request.guestName)} />
          <Info label={t('common.city')} value={city ? pick(locale, city.name) : ''} />
          <Info label={t('common.type')} value={vehicleType ? pick(locale, vehicleType.name) : ''} />
          <Info label={t('common.startDate')} value={formatDate(request.startDate, locale)} />
          <Info label={t('common.phone')} value={request.guestPhone} />
          <Info label={t('common.pickup')} value={pick(locale, request.pickup)} />
          <Info label={t('common.dropoff')} value={pick(locale, request.dropoff)} />
        </dl>
      </section>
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
        <div className="grid gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-ink">{t('common.assignments')}</h2>
            {editable ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setDraft((current) =>
                    current
                      ? {
                          ...current,
                          assignments: [
                            ...current.assignments,
                            { id: `new-${crypto.randomUUID()}`, vehicleId: '', driverId: '' },
                          ],
                        }
                      : current,
                  )
                }
              >
                <Plus />
                {t('quotations.addAssignment')}
              </Button>
            ) : null}
          </div>
          {draft.assignments.map((row) => (
            <div key={row.id} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
              <Select
                value={row.vehicleId}
                disabled={!editable}
                onValueChange={(vehicleId) => updateRow(row.id, { vehicleId })}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('common.vehicle')} />
                </SelectTrigger>
                <SelectContent>
                  {state.vehicles
                    .filter(
                      (vehicle) =>
                        vehicle.vehicleTypeId === request.vehicleTypeId &&
                        (vehicle.active || vehicle.id === row.vehicleId),
                    )
                    .map((vehicle) => (
                      <SelectItem key={vehicle.id} value={vehicle.id}>
                        {vehicle.code}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <Select
                value={row.driverId}
                disabled={!editable}
                onValueChange={(driverId) => updateRow(row.id, { driverId })}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('common.driver')} />
                </SelectTrigger>
                <SelectContent>
                  {state.drivers
                    .filter((driver) => driver.active || driver.id === row.driverId)
                    .map((driver) => (
                      <SelectItem key={driver.id} value={driver.id}>
                        {pick(locale, driver.name)}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {editable ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={t('common.remove')}
                  onClick={() =>
                    setDraft((current) =>
                      current
                        ? { ...current, assignments: current.assignments.filter((item) => item.id !== row.id) }
                        : current,
                    )
                  }
                >
                  <Trash2 />
                </Button>
              ) : null}
            </div>
          ))}
          {editable && !ready ? <p className="text-sm text-slate-500">{t('quotations.sendBlocked')}</p> : null}
        </div>
        {editable ? (
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                saveQuotation(quotation.id, patch(), false)
                toast.success(t('quotations.saved'))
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
                  toast.error(t('toast.invalidSend'))
                  return
                }
                toast.success(t('toast.sent'))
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
                toast.success(t('toast.approvedQuotation', { id: projectId }))
                navigate(`/bookings/${projectId}`)
              }}
            >
              {t('quotations.approve')}
            </Button>
          </div>
        </DemoCallout>
      ) : null}
      {project ? (
        <Button type="button" variant="outline" className="w-fit" asChild>
          <Link to={`/bookings/${project.id}`}>
            {project.id}
            <ChevronRight className="rtl:rotate-180" />
          </Link>
        </Button>
      ) : null}
      <ReasonDialog
        open={reasonOpen}
        title={t('quotations.rejectTitle')}
        onOpenChange={setReasonOpen}
        onConfirm={(reason) => {
          rejectQuotation(quotation.id, reason)
          toast.success(t('toast.rejected'))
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
