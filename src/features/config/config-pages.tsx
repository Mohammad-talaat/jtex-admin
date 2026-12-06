import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Field, PageHeader } from '../../components/blocks.tsx'
import { pick } from '../../domain/derive.ts'
import type { City, Driver, Localized, Vehicle, VehicleType } from '../../domain/types.ts'
import { useI18n } from '../../i18n/language.tsx'
import { useDemo } from '../../store/demo-store.tsx'

const blankText = { en: '', ar: '' }

export function CitiesPage() {
  return <CitiesResource />
}

export function VehicleTypesPage() {
  return <TypesResource />
}

export function VehiclesPage() {
  return <VehiclesResource />
}

export function DriversPage() {
  return <DriversResource />
}

function CitiesResource() {
  const { t, locale } = useI18n()
  const { state, can, saveCity, deleteCity } = useDemo()
  const [draft, setDraft] = useState<City | null>(null)
  const [pendingDelete, setPendingDelete] = useState<City | null>(null)

  return (
    <ResourceFrame
      title={t('nav.cities')}
      canCreate={can('cities', 'create')}
      onCreate={() => setDraft({ id: '', name: { ...blankText }, active: true })}
    >
      <SimpleTable
        rows={state.cities.map((city) => ({
          id: city.id,
          cells: [pick(locale, city.name), city.active ? t('common.active') : t('common.inactive')],
          onEdit: can('cities', 'update') ? () => setDraft(city) : undefined,
          onDelete: can('cities', 'delete') ? () => setPendingDelete(city) : undefined,
        }))}
      />
      <NamedDialog
        open={Boolean(draft)}
        title={t('nav.cities')}
        name={draft?.name ?? blankText}
        active={draft?.active ?? true}
        onOpenChange={(open) => !open && setDraft(null)}
        onName={(name) => setDraft((current) => (current ? { ...current, name } : current))}
        onActive={(active) => setDraft((current) => (current ? { ...current, active } : current))}
        onSave={() => {
          if (!draft || !draft.name.en.trim() || !draft.name.ar.trim()) return
          saveCity(draft)
          toast.success(t('config.saved'))
          setDraft(null)
        }}
      />
      <DeleteDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return
          const result = deleteCity(pendingDelete.id)
          toast[result === 'ok' ? 'success' : 'error'](
            result === 'ok' ? t('config.deleted') : t('toast.deleteBlocked'),
          )
          setPendingDelete(null)
        }}
      />
    </ResourceFrame>
  )
}

function TypesResource() {
  const { t, locale } = useI18n()
  const { state, can, saveVehicleType, deleteVehicleType } = useDemo()
  const [draft, setDraft] = useState<VehicleType | null>(null)
  const [pendingDelete, setPendingDelete] = useState<VehicleType | null>(null)

  return (
    <ResourceFrame
      title={t('nav.vehicleTypes')}
      canCreate={can('vehicleTypes', 'create')}
      onCreate={() => setDraft({ id: '', name: { ...blankText }, active: true })}
    >
      <SimpleTable
        rows={state.vehicleTypes.map((item) => ({
          id: item.id,
          cells: [pick(locale, item.name), item.active ? t('common.active') : t('common.inactive')],
          onEdit: can('vehicleTypes', 'update') ? () => setDraft(item) : undefined,
          onDelete: can('vehicleTypes', 'delete') ? () => setPendingDelete(item) : undefined,
        }))}
      />
      <NamedDialog
        open={Boolean(draft)}
        title={t('nav.vehicleTypes')}
        name={draft?.name ?? blankText}
        active={draft?.active ?? true}
        onOpenChange={(open) => !open && setDraft(null)}
        onName={(name) => setDraft((current) => (current ? { ...current, name } : current))}
        onActive={(active) => setDraft((current) => (current ? { ...current, active } : current))}
        onSave={() => {
          if (!draft || !draft.name.en.trim() || !draft.name.ar.trim()) return
          saveVehicleType(draft)
          toast.success(t('config.saved'))
          setDraft(null)
        }}
      />
      <DeleteDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return
          const result = deleteVehicleType(pendingDelete.id)
          toast[result === 'ok' ? 'success' : 'error'](
            result === 'ok' ? t('config.deleted') : t('toast.deleteBlocked'),
          )
          setPendingDelete(null)
        }}
      />
    </ResourceFrame>
  )
}

