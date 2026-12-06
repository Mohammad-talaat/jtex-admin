import { createContext, useContext, useMemo, useReducer, useState, type ReactNode } from 'react'
import {
  byId,
  isCityUsed,
  isDriverUsed,
  isVehicleTypeUsed,
  isVehicleUsed,
  nextCode,
  quotationReady,
} from '../domain/derive.ts'
import { VIEW_ONLY_SCREENS, canAccess } from '../domain/permissions.ts'
import { createSeed } from '../domain/seed.ts'
import type {
  City,
  DemoState,
  Driver,
  Localized,
  PermissionAction,
  QuotationPatch,
  RequestPatch,
  RoleId,
  ScreenId,
  Vehicle,
  VehicleType,
} from '../domain/types.ts'

type DeleteResult = 'ok' | 'in_use'

type DemoAction =
  | { type: 'saveRequest'; id: string; patch: RequestPatch }
  | { type: 'requestChanges'; id: string; reason: Localized }
  | { type: 'approveRequest'; id: string }
  | { type: 'resubmitRequest'; id: string }
  | { type: 'saveQuotation'; id: string; patch: QuotationPatch; send: boolean }
  | { type: 'rejectQuotation'; id: string; reason: Localized }
  | { type: 'approveQuotation'; id: string }
  | { type: 'saveCity'; city: City }
  | { type: 'deleteCity'; id: string }
  | { type: 'saveVehicleType'; vehicleType: VehicleType }
  | { type: 'deleteVehicleType'; id: string }
  | { type: 'saveVehicle'; vehicle: Vehicle }
  | { type: 'deleteVehicle'; id: string }
  | { type: 'saveDriver'; driver: Driver }
  | { type: 'deleteDriver'; id: string }
  | {
      type: 'setPermission'
      role: RoleId
      screen: ScreenId
      action: PermissionAction
      enabled: boolean
      lockedView?: boolean
    }

type DemoContextValue = {
  state: DemoState
  role: RoleId
  setRole: (role: RoleId) => void
  can: (screen: ScreenId, action: PermissionAction) => boolean
  saveRequest: (id: string, patch: RequestPatch) => void
  requestChanges: (id: string, reason: Localized) => void
  approveRequest: (id: string) => string | null
  resubmitRequest: (id: string) => void
  saveQuotation: (id: string, patch: QuotationPatch, send?: boolean) => boolean
  rejectQuotation: (id: string, reason: Localized) => void
  approveQuotation: (id: string) => string | null
  saveCity: (city: City) => void
  deleteCity: (id: string) => DeleteResult
  saveVehicleType: (vehicleType: VehicleType) => void
  deleteVehicleType: (id: string) => DeleteResult
  saveVehicle: (vehicle: Vehicle) => void
  deleteVehicle: (id: string) => DeleteResult
  saveDriver: (driver: Driver) => void
  deleteDriver: (id: string) => DeleteResult
  setPermission: (role: RoleId, screen: ScreenId, action: PermissionAction, enabled: boolean) => void
}

const DemoContext = createContext<DemoContextValue | null>(null)

function withRequestQuotation(state: DemoState, requestId: string, quotationId: string): DemoState {
  return {
    ...state,
    requests: state.requests.map((request) =>
      request.id === requestId ? { ...request, quotationId, status: 'approved' } : request,
    ),
  }
}

function reducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case 'saveRequest':
      return {
        ...state,
        requests: state.requests.map((request) =>
          request.id === action.id && request.status === 'pending'
            ? { ...request, ...action.patch }
            : request,
        ),
      }
    case 'requestChanges':
      return {
        ...state,
        requests: state.requests.map((request) =>
          request.id === action.id && request.status === 'pending'
            ? { ...request, status: 'change_requested', changeReason: action.reason }
            : request,
        ),
      }
    case 'approveRequest': {
      const request = byId(state.requests, action.id)
      if (!request || request.status !== 'pending') return state
      const id = nextCode(
        state.quotations.map((quotation) => quotation.id),
        'QTN-',
      )
      const quotation = {
        id,
        number: id,
        requestId: request.id,
        price: null,
        currency: 'SAR' as const,
        validUntil: null,
        notes: { en: '', ar: '' },
        assignments: [],
        status: 'draft' as const,
        rejectionReason: null,
      }
      return {
        ...withRequestQuotation(state, request.id, id),
        quotations: [...state.quotations, quotation],
      }
    }
    case 'resubmitRequest':
      return {
        ...state,
        requests: state.requests.map((request) =>
          request.id === action.id && request.status === 'change_requested'
            ? { ...request, status: 'pending', changeReason: null }
            : request,
        ),
      }
    case 'saveQuotation': {
      const current = byId(state.quotations, action.id)
      if (!current || (current.status !== 'draft' && current.status !== 'rejected')) return state
      const next = { ...current, ...action.patch }
      const request = byId(state.requests, current.requestId)
      if (action.send) {
        if (!quotationReady(next, request, state.vehicles)) return state
        next.status = 'sent'
        next.rejectionReason = null
      }
      return {
        ...state,
        quotations: state.quotations.map((quotation) => (quotation.id === action.id ? next : quotation)),
      }
    }
    case 'rejectQuotation':
      return {
        ...state,
        quotations: state.quotations.map((quotation) =>
          quotation.id === action.id && quotation.status === 'sent'
            ? { ...quotation, status: 'rejected', rejectionReason: action.reason }
            : quotation,
        ),
      }
    case 'approveQuotation': {
      const quotation = byId(state.quotations, action.id)
      const request = quotation ? byId(state.requests, quotation.requestId) : undefined
      if (!quotation || !request || quotation.status !== 'sent') return state
      const projectId = nextCode(
        state.projects.map((project) => project.id),
        'BKG-',
      )
      const tripIds = quotation.assignments.map((_, index) => `${projectId}-${index + 1}`)
      const newTrips = quotation.assignments.map((assignment, index) => ({
        id: tripIds[index] ?? `${projectId}-${index + 1}`,
        projectId,
        vehicleId: assignment.vehicleId,
        driverId: assignment.driverId,
        events: [],
      }))
      return {
        ...state,
        quotations: state.quotations.map((item) =>
          item.id === quotation.id ? { ...item, status: 'approved' } : item,
        ),
        projects: [
          ...state.projects,
          { id: projectId, requestId: request.id, quotationId: quotation.id, tripIds },
        ],
        trips: [...state.trips, ...newTrips],
      }
    }
    case 'saveCity':
      return upsert(state, 'cities', action.city)
    case 'deleteCity':
      if (isCityUsed(state, action.id)) return state
      return { ...state, cities: state.cities.filter((city) => city.id !== action.id) }
    case 'saveVehicleType':
      return upsert(state, 'vehicleTypes', action.vehicleType)
    case 'deleteVehicleType':
      if (isVehicleTypeUsed(state, action.id)) return state
      return {
        ...state,
        vehicleTypes: state.vehicleTypes.filter((item) => item.id !== action.id),
      }
    case 'saveVehicle':
      return upsert(state, 'vehicles', action.vehicle)
    case 'deleteVehicle':
      if (isVehicleUsed(state, action.id)) return state
      return { ...state, vehicles: state.vehicles.filter((item) => item.id !== action.id) }
    case 'saveDriver':
      return upsert(state, 'drivers', action.driver)
    case 'deleteDriver':
      if (isDriverUsed(state, action.id)) return state
      return { ...state, drivers: state.drivers.filter((item) => item.id !== action.id) }
    case 'setPermission': {
      if (action.lockedView) return state
      if (VIEW_ONLY_SCREENS.has(action.screen) && action.action !== 'view') return state
      const current = new Set(state.permissions[action.role][action.screen])
      if (action.enabled) {
        current.add(action.action)
        if (action.action !== 'view') current.add('view')
      } else if (action.action === 'view') {
        current.clear()
      } else {
        current.delete(action.action)
      }
      return {
        ...state,
        permissions: {
          ...state.permissions,
          [action.role]: {
            ...state.permissions[action.role],
            [action.screen]: [...current],
          },
        },
      }
    }
    default:
      return state
  }
}

