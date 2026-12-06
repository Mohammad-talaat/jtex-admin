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
  | 'bookings'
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

export type TripEventAction = 'departed' | 'arrived'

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
  vehicleTypeId: string
  cityId: string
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
  quotationId: string | null
  status: RequestStatus
  changeReason: Localized | null
}

export type Assignment = {
  id: string
  vehicleId: string
  driverId: string
}

export type Quotation = {
  id: string
  number: string
  requestId: string
  price: number | null
  currency: 'SAR'
  validUntil: string | null
  notes: Localized
  assignments: Assignment[]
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
  vehicleId: string
  driverId: string
  events: TripEvent[]
}

export type Project = {
  id: string
  requestId: string
  quotationId: string
  tripIds: string[]
}

export type Permissions = Record<RoleId, Record<ScreenId, PermissionAction[]>>

export type DemoState = {
  cities: City[]
  vehicleTypes: VehicleType[]
  vehicles: Vehicle[]
  drivers: Driver[]
  clients: Client[]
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

export type QuotationPatch = Pick<Quotation, 'price' | 'validUntil' | 'notes' | 'assignments'>