function VehiclesResource() {
  const { t, locale } = useI18n()
  const { state, can, saveVehicle, deleteVehicle } = useDemo()
  const [draft, setDraft] = useState<Vehicle | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Vehicle | null>(null)

  return (
    <ResourceFrame
      title={t('nav.vehicles')}
      canCreate={can('vehicles', 'create')}
      onCreate={() =>
        setDraft({
          id: '',
          code: '',
          vehicleTypeId: state.vehicleTypes.find((item) => item.active)?.id ?? '',
          cityId: state.cities.find((item) => item.active)?.id ?? '',
          active: true,
        })
      }
    >
      <SimpleTable
        rows={state.vehicles.map((vehicle) => {
          const type = state.vehicleTypes.find((item) => item.id === vehicle.vehicleTypeId)
          const city = state.cities.find((item) => item.id === vehicle.cityId)
          return {
            id: vehicle.id,
            cells: [
              vehicle.code,
              type ? pick(locale, type.name) : '',
              city ? pick(locale, city.name) : '',
              vehicle.active ? t('common.active') : t('common.inactive'),
            ],
            onEdit: can('vehicles', 'update') ? () => setDraft(vehicle) : undefined,
            onDelete: can('vehicles', 'delete') ? () => setPendingDelete(vehicle) : undefined,
          }
        })}
      />
      <Dialog open={Boolean(draft)} onOpenChange={(open) => !open && setDraft(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('nav.vehicles')}</DialogTitle>
          </DialogHeader>
          {draft ? (
            <div className="grid gap-3">
              <Field label={t('common.code')}>
                <Input
                  value={draft.code}
                  onChange={(event) => setDraft({ ...draft, code: event.target.value })}
                />
              </Field>
              <Field label={t('common.type')}>
                <Select
                  value={draft.vehicleTypeId || undefined}
                  onValueChange={(vehicleTypeId) => setDraft({ ...draft, vehicleTypeId })}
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
              <Field label={t('common.homeCity')}>
                <Select value={draft.cityId || undefined} onValueChange={(cityId) => setDraft({ ...draft, cityId })}>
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
              <ActiveField
                active={draft.active}
                onChange={(active) => setDraft({ ...draft, active })}
              />
            </div>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDraft(null)}>
              {t('common.cancel')}
            </Button>
            <Button
              type="button"
              onClick={() => {
                if (!draft || !draft.code.trim() || !draft.vehicleTypeId || !draft.cityId) return
                saveVehicle(draft)
                toast.success(t('config.saved'))
                setDraft(null)
              }}
            >
              {t('common.save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <DeleteDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return
          const result = deleteVehicle(pendingDelete.id)
          toast[result === 'ok' ? 'success' : 'error'](
            result === 'ok' ? t('config.deleted') : t('toast.deleteBlocked'),
          )
          setPendingDelete(null)
        }}
      />
    </ResourceFrame>
  )
}

function DriversResource() {
  const { t, locale } = useI18n()
  const { state, can, saveDriver, deleteDriver } = useDemo()
  const [draft, setDraft] = useState<Driver | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Driver | null>(null)

  return (
    <ResourceFrame
      title={t('nav.drivers')}
      canCreate={can('drivers', 'create')}
      onCreate={() => setDraft({ id: '', name: { ...blankText }, phone: '', active: true })}
    >
      <SimpleTable
        rows={state.drivers.map((driver) => ({
          id: driver.id,
          cells: [
            pick(locale, driver.name),
            driver.phone,
            driver.active ? t('common.active') : t('common.inactive'),
          ],
          onEdit: can('drivers', 'update') ? () => setDraft(driver) : undefined,
          onDelete: can('drivers', 'delete') ? () => setPendingDelete(driver) : undefined,
        }))}
      />
      <Dialog open={Boolean(draft)} onOpenChange={(open) => !open && setDraft(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('nav.drivers')}</DialogTitle>
          </DialogHeader>
          {draft ? (
            <div className="grid gap-3">
              <Field label={`${t('common.name')} · ${t('common.en')}`}>
                <Input
                  value={draft.name.en}
                  onChange={(event) => setDraft({ ...draft, name: { ...draft.name, en: event.target.value } })}
                />
              </Field>
              <Field label={`${t('common.name')} · ${t('common.ar')}`}>
                <Input
                  dir="rtl"
                  value={draft.name.ar}
                  onChange={(event) => setDraft({ ...draft, name: { ...draft.name, ar: event.target.value } })}
                />
              </Field>
              <Field label={t('common.phone')}>
                <Input value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} />
              </Field>
              <ActiveField active={draft.active} onChange={(active) => setDraft({ ...draft, active })} />
            </div>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDraft(null)}>
              {t('common.cancel')}
            </Button>
            <Button
              type="button"
              onClick={() => {
                if (!draft || !draft.name.en.trim() || !draft.name.ar.trim() || !draft.phone.trim()) return
                saveDriver(draft)
                toast.success(t('config.saved'))
                setDraft(null)
              }}
            >
              {t('common.save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <DeleteDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return
          const result = deleteDriver(pendingDelete.id)
          toast[result === 'ok' ? 'success' : 'error'](
            result === 'ok' ? t('config.deleted') : t('toast.deleteBlocked'),
          )
          setPendingDelete(null)
        }}
      />
    </ResourceFrame>
  )
}

function ResourceFrame({
  title,
  canCreate,
  onCreate,
  children,
}: {
  title: string
  canCreate: boolean
  onCreate: () => void
  children: ReactNode
}) {
  const { t } = useI18n()
  return (
    <div>
      <PageHeader title={title} subtitle={t('config.subtitle')}>
        {canCreate ? (
          <Button type="button" onClick={onCreate}>
            {t('common.create')}
          </Button>
        ) : null}
      </PageHeader>
      {children}
    </div>
  )
}

function SimpleTable({
  rows,
}: {
  rows: Array<{ id: string; cells: string[]; onEdit?: () => void; onDelete?: () => void }>
}) {
  const { t } = useI18n()
  return (
    <div className="overflow-hidden rounded-xl border bg-white">
      <table className="w-full text-sm">
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b last:border-0">
              {row.cells.map((cell, index) => (
                <td key={`${row.id}-${index}`} className="px-3 py-3">
                  {cell === t('common.inactive') ? <Badge variant="outline">{cell}</Badge> : cell}
                </td>
              ))}
              <td className="px-3 py-3 text-end">
                <div className="flex justify-end gap-2">
                  {row.onEdit ? (
                    <Button type="button" variant="outline" size="sm" onClick={row.onEdit}>
                      {t('common.edit')}
                    </Button>
                  ) : null}
                  {row.onDelete ? (
                    <Button type="button" variant="destructive" size="sm" onClick={row.onDelete}>
                      {t('common.delete')}
                    </Button>
                  ) : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function NamedDialog({
  open,
  title,
  name,
  active,
  onOpenChange,
  onName,
  onActive,
  onSave,
}: {
  open: boolean
  title: string
  name: Localized
  active: boolean
  onOpenChange: (open: boolean) => void
  onName: (name: Localized) => void
  onActive: (active: boolean) => void
  onSave: () => void
}) {
  const { t } = useI18n()
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3">
          <Field label={`${t('common.name')} · ${t('common.en')}`}>
            <Input value={name.en} onChange={(event) => onName({ ...name, en: event.target.value })} />
          </Field>
          <Field label={`${t('common.name')} · ${t('common.ar')}`}>
            <Input dir="rtl" value={name.ar} onChange={(event) => onName({ ...name, ar: event.target.value })} />
          </Field>
          <ActiveField active={active} onChange={onActive} />
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button type="button" onClick={onSave}>
            {t('common.save')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function ActiveField({ active, onChange }: { active: boolean; onChange: (active: boolean) => void }) {
  const { t } = useI18n()
  return (
    <label className="flex items-center gap-2 text-sm">
      <Checkbox checked={active} onCheckedChange={(value) => onChange(value === true)} />
      {active ? t('common.active') : t('common.inactive')}
    </label>
  )
}

function DeleteDialog({
  open,
  onOpenChange,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}) {
  const { t } = useI18n()
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('config.deleteTitle')}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-slate-600">{t('config.deleteBody')}</p>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button type="button" variant="destructive" onClick={onConfirm}>
            {t('common.delete')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
