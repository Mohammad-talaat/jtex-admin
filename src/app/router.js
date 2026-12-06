import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Navigate, Route, Routes } from 'react-router';
import { AppShell } from '../components/shell/app-shell.tsx';
import { SCREENS, SCREEN_PATH, canAccess } from '../domain/permissions.ts';
import { BookingDetailPage } from '../features/bookings/booking-detail-page.tsx';
import { BookingsPage } from '../features/bookings/bookings-page.tsx';
import { CitiesPage, DriversPage, VehicleTypesPage, VehiclesPage } from '../features/config/config-pages.tsx';
import { OverviewPage } from '../features/overview/overview-page.tsx';
import { QuotationDetailPage } from '../features/quotations/quotation-detail-page.tsx';
import { QuotationsPage } from '../features/quotations/quotations-page.tsx';
import { RequestsPage } from '../features/requests/requests-page.tsx';
import { RolesPage } from '../features/roles/roles-page.tsx';
import { TripsPage } from '../features/trips/trips-page.tsx';
import { useDemo } from '../store/demo-store.tsx';
function Guard({ screen, children }) {
    const { can, state, role } = useDemo();
    if (can(screen, 'view'))
        return children;
    const fallback = SCREENS.find((item) => canAccess(state.permissions, role, item, 'view'));
    if (!fallback)
        return null;
    return _jsx(Navigate, { to: SCREEN_PATH[fallback], replace: true });
}
export function AppRoutes() {
    return (_jsx(Routes, { children: _jsxs(Route, { element: _jsx(AppShell, {}), children: [_jsx(Route, { index: true, element: _jsx(Guard, { screen: "overview", children: _jsx(OverviewPage, {}) }) }), _jsx(Route, { path: "requests", element: _jsx(Guard, { screen: "requests", children: _jsx(RequestsPage, {}) }) }), _jsx(Route, { path: "quotations", element: _jsx(Guard, { screen: "quotations", children: _jsx(QuotationsPage, {}) }) }), _jsx(Route, { path: "quotations/:id", element: _jsx(Guard, { screen: "quotations", children: _jsx(QuotationDetailPage, {}) }) }), _jsx(Route, { path: "bookings", element: _jsx(Guard, { screen: "bookings", children: _jsx(BookingsPage, {}) }) }), _jsx(Route, { path: "bookings/:id", element: _jsx(Guard, { screen: "bookings", children: _jsx(BookingDetailPage, {}) }) }), _jsx(Route, { path: "trips", element: _jsx(Guard, { screen: "trips", children: _jsx(TripsPage, {}) }) }), _jsx(Route, { path: "config/cities", element: _jsx(Guard, { screen: "cities", children: _jsx(CitiesPage, {}) }) }), _jsx(Route, { path: "config/vehicle-types", element: _jsx(Guard, { screen: "vehicleTypes", children: _jsx(VehicleTypesPage, {}) }) }), _jsx(Route, { path: "config/vehicles", element: _jsx(Guard, { screen: "vehicles", children: _jsx(VehiclesPage, {}) }) }), _jsx(Route, { path: "config/drivers", element: _jsx(Guard, { screen: "drivers", children: _jsx(DriversPage, {}) }) }), _jsx(Route, { path: "roles", element: _jsx(Guard, { screen: "roles", children: _jsx(RolesPage, {}) }) }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/", replace: true }) })] }) }));
}
