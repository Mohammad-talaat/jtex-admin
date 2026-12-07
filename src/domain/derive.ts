import type {
  Assignment,
  DemoState,
  Localized,
  Project,
  ProjectStatus,
  Quotation,
  RequestRecord,
  RideAssignment,
  Trip,
  TripEvent,
} from './types.ts'

export const DEMO_TODAY = '2026-12-07'

export function pick(locale: 'en' | 'ar', value: Localized) {
  return value[locale]
}

export function latestEvent(trip: Trip): TripEvent | null {
  if (trip.events.length === 0) return null
  return [...trip.events].sort((a, b) => a.at.localeCompare(b.at)).at(-1) ?? null
}

export function sortedEvents(trip: Trip) {
  return [...trip.events].sort((a, b) => a.at.localeCompare(b.at))
}

export type TripSnapshot = {
  events: TripEvent[]
  latest: TripEvent | null
  current: Localized | null
  next: Localized | null
  enRoute: boolean
  finished: boolean
}

export function rideEnds(trip: Trip, request: RequestRecord) {
  const ride = request.rides.find((item) => item.id === trip.rideId)
  return {
    from: ride?.from ?? request.pickup,
    to: ride?.to ?? request.dropoff,
  }
}

export function snapshotTrip(trip: Trip, request: RequestRecord): TripSnapshot {
  const ends = rideEnds(trip, request)
  const events = sortedEvents(trip)
  const latest = events.at(-1) ?? null
  if (!latest) {
    return {
      events,
      latest: null,
      current: ends.from,
      next: ends.to,
      enRoute: false,
      finished: false,
    }
  }
  const finished = latest.action === 'arrived' && latest.destination.en === ends.to.en
  if (latest.action === 'arrived') {
    return {
      events,
      latest,
      current: latest.destination,
      next: finished ? null : ends.to,
      enRoute: false,
      finished,
    }
  }
  return {
    events,
    latest,
    current: null,
    next: ends.to,
    enRoute: true,
    finished: false,
  }
}

export function projectStatus(project: Project, state: DemoState): ProjectStatus {
  const request = state.requests.find((item) => item.id === project.requestId)
  const trips = state.trips.filter((trip) => trip.projectId === project.id)
  if (!request || trips.length === 0) return 'scheduled'
  if (trips.every((trip) => snapshotTrip(trip, request).finished)) return 'completed'
  if (trips.some((trip) => trip.events.some((event) => event.action === 'departed'))) {
    return 'in_progress'
  }
  return 'scheduled'
}

export function quotationReady(quotation: Quotation, request: RequestRecord | undefined) {
  if (!request) return false
  if (quotation.price == null || quotation.price <= 0) return false
  if (!quotation.validUntil) return false
  return true
}

export function rideAssignmentRows(request: RequestRecord, saved: RideAssignment[]) {
  return request.rides.flatMap((ride) => {
    const existing = saved.filter((row) => row.rideId === ride.id)
    const missing = Math.max(0, Math.max(ride.vehiclesNeeded, 1) - existing.length)
    const blanks: RideAssignment[] = Array.from({ length: missing }, (_, index) => ({
      id: `slot-${ride.id}-${existing.length + index}`,
      rideId: ride.id,
      vehicleId: '',
      driverId: '',
      escortId: '',
      guestIds: [],
      bags: false,
    }))
    return [...existing, ...blanks]
  })
}

export function carsFromRides(rows: RideAssignment[]): Assignment[] {
  return rows
    .filter((row) => row.vehicleId && row.driverId)
    .map((row) => ({
      id: row.id,
      vehicleId: row.vehicleId,
      driverId: row.driverId,
      escortId: row.escortId,
    }))
}

export function guestSummary(locale: 'en' | 'ar', request: RequestRecord) {
  const names = request.guests.map((guest) => pick(locale, guest.name))
  if (names.length === 0) return pick(locale, request.guestName)
  if (names.length === 1) return names[0] ?? ''
  return `${names[0]} + ${names.length - 1}`
}

export function last14Days() {
  const end = new Date(`${DEMO_TODAY}T12:00:00+03:00`)
  return Array.from({ length: 14 }, (_, index) => {
    const day = new Date(end)
    day.setUTCDate(end.getUTCDate() - (13 - index))
    return day.toISOString().slice(0, 10)
  })
}

export function byId<T extends { id: string }>(items: T[], id: string | null | undefined) {
  if (!id) return undefined
  return items.find((item) => item.id === id)
}

export function nextCode(ids: string[], prefix: string) {
  const max = ids.reduce((highest, id) => {
    const value = Number(id.slice(prefix.length))
    return Number.isFinite(value) ? Math.max(highest, value) : highest
  }, 2400)
  return `${prefix}${max + 1}`
}

export function isCityUsed(state: DemoState, id: string) {
  return (
    state.requests.some((request) => request.cityId === id) ||
    state.vehicles.some((vehicle) => vehicle.cityId === id)
  )
}

export function isVehicleTypeUsed(state: DemoState, id: string) {
  return (
    state.requests.some((request) => request.vehicleTypeId === id) ||
    state.vehicles.some((vehicle) => vehicle.vehicleTypeId === id)
  )
}

export function isVehicleUsed(state: DemoState, id: string) {
  return (
    state.quotations.some((quotation) =>
      quotation.assignments.some((assignment) => assignment.vehicleId === id) ||
      quotation.rideAssignments.some((assignment) => assignment.vehicleId === id),
    ) ||
    state.projects.some((project) =>
      project.assignments.some((assignment) => assignment.vehicleId === id),
    ) ||
    state.trips.some((trip) => trip.vehicleId === id)
  )
}

export function isDriverUsed(state: DemoState, id: string) {
  return (
    state.quotations.some((quotation) =>
      quotation.assignments.some((assignment) => assignment.driverId === id) ||
      quotation.rideAssignments.some((assignment) => assignment.driverId === id),
    ) ||
    state.projects.some((project) =>
      project.assignments.some((assignment) => assignment.driverId === id),
    ) ||
    state.trips.some((trip) => trip.driverId === id) ||
    state.vehicles.some((vehicle) => vehicle.driverId === id)
  )
}
