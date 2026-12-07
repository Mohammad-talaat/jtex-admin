import type { ReactNode } from 'react'
import { toast } from 'sonner'
import { catalogs, translate, type MessageKey } from '../i18n/catalog.ts'

type Tone = 'success' | 'error'

function label(key: MessageKey) {
  const lang = document.documentElement.lang === 'ar' ? 'ar' : 'en'
  return translate(catalogs[lang], key)
}

export function notify({
  title,
  description,
  tone = 'success',
  undo,
  duration = 6500,
}: {
  title: string
  description?: ReactNode
  tone?: Tone
  undo?: () => void
  duration?: number
}) {
  const show = tone === 'error' ? toast.error : toast.success
  show(title, {
    description,
    duration,
    action: {
      label: label(undo ? 'toast.undo' : 'toast.dismiss'),
      onClick: () => undo?.(),
    },
  })
}
