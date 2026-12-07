export type Locale = 'en' | 'ar'

export type Localized = {
  en: string
  ar: string
}

export type RoleId = 'operations' | 'commercial' | 'admin'

export type ScreenId =
  | 'overview'
  | 'requests'
  | 'quotations'
  | 'trips'
  | 'cities'
  | 'vehicleTypes'
  | 'vehicles'
  | 'drivers'
  | 'roles'

export type PermissionAction = 'view' | 'create' | 'update' | 'delete'

export type RequestStatus = 'pending' | 'change_requested' | 'approved'

export type QuotationStatus = 'draft' | 'sent' | 'rejected' | 'approved'

export type ProjectStatus = 'scheduled' | 'in_progress' | 'completed'

export type TripEventAction = 'departed' | 'on_board' | 'arrived'

export type City = {
  id: string
  name: Localized
  active: boolean
}

export type VehicleType = {
  id: string
  name: Localized
  active: boolean
}

export type Vehicle = {
  id: string
  code: string
  plate: string
  vehicleTypeId: string
  cityId: string
  driverId: string
  active: boolean
}

export type Driver = {
  id: string
  name: Localized
  phone: string
  active: boolean
}

export type Client = {
  id: string
  name: Localized
}

export type Guest = {
  id: string
  name: Localized
  phone: string
  category: string
}

export type Ride = {
  id: string
  label: Localized
  date: string
  time: string
  from: Localized
  to: Localized
  guestIds: string[]
  vehiclesNeeded: number
}

export type Escort = {
  id: string
  name: Localized
  phone: string
}

export type RequestRecord = {
  id: string
  clientId: string
  vehicleTypeId: string
  cityId: string
  startDate: string
  pickup: Localized
  dropoff: Localized
  guestName: Localized
  guestPhone: string
  guests: Guest[]
  rides: Ride[]
  quotationId: string | null
  status: RequestStatus
  changeReason: Localized | null
}

export type Assignment = {
  id: string
  vehicleId: string
  driverId: string
  escortId: string
}

export type RideAssignment = {
  id: string
  rideId: string
  vehicleId: string
  driverId: string
  escortId: string
  guestIds: string[]
  bags: boolean
}

export type Quotation = {
  id: string
  number: string
  requestId: string
  price: number | null
  currency: string
  validUntil: string | null
  notes: Localized
  assignments: Assignment[]
  rideAssignments: RideAssignment[]
  status: QuotationStatus
  rejectionReason: Localized | null
}

export type TripEvent = {
  id: string
  at: string
  action: TripEventAction
  destination: Localized
}

export type Trip = {
  id: string
  projectId: string
  rideId: string
  vehicleId: string
  driverId: string
  escortId: string
  guestIds: string[]
  bags: boolean
  events: TripEvent[]
}

export type Project = {
  id: string
  requestId: string
  quotationId: string
  tripIds: string[]
  assignments: RideAssignment[]
}

export type Permissions = Record<RoleId, Record<ScreenId, PermissionAction[]>>

export type DemoState = {
  cities: City[]
  vehicleTypes: VehicleType[]
  vehicles: Vehicle[]
  drivers: Driver[]
  clients: Client[]
  escorts: Escort[]
  requests: RequestRecord[]
  quotations: Quotation[]
  projects: Project[]
  trips: Trip[]
  permissions: Permissions
}

export type RequestPatch = Pick<
  RequestRecord,
  'vehicleTypeId' | 'cityId' | 'startDate' | 'pickup' | 'dropoff' | 'guestName' | 'guestPhone'
>

export type QuotationPatch = Pick<
  Quotation,
  'price' | 'validUntil' | 'currency' | 'notes' | 'assignments' | 'rideAssignments'
>
