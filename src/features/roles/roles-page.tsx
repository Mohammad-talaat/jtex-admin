import { useState } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { PageHeader } from '../../components/blocks.tsx'
import { ACTIONS, ROLES, SCREENS, VIEW_ONLY_SCREENS } from '../../domain/permissions.ts'
import type { RoleId } from '../../domain/types.ts'
import type { MessageKey } from '../../i18n/catalog.ts'
import { useI18n } from '../../i18n/language.tsx'
import { useDemo } from '../../store/demo-store.tsx'

export function RolesPage() {
  const { t } = useI18n()
  const { state, setPermission } = useDemo()
  const [role, setRole] = useState<RoleId>('operations')

  return (
    <div>
      <PageHeader title={t('roles.title')} subtitle={t('roles.subtitle')}>
        <Select value={role} onValueChange={(value) => setRole(value as RoleId)}>
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROLES.map((item) => (
              <SelectItem key={item} value={item}>
                {t(`role.${item}` as MessageKey)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </PageHeader>
      <div className="overflow-hidden rounded-xl border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-3 py-2 text-start font-medium">{t('common.name')}</th>
              {ACTIONS.map((action) => (
                <th key={action} className="px-3 py-2 text-start font-medium">
                  {t(`action.${action}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SCREENS.map((screen) => (
              <tr key={screen} className="border-t">
                <td className="px-3 py-3">
                  <div className="font-medium">{t(`nav.${screen}` as MessageKey)}</div>
                  {VIEW_ONLY_SCREENS.has(screen) ? (
                    <div className="text-xs text-slate-500">{t('roles.viewOnly')}</div>
                  ) : null}
                </td>
                {ACTIONS.map((action) => {
                  const locked = VIEW_ONLY_SCREENS.has(screen) && action !== 'view'
                  const checked = state.permissions[role][screen].includes(action)
                  return (
                    <td key={action} className="px-3 py-3">
                      <Checkbox
                        checked={checked}
                        disabled={locked}
                        aria-label={`${screen} ${action}`}
                        onCheckedChange={(value) => setPermission(role, screen, action, value === true)}
                      />
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