function upsert<K extends 'cities' | 'vehicleTypes' | 'vehicles' | 'drivers'>(
  state: DemoState,
  key: K,
  record: DemoState[K][number],
): DemoState {
  const list = state[key] as Array<{ id: string }>
  const exists = list.some((item) => item.id === record.id)
  const next = exists
    ? list.map((item) => (item.id === record.id ? record : item))
    : [...list, record]
  return { ...state, [key]: next }
}

function freshId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, createSeed)
  const [role, setRole] = useState<RoleId>('admin')

  const api = useMemo<DemoContextValue>(() => {
    return {
      state,
      role,
      setRole,
      can: (screen, action) => canAccess(state.permissions, role, screen, action),
      saveRequest: (id, patch) => dispatch({ type: 'saveRequest', id, patch }),
      requestChanges: (id, reason) => dispatch({ type: 'requestChanges', id, reason }),
      approveRequest: (id) => {
        const before = state.quotations.map((quotation) => quotation.id)
        dispatch({ type: 'approveRequest', id })
        const created = nextCode(before, 'QTN-')
        const request = byId(state.requests, id)
        if (!request || request.status !== 'pending') return null
        return created
      },
      resubmitRequest: (id) => dispatch({ type: 'resubmitRequest', id }),
      saveQuotation: (id, patch, send = false) => {
        const current = byId(state.quotations, id)
        const request = current ? byId(state.requests, current.requestId) : undefined
        const next = current ? { ...current, ...patch } : undefined
        if (send && (!next || !quotationReady(next, request, state.vehicles))) return false
        dispatch({ type: 'saveQuotation', id, patch, send })
        return true
      },
      rejectQuotation: (id, reason) => dispatch({ type: 'rejectQuotation', id, reason }),
      approveQuotation: (id) => {
        const quotation = byId(state.quotations, id)
        if (!quotation || quotation.status !== 'sent') return null
        const projectId = nextCode(
          state.projects.map((project) => project.id),
          'BKG-',
        )
        dispatch({ type: 'approveQuotation', id })
        return projectId
      },
      saveCity: (city) =>
        dispatch({
          type: 'saveCity',
          city: city.id ? city : { ...city, id: freshId('city') },
        }),
      deleteCity: (id) => {
        if (isCityUsed(state, id)) return 'in_use'
        dispatch({ type: 'deleteCity', id })
        return 'ok'
      },
      saveVehicleType: (vehicleType) =>
        dispatch({
          type: 'saveVehicleType',
          vehicleType: vehicleType.id ? vehicleType : { ...vehicleType, id: freshId('type') },
        }),
      deleteVehicleType: (id) => {
        if (isVehicleTypeUsed(state, id)) return 'in_use'
        dispatch({ type: 'deleteVehicleType', id })
        return 'ok'
      },
      saveVehicle: (vehicle) =>
        dispatch({
          type: 'saveVehicle',
          vehicle: vehicle.id ? vehicle : { ...vehicle, id: freshId('veh') },
        }),
      deleteVehicle: (id) => {
        if (isVehicleUsed(state, id)) return 'in_use'
        dispatch({ type: 'deleteVehicle', id })
        return 'ok'
      },
      saveDriver: (driver) =>
        dispatch({
          type: 'saveDriver',
          driver: driver.id ? driver : { ...driver, id: freshId('drv') },
        }),
      deleteDriver: (id) => {
        if (isDriverUsed(state, id)) return 'in_use'
        dispatch({ type: 'deleteDriver', id })
        return 'ok'
      },
      setPermission: (targetRole, screen, action, enabled) => {
        const lockedView = targetRole === role && screen === 'roles' && action === 'view' && !enabled
        dispatch({ type: 'setPermission', role: targetRole, screen, action, enabled, lockedView })
      },
    }
  }, [role, state])

  return <DemoContext.Provider value={api}>{children}</DemoContext.Provider>
}

export function useDemo() {
  const value = useContext(DemoContext)
  if (!value) throw new Error('useDemo must be used within DemoProvider')
  return value
}
