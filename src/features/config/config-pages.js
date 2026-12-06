import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Field, PageHeader } from '../../components/blocks.tsx';
import { pick } from '../../domain/derive.ts';
import { useI18n } from '../../i18n/language.tsx';
import { useDemo } from '../../store/demo-store.tsx';
const blankText = { en: '', ar: '' };
export function CitiesPage() {
    return _jsx(CitiesResource, {});
}
export function VehicleTypesPage() {
    return _jsx(TypesResource, {});
}
export function VehiclesPage() {
    return _jsx(VehiclesResource, {});
}
export function DriversPage() {
    return _jsx(DriversResource, {});
}
function CitiesResource() {
    const { t, locale } = useI18n();
    const { state, can, saveCity, deleteCity } = useDemo();
    const [draft, setDraft] = useState(null);
    const [pendingDelete, setPendingDelete] = useState(null);
    return (_jsxs(ResourceFrame, { title: t('nav.cities'), canCreate: can('cities', 'create'), onCreate: () => setDraft({ id: '', name: { ...blankText }, active: true }), children: [_jsx(SimpleTable, { rows: state.cities.map((city) => ({
                    id: city.id,
                    cells: [pick(locale, city.name), city.active ? t('common.active') : t('common.inactive')],
                    onEdit: can('cities', 'update') ? () => setDraft(city) : undefined,
                    onDelete: can('cities', 'delete') ? () => setPendingDelete(city) : undefined,
                })) }), _jsx(NamedDialog, { open: Boolean(draft), title: t('nav.cities'), name: draft?.name ?? blankText, active: draft?.active ?? true, onOpenChange: (open) => !open && setDraft(null), onName: (name) => setDraft((current) => (current ? { ...current, name } : current)), onActive: (active) => setDraft((current) => (current ? { ...current, active } : current)), onSave: () => {
                    if (!draft || !draft.name.en.trim() || !draft.name.ar.trim())
                        return;
                    saveCity(draft);
                    toast.success(t('config.saved'));
                    setDraft(null);
                } }), _jsx(DeleteDialog, { open: Boolean(pendingDelete), onOpenChange: (open) => !open && setPendingDelete(null), onConfirm: () => {
                    if (!pendingDelete)
                        return;
                    const result = deleteCity(pendingDelete.id);
                    toast[result === 'ok' ? 'success' : 'error'](result === 'ok' ? t('config.deleted') : t('toast.deleteBlocked'));
                    setPendingDelete(null);
                } })] }));
}
function TypesResource() {
    const { t, locale } = useI18n();
    const { state, can, saveVehicleType, deleteVehicleType } = useDemo();
    const [draft, setDraft] = useState(null);
    const [pendingDelete, setPendingDelete] = useState(null);
    return (_jsxs(ResourceFrame, { title: t('nav.vehicleTypes'), canCreate: can('vehicleTypes', 'create'), onCreate: () => setDraft({ id: '', name: { ...blankText }, active: true }), children: [_jsx(SimpleTable, { rows: state.vehicleTypes.map((item) => ({
                    id: item.id,
                    cells: [pick(locale, item.name), item.active ? t('common.active') : t('common.inactive')],
                    onEdit: can('vehicleTypes', 'update') ? () => setDraft(item) : undefined,
                    onDelete: can('vehicleTypes', 'delete') ? () => setPendingDelete(item) : undefined,
                })) }), _jsx(NamedDialog, { open: Boolean(draft), title: t('nav.vehicleTypes'), name: draft?.name ?? blankText, active: draft?.active ?? true, onOpenChange: (open) => !open && setDraft(null), onName: (name) => setDraft((current) => (current ? { ...current, name } : current)), onActive: (active) => setDraft((current) => (current ? { ...current, active } : current)), onSave: () => {
                    if (!draft || !draft.name.en.trim() || !draft.name.ar.trim())
                        return;
                    saveVehicleType(draft);
                    toast.success(t('config.saved'));
                    setDraft(null);
                } }), _jsx(DeleteDialog, { open: Boolean(pendingDelete), onOpenChange: (open) => !open && setPendingDelete(null), onConfirm: () => {
                    if (!pendingDelete)
                        return;
                    const result = deleteVehicleType(pendingDelete.id);
                    toast[result === 'ok' ? 'success' : 'error'](result === 'ok' ? t('config.deleted') : t('toast.deleteBlocked'));
                    setPendingDelete(null);
                } })] }));
}
function VehiclesResource() {
    const { t, locale } = useI18n();
    const { state, can, saveVehicle, deleteVehicle } = useDemo();
    const [draft, setDraft] = useState(null);
    const [pendingDelete, setPendingDelete] = useState(null);
    return (_jsxs(ResourceFrame, { title: t('nav.vehicles'), canCreate: can('vehicles', 'create'), onCreate: () => setDraft({
            id: '',
            code: '',
            vehicleTypeId: state.vehicleTypes.find((item) => item.active)?.id ?? '',
            cityId: state.cities.find((item) => item.active)?.id ?? '',
            active: true,
        }), children: [_jsx(SimpleTable, { rows: state.vehicles.map((vehicle) => {
                    const type = state.vehicleTypes.find((item) => item.id === vehicle.vehicleTypeId);
                    const city = state.cities.find((item) => item.id === vehicle.cityId);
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
                    };
                }) }), _jsx(Dialog, { open: Boolean(draft), onOpenChange: (open) => !open && setDraft(null), children: _jsxs(DialogContent, { children: [_jsx(DialogHeader, { children: _jsx(DialogTitle, { children: t('nav.vehicles') }) }), draft ? (_jsxs("div", { className: "grid gap-3", children: [_jsx(Field, { label: t('common.code'), children: _jsx(Input, { value: draft.code, onChange: (event) => setDraft({ ...draft, code: event.target.value }) }) }), _jsx(Field, { label: t('common.type'), children: _jsxs(Select, { value: draft.vehicleTypeId || undefined, onValueChange: (vehicleTypeId) => setDraft({ ...draft, vehicleTypeId }), children: [_jsx(SelectTrigger, { children: _jsx(SelectValue, {}) }), _jsx(SelectContent, { children: state.vehicleTypes
                                                    .filter((item) => item.active || item.id === draft.vehicleTypeId)
                                                    .map((item) => (_jsx(SelectItem, { value: item.id, children: pick(locale, item.name) }, item.id))) })] }) }), _jsx(Field, { label: t('common.homeCity'), children: _jsxs(Select, { value: draft.cityId || undefined, onValueChange: (cityId) => setDraft({ ...draft, cityId }), children: [_jsx(SelectTrigger, { children: _jsx(SelectValue, {}) }), _jsx(SelectContent, { children: state.cities
                                                    .filter((item) => item.active || item.id === draft.cityId)
                                                    .map((item) => (_jsx(SelectItem, { value: item.id, children: pick(locale, item.name) }, item.id))) })] }) }), _jsx(ActiveField, { active: draft.active, onChange: (active) => setDraft({ ...draft, active }) })] })) : null, _jsxs(DialogFooter, { children: [_jsx(Button, { type: "button", variant: "outline", onClick: () => setDraft(null), children: t('common.cancel') }), _jsx(Button, { type: "button", onClick: () => {
                                        if (!draft || !draft.code.trim() || !draft.vehicleTypeId || !draft.cityId)
                                            return;
                                        saveVehicle(draft);
                                        toast.success(t('config.saved'));
                                        setDraft(null);
                                    }, children: t('common.save') })] })] }) }), _jsx(DeleteDialog, { open: Boolean(pendingDelete), onOpenChange: (open) => !open && setPendingDelete(null), onConfirm: () => {
                    if (!pendingDelete)
                        return;
                    const result = deleteVehicle(pendingDelete.id);
                    toast[result === 'ok' ? 'success' : 'error'](result === 'ok' ? t('config.deleted') : t('toast.deleteBlocked'));
                    setPendingDelete(null);
                } })] }));
}
function DriversResource() {
    const { t, locale } = useI18n();
    const { state, can, saveDriver, deleteDriver } = useDemo();
    const [draft, setDraft] = useState(null);
    const [pendingDelete, setPendingDelete] = useState(null);
    return (_jsxs(ResourceFrame, { title: t('nav.drivers'), canCreate: can('drivers', 'create'), onCreate: () => setDraft({ id: '', name: { ...blankText }, phone: '', active: true }), children: [_jsx(SimpleTable, { rows: state.drivers.map((driver) => ({
                    id: driver.id,
                    cells: [
                        pick(locale, driver.name),
                        driver.phone,
                        driver.active ? t('common.active') : t('common.inactive'),
                    ],
                    onEdit: can('drivers', 'update') ? () => setDraft(driver) : undefined,
                    onDelete: can('drivers', 'delete') ? () => setPendingDelete(driver) : undefined,
                })) }), _jsx(Dialog, { open: Boolean(draft), onOpenChange: (open) => !open && setDraft(null), children: _jsxs(DialogContent, { children: [_jsx(DialogHeader, { children: _jsx(DialogTitle, { children: t('nav.drivers') }) }), draft ? (_jsxs("div", { className: "grid gap-3", children: [_jsx(Field, { label: `${t('common.name')} · ${t('common.en')}`, children: _jsx(Input, { value: draft.name.en, onChange: (event) => setDraft({ ...draft, name: { ...draft.name, en: event.target.value } }) }) }), _jsx(Field, { label: `${t('common.name')} · ${t('common.ar')}`, children: _jsx(Input, { dir: "rtl", value: draft.name.ar, onChange: (event) => setDraft({ ...draft, name: { ...draft.name, ar: event.target.value } }) }) }), _jsx(Field, { label: t('common.phone'), children: _jsx(Input, { value: draft.phone, onChange: (event) => setDraft({ ...draft, phone: event.target.value }) }) }), _jsx(ActiveField, { active: draft.active, onChange: (active) => setDraft({ ...draft, active }) })] })) : null, _jsxs(DialogFooter, { children: [_jsx(Button, { type: "button", variant: "outline", onClick: () => setDraft(null), children: t('common.cancel') }), _jsx(Button, { type: "button", onClick: () => {
                                        if (!draft || !draft.name.en.trim() || !draft.name.ar.trim() || !draft.phone.trim())
                                            return;
                                        saveDriver(draft);
                                        toast.success(t('config.saved'));
                                        setDraft(null);
                                    }, children: t('common.save') })] })] }) }), _jsx(DeleteDialog, { open: Boolean(pendingDelete), onOpenChange: (open) => !open && setPendingDelete(null), onConfirm: () => {
                    if (!pendingDelete)
                        return;
                    const result = deleteDriver(pendingDelete.id);
                    toast[result === 'ok' ? 'success' : 'error'](result === 'ok' ? t('config.deleted') : t('toast.deleteBlocked'));
                    setPendingDelete(null);
                } })] }));
}
function ResourceFrame({ title, canCreate, onCreate, children, }) {
    const { t } = useI18n();
    return (_jsxs("div", { children: [_jsx(PageHeader, { title: title, subtitle: t('config.subtitle'), children: canCreate ? (_jsx(Button, { type: "button", onClick: onCreate, children: t('common.create') })) : null }), children] }));
}
function SimpleTable({ rows, }) {
    const { t } = useI18n();
    return (_jsx("div", { className: "overflow-hidden rounded-xl border bg-white", children: _jsx("table", { className: "w-full text-sm", children: _jsx("tbody", { children: rows.map((row) => (_jsxs("tr", { className: "border-b last:border-0", children: [row.cells.map((cell, index) => (_jsx("td", { className: "px-3 py-3", children: cell === t('common.inactive') ? _jsx(Badge, { variant: "outline", children: cell }) : cell }, `${row.id}-${index}`))), _jsx("td", { className: "px-3 py-3 text-end", children: _jsxs("div", { className: "flex justify-end gap-2", children: [row.onEdit ? (_jsx(Button, { type: "button", variant: "outline", size: "sm", onClick: row.onEdit, children: t('common.edit') })) : null, row.onDelete ? (_jsx(Button, { type: "button", variant: "destructive", size: "sm", onClick: row.onDelete, children: t('common.delete') })) : null] }) })] }, row.id))) }) }) }));
}
function NamedDialog({ open, title, name, active, onOpenChange, onName, onActive, onSave, }) {
    const { t } = useI18n();
    return (_jsx(Dialog, { open: open, onOpenChange: onOpenChange, children: _jsxs(DialogContent, { children: [_jsx(DialogHeader, { children: _jsx(DialogTitle, { children: title }) }), _jsxs("div", { className: "grid gap-3", children: [_jsx(Field, { label: `${t('common.name')} · ${t('common.en')}`, children: _jsx(Input, { value: name.en, onChange: (event) => onName({ ...name, en: event.target.value }) }) }), _jsx(Field, { label: `${t('common.name')} · ${t('common.ar')}`, children: _jsx(Input, { dir: "rtl", value: name.ar, onChange: (event) => onName({ ...name, ar: event.target.value }) }) }), _jsx(ActiveField, { active: active, onChange: onActive })] }), _jsxs(DialogFooter, { children: [_jsx(Button, { type: "button", variant: "outline", onClick: () => onOpenChange(false), children: t('common.cancel') }), _jsx(Button, { type: "button", onClick: onSave, children: t('common.save') })] })] }) }));
}
function ActiveField({ active, onChange }) {
    const { t } = useI18n();
    return (_jsxs("label", { className: "flex items-center gap-2 text-sm", children: [_jsx(Checkbox, { checked: active, onCheckedChange: (value) => onChange(value === true) }), active ? t('common.active') : t('common.inactive')] }));
}
function DeleteDialog({ open, onOpenChange, onConfirm, }) {
    const { t } = useI18n();
    return (_jsx(Dialog, { open: open, onOpenChange: onOpenChange, children: _jsxs(DialogContent, { children: [_jsx(DialogHeader, { children: _jsx(DialogTitle, { children: t('config.deleteTitle') }) }), _jsx("p", { className: "text-sm text-slate-600", children: t('config.deleteBody') }), _jsxs(DialogFooter, { children: [_jsx(Button, { type: "button", variant: "outline", onClick: () => onOpenChange(false), children: t('common.cancel') }), _jsx(Button, { type: "button", variant: "destructive", onClick: onConfirm, children: t('common.delete') })] })] }) }));
}
