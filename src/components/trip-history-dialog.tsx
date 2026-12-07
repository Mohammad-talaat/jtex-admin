import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { pick, snapshotTrip } from '../domain/derive.ts'
import type { RequestRecord, Trip, TripEvent } from '../domain/types.ts'
import { formatDateTime } from '../lib/format.ts'
import { useI18n } from '../i18n/language.tsx'
import { StatusBadge } from './status-badge.tsx'

export function TripHistoryDialog({
  trip,
  request,
  events: eventsProp,
  open,
  onOpenChange,
}: {
  trip: Trip | null
  request: RequestRecord | null
  events?: TripEvent[]
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t, locale } = useI18n()
  const events = eventsProp ?? (trip && request ? snapshotTrip(trip, request).events : [])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('common.history')}</DialogTitle>
        </DialogHeader>
        {events.length === 0 ? (
          <p className="text-sm text-slate-600">{t('trips.noEvents')}</p>
        ) : (
          <ol className="grid gap-3">
            {events.map((event) => (
              <li key={event.id} className="flex items-start justify-between gap-3 border-b pb-3 last:border-0">
                <div>
                  <StatusBadge status={event.action} />
                  <p className="mt-2 text-sm text-slate-800">{pick(locale, event.destination)}</p>
                </div>
                <time className="text-sm text-slate-500">{formatDateTime(event.at, locale)}</time>
              </li>
            ))}
          </ol>
        )}
      </DialogContent>
    </Dialog>
  )
}
