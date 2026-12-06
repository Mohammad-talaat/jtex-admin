export const DEMO_TODAY = '2026-12-07';
export function pick(locale, value) {
    return value[locale];
}
export function latestEvent(trip) {
    if (trip.events.length === 0)
        return null;
    return [...trip.events].sort((a, b) => a.at.localeCompare(b.at)).at(-1) ?? null;
}
export function sortedEvents(trip) {
    return [...trip.events].sort((a, b) => a.at.localeCompare(b.at));
}
export function snapshotTrip(trip, request) {
    const events = sortedEvents(trip);
    const latest = events.at(-1) ?? null;
    if (!latest) {
        return {
            events,
            latest: null,
            current: request.pickup,
            next: request.dropoff,
            enRoute: false,
            finished: false,
        };
    }
    const finished = latest.action === 'arrived' && latest.destination.en === request.dropoff.en;
    if (latest.action === 'arrived') {
        return {
            events,
            latest,
            current: latest.destination,
            next: finished ? null : request.dropoff,
            enRoute: false,
            finished,
        };
    }
    return {
        events,
        latest,
        current: null,
        next: request.dropoff,
        enRoute: true,
        finished: false,
    };
}
export function projectStatus(project, state) {
    const request = state.requests.find((item) => item.id === project.requestId);
    const trips = state.trips.filter((trip) => trip.projectId === project.id);
    if (!request || trips.length === 0)
        return 'scheduled';
    if (trips.every((trip) => snapshotTrip(trip, request).finished))
        return 'completed';
    if (trips.some((trip) => trip.events.some((event) => event.action === 'departed'))) {
        return 'in_progress';
    }
    return 'scheduled';
}
export function quotationReady(quotation, request, vehicles) {
    if (!request)
        return false;
    if (quotation.price == null || quotation.price <= 0)
        return false;
    if (!quotation.validUntil)
        return false;
    if (quotation.assignments.length === 0)
        return false;
    return quotation.assignments.every((assignment) => {
        const vehicle = vehicles.find((item) => item.id === assignment.vehicleId);
        const driverOk = assignment.driverId.length > 0;
        return Boolean(vehicle && vehicle.vehicleTypeId === request.vehicleTypeId && driverOk);
    });
}
export function last14Days() {
    const end = new Date(`${DEMO_TODAY}T12:00:00+03:00`);
    return Array.from({ length: 14 }, (_, index) => {
        const day = new Date(end);
        day.setUTCDate(end.getUTCDate() - (13 - index));
        return day.toISOString().slice(0, 10);
    });
}
export function byId(items, id) {
    if (!id)
        return undefined;
    return items.find((item) => item.id === id);
}
export function nextCode(ids, prefix) {
    const max = ids.reduce((highest, id) => {
        const value = Number(id.slice(prefix.length));
        return Number.isFinite(value) ? Math.max(highest, value) : highest;
    }, 2400);
    return `${prefix}${max + 1}`;
}
export function isCityUsed(state, id) {
    return (state.requests.some((request) => request.cityId === id) ||
        state.vehicles.some((vehicle) => vehicle.cityId === id));
}
export function isVehicleTypeUsed(state, id) {
    return (state.requests.some((request) => request.vehicleTypeId === id) ||
        state.vehicles.some((vehicle) => vehicle.vehicleTypeId === id));
}
export function isVehicleUsed(state, id) {
    return (state.quotations.some((quotation) => quotation.assignments.some((assignment) => assignment.vehicleId === id)) || state.trips.some((trip) => trip.vehicleId === id));
}
export function isDriverUsed(state, id) {
    return (state.quotations.some((quotation) => quotation.assignments.some((assignment) => assignment.driverId === id)) || state.trips.some((trip) => trip.driverId === id));
}
