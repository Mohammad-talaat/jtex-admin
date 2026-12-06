import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router';
import { Briefcase, FileText, Inbox, LayoutDashboard, Menu, Route, Settings2, Shield, } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from '@/components/ui/select';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { CONFIG_SCREENS, ROLES, SCREEN_PATH } from '../../domain/permissions.ts';
import { useI18n } from '../../i18n/language.tsx';
import { useDemo } from '../../store/demo-store.tsx';
import { cn } from 'cn';
const mainItems = [
    { screen: 'overview', icon: LayoutDashboard },
    { screen: 'requests', icon: Inbox },
    { screen: 'quotations', icon: FileText },
    { screen: 'bookings', icon: Briefcase },
    { screen: 'trips', icon: Route },
];
const configIcons = {
    cities: Settings2,
    vehicleTypes: Settings2,
    vehicles: Settings2,
    drivers: Settings2,
};
function Wordmark() {
    const { locale } = useI18n();
    return (_jsx("p", { className: cn('text-2xl font-semibold text-white', locale === 'en' && 'tracking-[0.22em]'), children: locale === 'ar' ? 'جتكس' : 'JTEX' }));
}
function SideNav({ onNavigate }) {
    const { t } = useI18n();
    const { can, state } = useDemo();
    const pending = state.requests.filter((request) => request.status === 'pending').length;
    const sent = state.quotations.filter((quotation) => quotation.status === 'sent').length;
    const badges = {
        requests: pending,
        quotations: sent,
    };
    const configItems = CONFIG_SCREENS.filter((screen) => can(screen, 'view'));
    return (_jsxs("div", { className: "flex h-full flex-col", children: [_jsx("div", { className: "px-5 py-6", children: _jsx(Wordmark, {}) }), _jsxs("nav", { className: "flex flex-1 flex-col gap-1 overflow-y-auto px-3 pb-6", children: [mainItems
                        .filter((item) => can(item.screen, 'view'))
                        .map((item) => (_jsx(NavItem, { to: SCREEN_PATH[item.screen], end: item.screen === 'overview', icon: item.icon, label: t(`nav.${item.screen}`), badge: badges[item.screen] ?? 0, onNavigate: onNavigate }, item.screen))), configItems.length > 0 ? (_jsxs("div", { className: "mt-6", children: [_jsx("p", { className: "px-3 pb-2 text-xs font-medium tracking-wide text-white/50 uppercase", children: t('nav.configuration') }), configItems.map((screen) => (_jsx(NavItem, { to: SCREEN_PATH[screen], icon: configIcons[screen], label: t(`nav.${screen}`), onNavigate: onNavigate }, screen)))] })) : null, can('roles', 'view') ? (_jsx("div", { className: "mt-2", children: _jsx(NavItem, { to: SCREEN_PATH.roles, icon: Shield, label: t('nav.roles'), onNavigate: onNavigate }) })) : null] })] }));
}
function NavItem({ to, icon: Icon, label, badge = 0, end, onNavigate, }) {
    return (_jsxs(NavLink, { to: to, end: end, onClick: onNavigate, className: ({ isActive }) => cn('flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/75 hover:bg-white/10 hover:text-white', isActive && 'bg-white/15 text-white'), children: [_jsx(Icon, { className: "size-4 shrink-0" }), _jsx("span", { className: "truncate", children: label }), badge > 0 ? (_jsx("span", { className: "ms-auto rounded-full bg-white/15 px-2 py-0.5 text-xs", children: badge })) : null] }));
}
export function AppShell() {
    const { t, locale, setLocale, dir } = useI18n();
    const { role, setRole } = useDemo();
    const [menuOpen, setMenuOpen] = useState(false);
    return (_jsxs("div", { className: "min-h-screen bg-canvas text-slate-900", children: [_jsx("aside", { className: "fixed inset-y-0 start-0 z-30 hidden w-64 bg-ink xl:block", children: _jsx(SideNav, {}) }), _jsx(Sheet, { open: menuOpen, onOpenChange: setMenuOpen, children: _jsx(SheetContent, { side: dir === 'rtl' ? 'right' : 'left', className: "w-72 border-0 bg-ink p-0 text-white data-[side=left]:sm:max-w-72 data-[side=right]:sm:max-w-72 [&_button]:text-white", children: _jsx(SideNav, { onNavigate: () => setMenuOpen(false) }) }) }), _jsxs("div", { className: "xl:ps-64", children: [_jsxs("header", { className: "sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-white px-4 sm:px-6", children: [_jsx(Button, { type: "button", variant: "outline", size: "icon", className: "xl:hidden", "aria-label": t('shell.menu'), onClick: () => setMenuOpen(true), children: _jsx(Menu, {}) }), _jsxs("div", { className: "ms-auto flex items-center gap-2", children: [_jsx("div", { className: "flex rounded-lg border bg-slate-50 p-0.5", "aria-label": t('language.label'), children: ['en', 'ar'].map((item) => (_jsx("button", { type: "button", onClick: () => setLocale(item), className: cn('rounded-md px-2.5 py-1 text-sm', locale === item ? 'bg-white text-ink shadow-sm' : 'text-slate-500'), children: item === 'en' ? 'EN' : 'ع' }, item))) }), _jsxs(Select, { value: role, onValueChange: (value) => setRole(value), children: [_jsx(SelectTrigger, { className: "w-40", "aria-label": t('shell.role'), children: _jsx(SelectValue, {}) }), _jsx(SelectContent, { children: ROLES.map((item) => (_jsx(SelectItem, { value: item, children: t(`role.${item}`) }, item))) })] })] })] }), _jsx("main", { className: "px-4 py-6 sm:px-6", children: _jsx(Outlet, {}) })] })] }));
}
