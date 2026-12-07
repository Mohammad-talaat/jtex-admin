import { Badge } from '@/components/ui/badge'
import type { MessageKey } from '../i18n/catalog.ts'
import { useI18n } from '../i18n/language.tsx'

const keys = {
  pending: 'status.pending',
  change_requested: 'status.change_requested',
  approved: 'status.approved',
  draft: 'status.draft',
  sent: 'status.sent',
  rejected: 'status.rejected',
  scheduled: 'status.scheduled',
  in_progress: 'status.in_progress',
  completed: 'status.completed',
  departed: 'status.departed',
  on_board: 'status.on_board',
  arrived: 'status.arrived',
} as const

const tones: Record<keyof typeof keys, string> = {
  pending: 'border-amber-200 bg-amber-50 text-amber-800',
  change_requested: 'border-sky-200 bg-sky-50 text-sky-800',
  approved: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  draft: 'border-slate-200 bg-slate-100 text-slate-700',
  sent: 'border-blue-200 bg-blue-50 text-blue-800',
  rejected: 'border-rose-200 bg-rose-50 text-rose-800',
  scheduled: 'border-slate-200 bg-slate-100 text-slate-700',
  in_progress: 'border-amber-200 bg-amber-50 text-amber-800',
  completed: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  departed: 'border-blue-200 bg-blue-50 text-blue-800',
  on_board: 'border-sky-200 bg-sky-50 text-sky-800',
  arrived: 'border-emerald-200 bg-emerald-50 text-emerald-800',
}

export function StatusBadge({ status }: { status: keyof typeof keys }) {
  const { t } = useI18n()
  const key: MessageKey = keys[status]
  return (
    <Badge variant="outline" className={tones[status]}>
      {t(key)}
    </Badge>
  )
}
