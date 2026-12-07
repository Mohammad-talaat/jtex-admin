import { useState } from 'react'
import { NavLink, Outlet } from 'react-router'
import {
  Bell,
  Briefcase,
  FileText,
  Inbox,
  LayoutDashboard,
  Menu,
  Route,
  Settings2,
  Shield,
  User,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { CONFIG_SCREENS, SCREEN_PATH } from '../../domain/permissions.ts'
import type { ScreenId } from '../../domain/types.ts'
import type { MessageKey } from '../../i18n/catalog.ts'
import { useI18n } from '../../i18n/language.tsx'
import { useDemo } from '../../store/demo-store.tsx'
import { cn } from 'cn'

const mainItems: Array<{ screen: ScreenId; icon: typeof Inbox }> = [
  { screen: 'overview', icon: LayoutDashboard },
  { screen: 'requests', icon: Inbox },
  { screen: 'quotations', icon: FileText },
  { screen: 'bookings', icon: Briefcase },
  { screen: 'trips', icon: Route },
]

const configIcons: Partial<Record<ScreenId, typeof Settings2>> = {
  cities: Settings2,
  vehicles: Settings2,
  drivers: Settings2,
}

function Wordmark() {
  const { locale } = useI18n()
  return (
    <p
      className={cn(
        'text-2xl font-semibold text-white',
        locale === 'en' && 'tracking-[0.22em]',
      )}
    >
      {locale === 'ar' ? 'جتكس' : 'JTEX'}
    </p>
  )
}

function SideNav({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useI18n()
  const { can, state } = useDemo()
  const pending = state.requests.filter((request) => request.status === 'pending').length
  const sent = state.quotations.filter((quotation) => quotation.status === 'sent').length
  const badges: Partial<Record<ScreenId, number>> = {
    requests: pending,
    quotations: sent,
  }
  const configItems = CONFIG_SCREENS.filter((screen) => screen !== 'vehicleTypes' && can(screen, 'view'))

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 py-6">
        <Wordmark />
      </div>
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 pb-6">
        {mainItems
          .filter((item) => can(item.screen, 'view'))
          .map((item) => (
            <NavItem
              key={item.screen}
              to={SCREEN_PATH[item.screen]}
              end={item.screen === 'overview'}
              icon={item.icon}
              label={t(`nav.${item.screen}` as MessageKey)}
              badge={badges[item.screen] ?? 0}
              onNavigate={onNavigate}
            />
          ))}
        {configItems.length > 0 ? (
          <div className="mt-6">
            <p className="px-3 pb-2 text-xs font-medium tracking-wide text-white/50 uppercase">
              {t('nav.configuration')}
            </p>
            {configItems.map((screen) => (
              <NavItem
                key={screen}
                to={SCREEN_PATH[screen]}
                icon={configIcons[screen] ?? Settings2}
                label={t(`nav.${screen}` as MessageKey)}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ) : null}
        {can('roles', 'view') ? (
          <div className="mt-2">
            <NavItem
              to={SCREEN_PATH.roles}
              icon={Shield}
              label={t('nav.roles')}
              onNavigate={onNavigate}
            />
          </div>
        ) : null}
      </nav>
    </div>
  )
}

function NavItem({
  to,
  icon: Icon,
  label,
  badge = 0,
  end,
  onNavigate,
}: {
  to: string
  icon: typeof Inbox
  label: string
  badge?: number
  end?: boolean
  onNavigate?: () => void
}) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/75 hover:bg-white/10 hover:text-white',
          isActive && 'bg-white/15 text-white',
        )
      }
    >
      <Icon className="size-4 shrink-0" />
      <span className="truncate">{label}</span>
      {badge > 0 ? (
        <span className="ms-auto rounded-full bg-white/15 px-2 py-0.5 text-xs">{badge}</span>
      ) : null}
    </NavLink>
  )
}

export function AppShell() {
  const { t, locale, setLocale, dir } = useI18n()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-canvas text-slate-900">
      <aside className="fixed inset-y-0 start-0 z-30 hidden w-64 bg-ink xl:block">
        <SideNav />
      </aside>
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          side={dir === 'rtl' ? 'right' : 'left'}
          className="w-72 border-0 bg-ink p-0 text-white data-[side=left]:sm:max-w-72 data-[side=right]:sm:max-w-72 [&_button]:text-white"
        >
          <SideNav onNavigate={() => setMenuOpen(false)} />
        </SheetContent>
      </Sheet>
      <div className="relative w-full min-w-0 xl:ps-64">
        <header className="fixed inset-s-0 end-0 top-0 z-20 flex h-16 w-auto items-center justify-end gap-3 border-b bg-white px-4 sm:px-6 xl:inset-s-64">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="me-auto xl:hidden"
            aria-label={t('shell.menu')}
            onClick={() => setMenuOpen(true)}
          >
            <Menu />
          </Button>
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border bg-slate-50 p-0.5" aria-label={t('language.label')}>
              {(['en', 'ar'] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setLocale(item)}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-sm',
                    locale === item ? 'bg-white text-ink shadow-sm' : 'text-slate-500',
                  )}
                >
                  {item === 'en' ? 'EN' : 'ع'}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <Button type="button" variant="outline" size="icon" aria-label={t('shell.notifications')}>
                <Bell />
              </Button>
              <div className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-full bg-brand text-sm font-medium text-white">
                  <User className="size-4" />
                </span>
                <span className="text-sm font-medium text-ink">{t('shell.superAdmin')}</span>
              </div>
            </div>
          </div>
        </header>
        <main className="w-full min-w-0 overflow-x-auto px-4 pt-22 pb-6 sm:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
