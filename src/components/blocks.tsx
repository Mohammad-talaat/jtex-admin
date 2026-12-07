import { useEffect, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { Localized } from '../domain/types.ts'
import { useI18n } from '../i18n/language.tsx'
import { cn } from 'cn'

export function PageHeader({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
        {subtitle ? <p className="mt-1 max-w-2xl text-sm text-slate-600">{subtitle}</p> : null}
      </div>
      {children}
    </div>
  )
}

export function FilterChips({
  value,
  options,
  onChange,
  onReset,
}: {
  value: string
  options: Array<{ value: string; label: string }>
  onChange: (value: string) => void
  onReset?: () => void
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={cn(
            'rounded-full border px-3 py-1 text-sm',
            value === option.value
              ? 'border-brand bg-brand text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300',
          )}
        >
          {option.label}
        </button>
      ))}
      {onReset ? <ResetFiltersButton onClick={onReset} /> : null}
    </div>
  )
}

export function ResetFiltersButton({ onClick }: { onClick: () => void }) {
  const { t } = useI18n()
  return (
    <Button
      type="button"
      variant="ghost"
      className="h-8 rounded-full border border-slate-300 bg-transparent px-3 text-slate-700 hover:bg-slate-50"
      onClick={onClick}
    >
      {t('common.reset')}
    </Button>
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  )
}

export function LockedNote({ children }: { children: ReactNode }) {
  return <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">{children}</p>
}

export function DemoCallout({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  return (
    <div className="rounded-lg border border-dashed border-brand/40 bg-blue-50/70 p-3">
      <p className="mb-2 text-xs font-semibold tracking-wide text-brand uppercase">{t('common.demo')}</p>
      {children}
    </div>
  )
}

export function ReasonDialog({
  open,
  title,
  onOpenChange,
  onConfirm,
}: {
  open: boolean
  title: string
  onOpenChange: (open: boolean) => void
  onConfirm: (reason: Localized) => void
}) {
  const { t } = useI18n()
  const [english, setEnglish] = useState('')
  const [arabic, setArabic] = useState('')

  useEffect(() => {
    if (!open) return
    setEnglish('')
    setArabic('')
  }, [open])

  const ready = english.trim().length > 0 || arabic.trim().length > 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3">
          <Field label={t('common.en')}>
            <Textarea value={english} onChange={(event) => setEnglish(event.target.value)} />
          </Field>
          <Field label={t('common.ar')}>
            <Textarea value={arabic} onChange={(event) => setArabic(event.target.value)} dir="rtl" />
          </Field>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button
            type="button"
            disabled={!ready}
            onClick={() => {
              const en = english.trim()
              const ar = arabic.trim()
              onConfirm({ en: en || ar, ar: ar || en })
              onOpenChange(false)
            }}
          >
            {t('common.save')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
