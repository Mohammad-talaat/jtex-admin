import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from '@/components/ui/select';
import { PageHeader } from '../../components/blocks.tsx';
import { ACTIONS, ROLES, SCREENS, VIEW_ONLY_SCREENS } from '../../domain/permissions.ts';
import { useI18n } from '../../i18n/language.tsx';
import { useDemo } from '../../store/demo-store.tsx';
export function RolesPage() {
    const { t } = useI18n();
    const { state, setPermission } = useDemo();
    const [role, setRole] = useState('operations');
    return (_jsxs("div", { children: [_jsx(PageHeader, { title: t('roles.title'), subtitle: t('roles.subtitle'), children: _jsxs(Select, { value: role, onValueChange: (value) => setRole(value), children: [_jsx(SelectTrigger, { className: "w-44", children: _jsx(SelectValue, {}) }), _jsx(SelectContent, { children: ROLES.map((item) => (_jsx(SelectItem, { value: item, children: t(`role.${item}`) }, item))) })] }) }), _jsx("div", { className: "overflow-hidden rounded-xl border bg-white", children: _jsxs("table", { className: "w-full text-sm", children: [_jsx("thead", { className: "bg-slate-50 text-slate-500", children: _jsxs("tr", { children: [_jsx("th", { className: "px-3 py-2 text-start font-medium", children: t('common.name') }), ACTIONS.map((action) => (_jsx("th", { className: "px-3 py-2 text-start font-medium", children: t(`action.${action}`) }, action)))] }) }), _jsx("tbody", { children: SCREENS.map((screen) => (_jsxs("tr", { className: "border-t", children: [_jsxs("td", { className: "px-3 py-3", children: [_jsx("div", { className: "font-medium", children: t(`nav.${screen}`) }), VIEW_ONLY_SCREENS.has(screen) ? (_jsx("div", { className: "text-xs text-slate-500", children: t('roles.viewOnly') })) : null] }), ACTIONS.map((action) => {
                                        const locked = VIEW_ONLY_SCREENS.has(screen) && action !== 'view';
                                        const checked = state.permissions[role][screen].includes(action);
                                        return (_jsx("td", { className: "px-3 py-3", children: _jsx(Checkbox, { checked: checked, disabled: locked, "aria-label": `${screen} ${action}`, onCheckedChange: (value) => setPermission(role, screen, action, value === true) }) }, action));
                                    })] }, screen))) })] }) })] }));
}
