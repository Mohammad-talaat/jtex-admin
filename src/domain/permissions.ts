import type { PermissionAction, Permissions, RoleId, ScreenId } from './types.ts'

export const ROLES: RoleId[] = ['operations', 'commercial', 'admin']

export const SCREENS: ScreenId[] = [
  'overview',
  'requests',
  'quotations',
  'bookings',
  'trips',
  'cities',
  'vehicleTypes',
  'vehicles',
  'drivers',
  'roles',
]

export const CONFIG_SCREENS: ScreenId[] = ['cities', 'vehicleTypes', 'vehicles', 'drivers']

export const VIEW_ONLY_SCREENS = new Set<ScreenId>(['overview', 'bookings', 'trips'])

export const ACTIONS: PermissionAction[] = ['view', 'create', 'update', 'delete']

export const SCREEN_PATH: Record<ScreenId, string> = {
  overview: '/',
  requests: '/requests',
  quotations: '/quotations',
  bookings: '/bookings',
  trips: '/trips',
  cities: '/config/cities',
  vehicleTypes: '/config/vehicle-types',
  vehicles: '/config/vehicles',
  drivers: '/config/drivers',
  roles: '/roles',
}

const view: PermissionAction[] = ['view']
const viewUpdate: PermissionAction[] = ['view', 'update']
const full: PermissionAction[] = ['view', 'create', 'update', 'delete']
const none: PermissionAction[] = []

function row(
  overrides: Partial<Record<ScreenId, PermissionAction[]>>,
): Record<ScreenId, PermissionAction[]> {
  return {
    overview: none,
    requests: none,
    quotations: none,
    bookings: none,
    trips: none,
    cities: none,
    vehicleTypes: none,
    vehicles: none,
    drivers: none,
    roles: none,
    ...overrides,
  }
}

export function seedPermissions(): Permissions {
  return {
    operations: row({
      overview: view,
      requests: viewUpdate,
      bookings: view,
      trips: view,
    }),
    commercial: row({
      overview: view,
      quotations: viewUpdate,
      bookings: view,
      trips: view,
    }),
    admin: row({
      overview: view,
      requests: viewUpdate,
      quotations: viewUpdate,
      bookings: view,
      trips: view,
      cities: full,
      vehicleTypes: full,
      vehicles: full,
      drivers: full,
      roles: full,
    }),
  }
}

export function canAccess(
  permissions: Permissions,
  role: RoleId,
  screen: ScreenId,
  action: PermissionAction,
) {
  return permissions[role][screen].includes(action)
}
