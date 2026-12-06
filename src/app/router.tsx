import type { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { AppShell } from '../components/shell/app-shell.tsx'
import { SCREENS, SCREEN_PATH, canAccess } from '../domain/permissions.ts'
import type { ScreenId } from '../domain/types.ts'
import { BookingDetailPage } from '../features/bookings/booking-detail-page.tsx'
import { BookingsPage } from '../features/bookings/bookings-page.tsx'
import { CitiesPage, DriversPage, VehicleTypesPage, VehiclesPage } from '../features/config/config-pages.tsx'
import { OverviewPage } from '../features/overview/overview-page.tsx'
import { QuotationDetailPage } from '../features/quotations/quotation-detail-page.tsx'
import { QuotationsPage } from '../features/quotations/quotations-page.tsx'
import { RequestsPage } from '../features/requests/requests-page.tsx'
import { RolesPage } from '../features/roles/roles-page.tsx'
import { TripsPage } from '../features/trips/trips-page.tsx'
import { useDemo } from '../store/demo-store.tsx'

function Guard({ screen, children }: { screen: ScreenId; children: ReactNode }) {
  const { can, state, role } = useDemo()
  if (can(screen, 'view')) return children
  const fallback = SCREENS.find((item) => canAccess(state.permissions, role, item, 'view'))
  if (!fallback) return null
  return <Navigate to={SCREEN_PATH[fallback]} replace />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route
          index
          element={
            <Guard screen="overview">
              <OverviewPage />
            </Guard>
          }
        />
        <Route
          path="requests"
          element={
            <Guard screen="requests">
              <RequestsPage />
            </Guard>
          }
        />
        <Route
          path="quotations"
          element={
            <Guard screen="quotations">
              <QuotationsPage />
            </Guard>
          }
        />
        <Route
          path="quotations/:id"
          element={
            <Guard screen="quotations">
              <QuotationDetailPage />
            </Guard>
          }
        />
        <Route
          path="bookings"
          element={
            <Guard screen="bookings">
              <BookingsPage />
            </Guard>
          }
        />
        <Route
          path="bookings/:id"
          element={
            <Guard screen="bookings">
              <BookingDetailPage />
            </Guard>
          }
        />
        <Route
          path="trips"
          element={
            <Guard screen="trips">
              <TripsPage />
            </Guard>
          }
        />
        <Route
          path="config/cities"
          element={
            <Guard screen="cities">
              <CitiesPage />
            </Guard>
          }
        />
        <Route
          path="config/vehicle-types"
          element={
            <Guard screen="vehicleTypes">
              <VehicleTypesPage />
            </Guard>
          }
        />
        <Route
          path="config/vehicles"
          element={
            <Guard screen="vehicles">
              <VehiclesPage />
            </Guard>
          }
        />
        <Route
          path="config/drivers"
          element={
            <Guard screen="drivers">
              <DriversPage />
            </Guard>
          }
        />
        <Route
          path="roles"
          element={
            <Guard screen="roles">
              <RolesPage />
            </Guard>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
