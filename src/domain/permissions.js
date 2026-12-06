export const ROLES = ['operations', 'commercial', 'admin'];
export const SCREENS = [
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
];
export const CONFIG_SCREENS = ['cities', 'vehicleTypes', 'vehicles', 'drivers'];
export const VIEW_ONLY_SCREENS = new Set(['overview', 'bookings', 'trips']);
export const ACTIONS = ['view', 'create', 'update', 'delete'];
export const SCREEN_PATH = {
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
};
const view = ['view'];
const viewUpdate = ['view', 'update'];
const full = ['view', 'create', 'update', 'delete'];
const none = [];
function row(overrides) {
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
    };
}
export function seedPermissions() {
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
    };
}
export function canAccess(permissions, role, screen, action) {
    return permissions[role][screen].includes(action);
}
