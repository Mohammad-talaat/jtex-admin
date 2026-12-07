import { seedPermissions } from './permissions.ts'
import type {
  Assignment,
  Client,
  DemoState,
  Driver,
  Escort,
  Guest,
  Localized,
  Project,
  Quotation,
  RequestRecord,
  Ride,
  RideAssignment,
  Trip,
  TripEvent,
} from './types.ts'

type RequestInput = Omit<RequestRecord, 'guests' | 'rides'>

function L(en: string, ar: string): Localized {
  return { en, ar }
}

const emptyNotes = L('', '')

function assignment(id: string, vehicleId: string, driverId: string): Assignment {
  return { id, vehicleId, driverId, escortId: '' }
}

function withPlan(request: RequestInput): RequestRecord {
  if (request.id === 'REQ-2401') return laylaPlan(request)
  const guestId = `${request.id}-g1`
  const guest: Guest = {
    id: guestId,
    name: request.guestName,
    phone: request.guestPhone,
    category: '',
  }
  const ride: Ride = {
    id: `${request.id}-r1`,
    label: { en: 'Arrival', ar: 'الوصول' },
    date: request.startDate,
    time: '',
    from: request.pickup,
    to: request.dropoff,
    guestIds: [guestId],
    vehiclesNeeded: 1,
  }
  return { ...request, guests: [guest], rides: [ride] }
}

function laylaPlan(request: RequestInput): RequestRecord {
  const guests: Guest[] = [
    { id: 'g-layla', name: request.guestName, phone: request.guestPhone, category: 'VVIP' },
    { id: 'g-salem', name: L('Salem Al-Dosari', 'سالم الدوسري'), phone: '+966 55 200 1100', category: 'VIP' },
    { id: 'g-nora', name: L('Nora Al-Saud', 'نورة آل سعود'), phone: '+966 50 888 2211', category: 'Guest' },
  ]
  const airport = L('King Khalid Airport, Terminal 1', 'مطار الملك خالد، صالة 1')
  const hotel = L('Four Seasons Riyadh', 'فور سيزونز الرياض')
  const event = L('KAFD', 'مركز الملك عبدالله المالي')
  const rides: Ride[] = [
    {
      id: 'ride-arrival',
      label: L('Arrival', 'الوصول'),
      date: '2026-12-12',
      time: '16:00',
      from: airport,
      to: hotel,
      guestIds: ['g-layla', 'g-salem', 'g-nora'],
      vehiclesNeeded: 2,
    },
    {
      id: 'ride-event',
      label: L('To the event', 'إلى الفعالية'),
      date: '2026-12-13',
      time: '18:00',
      from: hotel,
      to: event,
      guestIds: ['g-layla', 'g-salem'],
      vehiclesNeeded: 1,
    },
    {
      id: 'ride-return',
      label: L('Back to the hotel', 'العودة إلى الفندق'),
      date: '2026-12-13',
      time: '23:00',
      from: event,
      to: hotel,
      guestIds: ['g-layla', 'g-salem'],
      vehiclesNeeded: 1,
    },
    {
      id: 'ride-departure',
      label: L('Departure', 'المغادرة'),
      date: '2026-12-15',
      time: '09:00',
      from: hotel,
      to: airport,
      guestIds: ['g-layla', 'g-salem', 'g-nora'],
      vehiclesNeeded: 2,
    },
  ]
  return { ...request, guests, rides }
}

function event(id: string, at: string, action: TripEvent['action'], destination: Localized): TripEvent {
  return { id, at, action, destination }
}

export function createSeed(): DemoState {
  const cities = [
    { id: 'ruh', name: L('Riyadh', 'الرياض'), active: true },
    { id: 'jed', name: L('Jeddah', 'جدة'), active: true },
    { id: 'dmm', name: L('Dammam', 'الدمام'), active: true },
    { id: 'mak', name: L('Makkah', 'مكة'), active: true },
    { id: 'med', name: L('Madinah', 'المدينة'), active: true },
  ]

  const vehicleTypes = [
    { id: 'sedan', name: L('Sedan', 'سيدان'), active: true },
    { id: 'suv', name: L('SUV', 'دفع رباعي'), active: true },
    { id: 'van', name: L('Van', 'فان'), active: true },
    { id: 'bus', name: L('Bus', 'حافلة'), active: true },
  ]

  const vehicles = [
    { id: 'v-ruh-sed-1', code: 'Leap 1', plate: '5040', vehicleTypeId: 'sedan', cityId: 'ruh', driverId: 'd1', active: true },
    { id: 'v-ruh-sed-2', code: 'Leap 2', plate: '2040', vehicleTypeId: 'sedan', cityId: 'ruh', driverId: 'd2', active: true },
    { id: 'v-ruh-suv-1', code: 'Leap 5', plate: '490', vehicleTypeId: 'suv', cityId: 'ruh', driverId: 'd3', active: true },
    { id: 'v-ruh-van-1', code: 'Leap 6', plate: '2023', vehicleTypeId: 'van', cityId: 'ruh', driverId: 'd1', active: true },
    { id: 'v-ruh-van-2', code: 'Leap 3', plate: '2050', vehicleTypeId: 'van', cityId: 'ruh', driverId: 'd2', active: true },
    { id: 'v-ruh-bus-1', code: 'Leap 4', plate: '6662', vehicleTypeId: 'bus', cityId: 'ruh', driverId: 'd5', active: true },
    { id: 'v-jed-sed-1', code: 'Leap 7', plate: '777', vehicleTypeId: 'sedan', cityId: 'jed', driverId: 'd4', active: true },
    { id: 'v-jed-suv-1', code: 'Leap 8', plate: '3003', vehicleTypeId: 'suv', cityId: 'jed', driverId: 'd4', active: true },
    { id: 'v-jed-van-1', code: 'Leap 9', plate: '5539', vehicleTypeId: 'van', cityId: 'jed', driverId: 'd5', active: true },
    { id: 'v-dmm-sed-1', code: 'Leap 10', plate: '5009', vehicleTypeId: 'sedan', cityId: 'dmm', driverId: 'd6', active: true },
    { id: 'v-dmm-suv-1', code: 'Leap 11', plate: '5813', vehicleTypeId: 'suv', cityId: 'dmm', driverId: 'd6', active: true },
    { id: 'v-mak-suv-1', code: 'Leap 12', plate: '5053', vehicleTypeId: 'suv', cityId: 'mak', driverId: 'd5', active: true },
    { id: 'v-med-sed-1', code: 'Leap 13', plate: '5220', vehicleTypeId: 'sedan', cityId: 'med', driverId: 'd5', active: true },
    { id: 'v-jed-sed-x', code: 'Leap 14', plate: '2264', vehicleTypeId: 'sedan', cityId: 'jed', driverId: 'd4', active: false },
  ]

  const escorts: Escort[] = [
    { id: 'e1', name: L('Nasser Al-Harbi', 'ناصر الحربي'), phone: '+966 55 410 2200' },
    { id: 'e2', name: L('Mona Al-Qahtani', 'منى القحطاني'), phone: '+966 54 300 1188' },
    { id: 'e3', name: L('Ali Al-Shammari', 'علي الشمري'), phone: '+966 56 220 9044' },
  ]

  const drivers: Driver[] = [
    { id: 'd1', name: L('Fahad Al-Otaibi', 'فهد العتيبي'), phone: '+966 55 100 2201', active: true },
    { id: 'd2', name: L('Saud Al-Harbi', 'سعود الحربي'), phone: '+966 55 882 1140', active: true },
    { id: 'd3', name: L('Noura Al-Qahtani', 'نورة القحطاني'), phone: '+966 54 220 7781', active: true },
    { id: 'd4', name: L('Majed Al-Dosari', 'ماجد الدوسري'), phone: '+966 55 661 0334', active: true },
    { id: 'd5', name: L('Hassan Al-Ghamdi', 'حسن الغامدي'), phone: '+966 55 333 4890', active: true },
    { id: 'd6', name: L('Khalid Al-Shehri', 'خالد الشهري'), phone: '+966 55 777 8120', active: true },
    { id: 'd7', name: L('Yousef Al-Mutairi', 'يوسف المطيري'), phone: '+966 50 441 2290', active: false },
  ]

  const clients: Client[] = [
    { id: 'c1', name: L('Neom Hospitality', 'ضيافة نيوم') },
    { id: 'c2', name: L('Aramco Events', 'فعاليات أرامكو') },
    { id: 'c3', name: L('Al Rajhi Capital', 'الراجحي المالية') },
    { id: 'c4', name: L('Red Sea Global', 'البحر الأحمر الدولية') },
    { id: 'c5', name: L('SABB', 'ساب') },
  ]

  const requests: RequestRecord[] = []
  const requestInputs: RequestInput[] = [
    {
      id: 'REQ-2401',
      clientId: 'c1',
      vehicleTypeId: 'sedan',
      cityId: 'ruh',
      startDate: '2026-12-12',
      pickup: L('King Khalid Airport, Terminal 1', 'مطار الملك خالد، صالة 1'),
      dropoff: L('Kingdom Centre, Olaya', 'مركز المملكة، العليا'),
      guestName: L('Layla Al-Nasser', 'ليلى الناصر'),
      guestPhone: '+966 50 123 4400',
      quotationId: null,
      status: 'pending',
      changeReason: null,
    },
    {
      id: 'REQ-2402',
      clientId: 'c2',
      vehicleTypeId: 'suv',
      cityId: 'dmm',
      startDate: '2026-12-15',
      pickup: L('King Fahd Airport', 'مطار الملك فهد'),
      dropoff: L('Dammam Corniche', 'كورنيش الدمام'),
      guestName: L('Omar Al-Subaie', 'عمر السبيعي'),
      guestPhone: '+966 55 220 1188',
      quotationId: null,
      status: 'change_requested',
      changeReason: L('Please confirm the terminal number.', 'يرجى تأكيد رقم الصالة.'),
    },
    {
      id: 'REQ-2409',
      clientId: 'c4',
      vehicleTypeId: 'van',
      cityId: 'jed',
      startDate: '2026-12-19',
      pickup: L('Jeddah Yacht Club', 'نادي جدة لليخوت'),
      dropoff: L('Al-Balad, Jeddah', 'البلد، جدة'),
      guestName: L('Huda Al-Zahrani', 'هدى الزهراني'),
      guestPhone: '+966 56 410 7720',
      quotationId: null,
      status: 'pending',
      changeReason: null,
    },
    {
      id: 'REQ-2410',
      clientId: 'c5',
      vehicleTypeId: 'suv',
      cityId: 'ruh',
      startDate: '2026-12-21',
      pickup: L('KAFD, Riyadh', 'مركز الملك عبدالله المالي، الرياض'),
      dropoff: L('Diriyah Gate', 'بوابة الدرعية'),
      guestName: L('Salem Al-Dosari', 'سالم الدوسري'),
      guestPhone: '+966 53 900 2211',
      quotationId: null,
      status: 'pending',
      changeReason: null,
    },
    {
      id: 'REQ-2411',
      clientId: 'c1',
      vehicleTypeId: 'sedan',
      cityId: 'mak',
      startDate: '2026-12-17',
      pickup: L('Clock Tower, Makkah', 'برج الساعة، مكة'),
      dropoff: L('Jabal Omar', 'جبل عمر'),
      guestName: L('Maha Al-Harbi', 'مها الحربي'),
      guestPhone: '+966 54 118 6630',
      quotationId: null,
      status: 'change_requested',
      changeReason: L('The guest asked for a later start time.', 'طلب الضيف وقت انطلاق لاحق.'),
    },
  ]
  requests.push(...requestInputs.map(withPlan))

  const quotations: Quotation[] = []
  const projects: Project[] = []
  const trips: Trip[] = []

  function addRequest(request: RequestInput) {
    requests.push(withPlan(request))
  }

  function rideSlots(request: RequestRecord, cars: Assignment[]): RideAssignment[] {
    return request.rides.flatMap((ride) => {
      const needed = Math.max(ride.vehiclesNeeded, 1)
      return Array.from({ length: needed }, (_, index) => {
        const car = cars[Math.min(index, Math.max(cars.length - 1, 0))]
        const named = cars.length > 0
        return {
          id: `slot-${ride.id}-${index}`,
          rideId: ride.id,
          vehicleId: named ? car.vehicleId : '',
          driverId: named ? car.driverId : '',
          escortId: named ? car.escortId : '',
          guestIds: named ? [...ride.guestIds] : [],
          bags: false,
        }
      })
    })
  }

  function addQuotation(quotation: Omit<Quotation, 'rideAssignments'>) {
    const request = requests.find((item) => item.id === quotation.requestId)
    if (request) request.quotationId = quotation.id
    quotations.push({
      ...quotation,
      rideAssignments: request ? rideSlots(request, quotation.assignments) : [],
    })
  }

  addRequest({
    id: 'REQ-2403',
    clientId: 'c3',
    vehicleTypeId: 'van',
    cityId: 'jed',
    startDate: '2026-12-18',
    pickup: L('King Abdulaziz Airport, Jeddah', 'مطار الملك عبدالعزيز، جدة'),
    dropoff: L('Rosewood Jeddah', 'روزوود جدة'),
    guestName: L('Faisal Al-Ghamdi', 'فيصل الغامدي'),
    guestPhone: '+966 50 772 3344',
    quotationId: 'QTN-2403',
    status: 'approved',
    changeReason: null,
  })
  addQuotation({
    id: 'QTN-2403',
    number: 'QTN-2403',
    requestId: 'REQ-2403',
    price: null,
    currency: 'SAR',
    validUntil: null,
    notes: emptyNotes,
    assignments: [],
    status: 'draft',
    rejectionReason: null,
  })

  addRequest({
    id: 'REQ-2404',
    clientId: 'c4',
    vehicleTypeId: 'sedan',
    cityId: 'ruh',
    startDate: '2026-12-20',
    pickup: L('Ritz-Carlton Riyadh', 'الريتز كارلتون الرياض'),
    dropoff: L('King Khalid Airport, Terminal 5', 'مطار الملك خالد، صالة 5'),
    guestName: L('Nora Al-Saud', 'نورة آل سعود'),
    guestPhone: '+966 55 640 2288',
    quotationId: 'QTN-2404',
    status: 'approved',
    changeReason: null,
  })
  addQuotation({
    id: 'QTN-2404',
    number: 'QTN-2404',
    requestId: 'REQ-2404',
    price: 850,
    currency: 'SAR',
    validUntil: '2026-12-14',
    notes: L('Meet the guest at arrivals.', 'استقبال الضيف في صالة الوصول.'),
    assignments: [assignment('ASG-2404', 'v-ruh-sed-1', 'd1')],
    status: 'sent',
    rejectionReason: null,
  })

  addRequest({
    id: 'REQ-2412',
    clientId: 'c2',
    vehicleTypeId: 'suv',
    cityId: 'dmm',
    startDate: '2026-12-16',
    pickup: L('Dhahran Expo', 'معرض الظهران'),
    dropoff: L('Kempinski Al Othman, Khobar', 'كمبينسكي العثمان، الخبر'),
    guestName: L('Tariq Al-Mutairi', 'طارق المطيري'),
    guestPhone: '+966 56 220 4419',
    quotationId: 'QTN-2412',
    status: 'approved',
    changeReason: null,
  })
  addQuotation({
    id: 'QTN-2412',
    number: 'QTN-2412',
    requestId: 'REQ-2412',
    price: 720,
    currency: 'SAR',
    validUntil: '2026-12-13',
    notes: L('Two hours of waiting included.', 'يشمل الانتظار ساعتين.'),
    assignments: [assignment('ASG-2412', 'v-dmm-suv-1', 'd6')],
    status: 'sent',
    rejectionReason: null,
  })

  addRequest({
    id: 'REQ-2405',
    clientId: 'c5',
    vehicleTypeId: 'suv',
    cityId: 'jed',
    startDate: '2026-12-16',
    pickup: L('Jeddah Corniche', 'كورنيش جدة'),
    dropoff: L('King Abdulaziz Airport', 'مطار الملك عبدالعزيز'),
    guestName: L('Reem Al-Qahtani', 'ريم القحطاني'),
    guestPhone: '+966 54 880 1192',
    quotationId: 'QTN-2405',
    status: 'approved',
    changeReason: null,
  })
  addQuotation({
    id: 'QTN-2405',
    number: 'QTN-2405',
    requestId: 'REQ-2405',
    price: 1200,
    currency: 'SAR',
    validUntil: '2026-12-10',
    notes: L('Airport drop-off.', 'توصيل إلى المطار.'),
    assignments: [assignment('ASG-2405', 'v-jed-suv-1', 'd4')],
    status: 'rejected',
    rejectionReason: L('The guest needs a later pickup.', 'الضيف يحتاج إلى وقت استلام لاحق.'),
  })

  const escortIds = escorts.map((escort) => escort.id)
  let escortCursor = 0

  function leg(
    id: string,
    label: Localized,
    date: string,
    time: string,
    from: Localized,
    to: Localized,
    vehiclesNeeded = 1,
  ): Ride {
    return { id, label, date, time, from, to, guestIds: [], vehiclesNeeded }
  }

  function addProject(input: {
    request: RequestInput
    quotation: Omit<Quotation, 'rideAssignments'>
    rides?: Ride[]
    tripRows: Array<{
      id: string
      rideId?: string
      vehicleId: string
      driverId: string
      bags?: boolean
      events: TripEvent[]
    }>
  }) {
    addRequest(input.request)
    addQuotation(input.quotation)
    const projectId = input.request.id.replace('REQ', 'BKG')
    const guestId = `${input.request.id}-g1`
    const saved = requests.find((item) => item.id === input.request.id)
    if (saved && input.rides) {
      saved.rides = input.rides.map((ride) => ({
        ...ride,
        guestIds: ride.guestIds.length > 0 ? ride.guestIds : [guestId],
      }))
    }
    const defaultRideId = saved?.rides[0]?.id ?? `${input.request.id}-r1`
    const tripIds = input.tripRows.map((row) => row.id)
    const rows = input.tripRows.map((row) => {
      const bags = row.bags === true
      const escortId = bags ? '' : (escortIds[escortCursor % escortIds.length] ?? '')
      if (!bags) escortCursor += 1
      return { ...row, bags, escortId, rideId: row.rideId ?? defaultRideId, guestIds: bags ? [] : [guestId] }
    })
    const rideAssignments = rows.map((row) => ({
      id: row.id,
      rideId: row.rideId,
      vehicleId: row.vehicleId,
      driverId: row.driverId,
      escortId: row.escortId,
      guestIds: row.guestIds,
      bags: row.bags,
    }))
    const savedQuotation = quotations.find((item) => item.id === input.quotation.id)
    if (savedQuotation) savedQuotation.rideAssignments = rideAssignments
    projects.push({
      id: projectId,
      requestId: input.request.id,
      quotationId: input.quotation.id,
      tripIds,
      assignments: rideAssignments,
    })
    for (const row of rows) {
      trips.push({
        id: row.id,
        projectId,
        rideId: row.rideId,
        vehicleId: row.vehicleId,
        driverId: row.driverId,
        escortId: row.escortId,
        guestIds: row.guestIds,
        bags: row.bags,
        events: row.events,
      })
    }
    for (const ride of saved?.rides ?? []) {
      if (ride.time) continue
      const firstAt = rows
        .filter((row) => row.rideId === ride.id)
        .flatMap((row) => row.events)
        .map((item) => item.at)
        .sort()[0]
      if (firstAt) ride.time = firstAt.slice(11, 16)
    }
  }

  const scheduledPickup = L('Abraj Al Bait', 'أبراج البيت')
  const scheduledHotel = L('Makkah Hotel', 'فندق مكة')
  const scheduledEvent = L('Masjid al-Haram', 'المسجد الحرام')
  addProject({
    request: {
      id: 'REQ-2406',
      clientId: 'c1',
      vehicleTypeId: 'suv',
      cityId: 'mak',
      startDate: '2026-12-22',
      pickup: scheduledPickup,
      dropoff: scheduledHotel,
      guestName: L('Ahmad Al-Shehri', 'أحمد الشهري'),
      guestPhone: '+966 50 300 1184',
      quotationId: 'QTN-2406',
      status: 'approved',
      changeReason: null,
    },
    quotation: {
      id: 'QTN-2406',
      number: 'QTN-2406',
      requestId: 'REQ-2406',
      price: 640,
      currency: 'SAR',
      validUntil: '2026-12-18',
      notes: L('Hotel to hotel.', 'من فندق إلى فندق.'),
      assignments: [assignment('ASG-2406', 'v-mak-suv-1', 'd5')],
      status: 'approved',
      rejectionReason: null,
    },
    rides: [
      leg('REQ-2406-r1', L('Arrival', 'الوصول'), '2026-12-22', '10:00', scheduledPickup, scheduledHotel),
      leg('REQ-2406-r2', L('To the event', 'إلى الفعالية'), '2026-12-23', '16:30', scheduledHotel, scheduledEvent),
      leg('REQ-2406-r3', L('Back to the hotel', 'العودة إلى الفندق'), '2026-12-23', '21:00', scheduledEvent, scheduledHotel),
      leg('REQ-2406-r4', L('Departure', 'المغادرة'), '2026-12-25', '08:30', scheduledHotel, scheduledPickup),
    ],
    tripRows: [
      {
        id: 'TRP-2406',
        rideId: 'REQ-2406-r1',
        vehicleId: 'v-mak-suv-1',
        driverId: 'd5',
        events: [event('EVT-2406', '2026-12-22T10:00:00+03:00', 'departed', scheduledPickup)],
      },
      {
        id: 'TRP-2406-2',
        rideId: 'REQ-2406-r2',
        vehicleId: 'v-mak-suv-1',
        driverId: 'd5',
        events: [event('EVT-2406-2A', '2026-12-23T17:05:00+03:00', 'arrived', scheduledEvent)],
      },
      {
        id: 'TRP-2406-3',
        rideId: 'REQ-2406-r3',
        vehicleId: 'v-mak-suv-1',
        driverId: 'd5',
        events: [event('EVT-2406-3', '2026-12-23T21:00:00+03:00', 'departed', scheduledEvent)],
      },
      {
        id: 'TRP-2406-4',
        rideId: 'REQ-2406-r4',
        vehicleId: 'v-mak-suv-1',
        driverId: 'd5',
        events: [event('EVT-2406-4A', '2026-12-25T09:10:00+03:00', 'arrived', scheduledPickup)],
      },
    ],
  })

  const progressPickup = L('KAFD, Riyadh', 'مركز الملك عبدالله المالي، الرياض')
  const progressHotel = L('Four Seasons Riyadh', 'فور سيزونز الرياض')
  const progressDropoff = L('Diriyah Gate', 'بوابة الدرعية')
  addProject({
    request: {
      id: 'REQ-2407',
      clientId: 'c2',
      vehicleTypeId: 'van',
      cityId: 'ruh',
      startDate: '2026-12-07',
      pickup: progressPickup,
      dropoff: progressHotel,
      guestName: L('Lama Al-Otaibi', 'لمى العتيبي'),
      guestPhone: '+966 55 141 7780',
      quotationId: 'QTN-2407',
      status: 'approved',
      changeReason: null,
    },
    quotation: {
      id: 'QTN-2407',
      number: 'QTN-2407',
      requestId: 'REQ-2407',
      price: 980,
      currency: 'SAR',
      validUntil: '2026-12-06',
      notes: L('Two vans for the delegation.', 'فانيان للوفد.'),
      assignments: [
        assignment('ASG-2407-A', 'v-ruh-van-1', 'd2'),
        assignment('ASG-2407-B', 'v-ruh-van-2', 'd3'),
      ],
      status: 'approved',
      rejectionReason: null,
    },
    rides: [
      leg('REQ-2407-r1', L('Arrival', 'الوصول'), '2026-12-07', '08:10', progressPickup, progressHotel),
      leg('REQ-2407-r1b', L('Arrival, second van', 'الوصول، الفان الثاني'), '2026-12-07', '08:50', progressPickup, progressDropoff),
      leg('REQ-2407-r2', L('To the event', 'إلى الفعالية'), '2026-12-08', '17:00', progressHotel, progressDropoff, 2),
      leg('REQ-2407-r3', L('Back to the hotel', 'العودة إلى الفندق'), '2026-12-08', '22:30', progressDropoff, progressHotel, 2),
      leg('REQ-2407-r4', L('Departure', 'المغادرة'), '2026-12-10', '07:45', progressHotel, progressPickup, 2),
    ],
    tripRows: [
      {
        id: 'TRP-2407-A',
        rideId: 'REQ-2407-r1',
        vehicleId: 'v-ruh-van-1',
        driverId: 'd2',
        events: [
          event('EVT-2407-A', '2026-12-07T08:10:00+03:00', 'departed', progressPickup),
          event('EVT-2407-O', '2026-12-07T08:22:00+03:00', 'on_board', progressPickup),
        ],
      },
      {
        id: 'TRP-2407-B',
        rideId: 'REQ-2407-r1b',
        vehicleId: 'v-ruh-van-2',
        driverId: 'd3',
        events: [
          event('EVT-2407-B', '2026-12-07T08:50:00+03:00', 'departed', progressPickup),
        ],
      },
      { id: 'TRP-2407-2A', rideId: 'REQ-2407-r2', vehicleId: 'v-ruh-van-1', driverId: 'd2', events: [] },
      { id: 'TRP-2407-2B', rideId: 'REQ-2407-r2', vehicleId: 'v-ruh-van-2', driverId: 'd3', events: [] },
      { id: 'TRP-2407-3A', rideId: 'REQ-2407-r3', vehicleId: 'v-ruh-van-1', driverId: 'd2', events: [] },
      { id: 'TRP-2407-3B', rideId: 'REQ-2407-r3', vehicleId: 'v-ruh-van-2', driverId: 'd3', events: [] },
      { id: 'TRP-2407-4A', rideId: 'REQ-2407-r4', vehicleId: 'v-ruh-van-1', driverId: 'd2', events: [] },
      { id: 'TRP-2407-4B', rideId: 'REQ-2407-r4', vehicleId: 'v-ruh-van-2', driverId: 'd3', events: [] },
    ],
  })

  const openPickup = L('King Fahd Airport', 'مطار الملك فهد')
  const openHotel = L('Kempinski Al Othman', 'كمبينسكي العثمان')
  const openEvent = L('Dhahran Expo', 'معرض الظهران')
  addProject({
    request: {
      id: 'REQ-2413',
      clientId: 'c5',
      vehicleTypeId: 'sedan',
      cityId: 'dmm',
      startDate: '2026-12-07',
      pickup: openPickup,
      dropoff: openHotel,
      guestName: L('Badr Al-Harbi', 'بدر الحربي'),
      guestPhone: '+966 56 909 4412',
      quotationId: 'QTN-2413',
      status: 'approved',
      changeReason: null,
    },
    quotation: {
      id: 'QTN-2413',
      number: 'QTN-2413',
      requestId: 'REQ-2413',
      price: 540,
      currency: 'SAR',
      validUntil: '2026-12-06',
      notes: emptyNotes,
      assignments: [assignment('ASG-2413', 'v-dmm-sed-1', 'd6')],
      status: 'approved',
      rejectionReason: null,
    },
    rides: [
      leg('REQ-2413-r1', L('Arrival', 'الوصول'), '2026-12-07', '09:40', openPickup, openHotel),
      leg('REQ-2413-r2', L('To the event', 'إلى الفعالية'), '2026-12-08', '15:00', openHotel, openEvent),
      leg('REQ-2413-r3', L('Back to the hotel', 'العودة إلى الفندق'), '2026-12-08', '21:30', openEvent, openHotel),
      leg('REQ-2413-r4', L('Departure', 'المغادرة'), '2026-12-10', '08:00', openHotel, openPickup),
    ],
    tripRows: [
      {
        id: 'TRP-2413',
        rideId: 'REQ-2413-r1',
        vehicleId: 'v-dmm-sed-1',
        driverId: 'd6',
        events: [
          event('EVT-2413', '2026-12-07T09:40:00+03:00', 'departed', openPickup),
          event('EVT-2413-O', '2026-12-07T09:52:00+03:00', 'on_board', openPickup),
          event('EVT-2413-A', '2026-12-07T10:15:00+03:00', 'arrived', openHotel),
        ],
      },
      { id: 'TRP-2413-2', rideId: 'REQ-2413-r2', vehicleId: 'v-dmm-sed-1', driverId: 'd6', events: [] },
      { id: 'TRP-2413-3', rideId: 'REQ-2413-r3', vehicleId: 'v-dmm-sed-1', driverId: 'd6', events: [] },
      { id: 'TRP-2413-4', rideId: 'REQ-2413-r4', vehicleId: 'v-dmm-sed-1', driverId: 'd6', events: [] },
    ],
  })

  const completedPickup = L('Prince Mohammed Airport', 'مطار الأمير محمد')
  const completedHotel = L('Anwar Al Madinah Mövenpick', 'موفنبيك أنوار المدينة')
  const completedEvent = L("Prophet's Mosque", 'المسجد النبوي')
  addProject({
    request: {
      id: 'REQ-2408',
      clientId: 'c3',
      vehicleTypeId: 'sedan',
      cityId: 'med',
      startDate: '2026-12-05',
      pickup: completedPickup,
      dropoff: completedHotel,
      guestName: L('Sara Al-Zahrani', 'سارة الزهراني'),
      guestPhone: '+966 50 616 2204',
      quotationId: 'QTN-2408',
      status: 'approved',
      changeReason: null,
    },
    quotation: {
      id: 'QTN-2408',
      number: 'QTN-2408',
      requestId: 'REQ-2408',
      price: 610,
      currency: 'SAR',
      validUntil: '2026-12-04',
      notes: L('Completed airport transfer.', 'نقل من المطار مكتمل.'),
      assignments: [assignment('ASG-2408', 'v-med-sed-1', 'd5')],
      status: 'approved',
      rejectionReason: null,
    },
    rides: [
      leg('REQ-2408-r1', L('Arrival', 'الوصول'), '2026-12-05', '07:20', completedPickup, completedHotel),
      leg('REQ-2408-r2', L('To the event', 'إلى الفعالية'), '2026-12-05', '16:00', completedHotel, completedEvent),
      leg('REQ-2408-r3', L('Back to the hotel', 'العودة إلى الفندق'), '2026-12-05', '20:30', completedEvent, completedHotel),
      leg('REQ-2408-r4', L('Departure', 'المغادرة'), '2026-12-07', '09:00', completedHotel, completedPickup),
    ],
    tripRows: [
      {
        id: 'TRP-2408',
        rideId: 'REQ-2408-r1',
        vehicleId: 'v-med-sed-1',
        driverId: 'd5',
        bags: true,
        events: [
          event('EVT-2408-D', '2026-12-05T07:20:00+03:00', 'departed', completedPickup),
          event('EVT-2408-A', '2026-12-05T08:05:00+03:00', 'arrived', completedHotel),
        ],
      },
      {
        id: 'TRP-2408-2',
        rideId: 'REQ-2408-r2',
        vehicleId: 'v-med-sed-1',
        driverId: 'd5',
        events: [
          event('EVT-2408-2D', '2026-12-05T16:00:00+03:00', 'departed', completedHotel),
          event('EVT-2408-2A', '2026-12-05T16:25:00+03:00', 'arrived', completedEvent),
        ],
      },
      {
        id: 'TRP-2408-3',
        rideId: 'REQ-2408-r3',
        vehicleId: 'v-med-sed-1',
        driverId: 'd5',
        events: [
          event('EVT-2408-3D', '2026-12-05T20:30:00+03:00', 'departed', completedEvent),
          event('EVT-2408-3A', '2026-12-05T20:55:00+03:00', 'arrived', completedHotel),
        ],
      },
      {
        id: 'TRP-2408-4',
        rideId: 'REQ-2408-r4',
        vehicleId: 'v-med-sed-1',
        driverId: 'd5',
        events: [
          event('EVT-2408-4D', '2026-12-07T09:00:00+03:00', 'departed', completedHotel),
          event('EVT-2408-4A', '2026-12-07T09:40:00+03:00', 'arrived', completedPickup),
        ],
      },
    ],
  })

  const archives: Array<{
    n: string
    clientId: string
    vehicleTypeId: string
    cityId: string
    vehicleId: string
    driverId: string
    startDate: string
    guest: Localized
    pickup: Localized
    dropoff: Localized
    phone: string
    price: number
    departedAt: string
    arrivedAt: string
  }> = [
    {
      n: '2301',
      clientId: 'c1',
      vehicleTypeId: 'sedan',
      cityId: 'ruh',
      vehicleId: 'v-ruh-sed-2',
      driverId: 'd1',
      startDate: '2026-12-07',
      guest: L('Hind Al-Saud', 'هند آل سعود'),
      pickup: L('King Khalid Airport', 'مطار الملك خالد'),
      dropoff: L('Four Seasons Riyadh', 'فور سيزونز الرياض'),
      phone: '+966 55 101 0001',
      price: 480,
      departedAt: '2026-12-07T06:30:00+03:00',
      arrivedAt: '2026-12-07T07:15:00+03:00',
    },
    {
      n: '2302',
      clientId: 'c2',
      vehicleTypeId: 'suv',
      cityId: 'ruh',
      vehicleId: 'v-ruh-suv-1',
      driverId: 'd2',
      startDate: '2026-12-06',
      guest: L('Waleed Al-Harbi', 'وليد الحربي'),
      pickup: L('Diplomatic Quarter', 'الحي الدبلوماسي'),
      dropoff: L('King Khalid Airport', 'مطار الملك خالد'),
      phone: '+966 55 101 0002',
      price: 520,
      departedAt: '2026-12-06T16:00:00+03:00',
      arrivedAt: '2026-12-06T16:40:00+03:00',
    },
    {
      n: '2303',
      clientId: 'c4',
      vehicleTypeId: 'sedan',
      cityId: 'jed',
      vehicleId: 'v-jed-sed-1',
      driverId: 'd4',
      startDate: '2026-12-06',
      guest: L('Amal Al-Ghamdi', 'أمل الغامدي'),
      pickup: L('Al-Balad', 'البلد'),
      dropoff: L('Red Sea Mall', 'رد سي مول'),
      phone: '+966 55 101 0003',
      price: 390,
      departedAt: '2026-12-06T11:10:00+03:00',
      arrivedAt: '2026-12-06T11:45:00+03:00',
    },
    {
      n: '2304',
      clientId: 'c3',
      vehicleTypeId: 'van',
      cityId: 'jed',
      vehicleId: 'v-jed-van-1',
      driverId: 'd3',
      startDate: '2026-12-04',
      guest: L('Nawaf Al-Otaibi', 'نواف العتيبي'),
      pickup: L('Jeddah Hilton', 'هيلتون جدة'),
      dropoff: L('King Abdulaziz Airport', 'مطار الملك عبدالعزيز'),
      phone: '+966 55 101 0004',
      price: 760,
      departedAt: '2026-12-04T18:20:00+03:00',
      arrivedAt: '2026-12-05T07:05:00+03:00',
    },
    {
      n: '2305',
      clientId: 'c5',
      vehicleTypeId: 'sedan',
      cityId: 'dmm',
      vehicleId: 'v-dmm-sed-1',
      driverId: 'd6',
      startDate: '2026-12-03',
      guest: L('Dalal Al-Shehri', 'دلال الشهري'),
      pickup: L('Khobar Corniche', 'كورنيش الخبر'),
      dropoff: L('King Fahd Airport', 'مطار الملك فهد'),
      phone: '+966 55 101 0005',
      price: 450,
      departedAt: '2026-12-03T09:00:00+03:00',
      arrivedAt: '2026-12-03T09:35:00+03:00',
    },
    {
      n: '2306',
      clientId: 'c1',
      vehicleTypeId: 'suv',
      cityId: 'mak',
      vehicleId: 'v-mak-suv-1',
      driverId: 'd5',
      startDate: '2026-12-02',
      guest: L('Ibrahim Al-Zahrani', 'إبراهيم الزهراني'),
      pickup: L('Makkah Hotel', 'فندق مكة'),
      dropoff: L('Clock Tower', 'برج الساعة'),
      phone: '+966 55 101 0006',
      price: 300,
      departedAt: '2026-12-02T13:15:00+03:00',
      arrivedAt: '2026-12-02T13:40:00+03:00',
    },
    {
      n: '2307',
      clientId: 'c2',
      vehicleTypeId: 'sedan',
      cityId: 'med',
      vehicleId: 'v-med-sed-1',
      driverId: 'd1',
      startDate: '2026-12-01',
      guest: L('Jawaher Al-Dosari', 'جواهر الدوسري'),
      pickup: L('Quba Mosque', 'مسجد قباء'),
      dropoff: L('Prince Mohammed Airport', 'مطار الأمير محمد'),
      phone: '+966 55 101 0007',
      price: 430,
      departedAt: '2026-12-01T15:00:00+03:00',
      arrivedAt: '2026-12-01T15:30:00+03:00',
    },
    {
      n: '2308',
      clientId: 'c4',
      vehicleTypeId: 'sedan',
      cityId: 'ruh',
      vehicleId: 'v-ruh-sed-1',
      driverId: 'd2',
      startDate: '2026-11-30',
      guest: L('Mansour Al-Mutairi', 'منصور المطيري'),
      pickup: L('Olaya Street', 'شارع العليا'),
      dropoff: L('King Khalid Airport', 'مطار الملك خالد'),
      phone: '+966 55 101 0008',
      price: 500,
      departedAt: '2026-11-30T19:10:00+03:00',
      arrivedAt: '2026-11-30T19:50:00+03:00',
    },
    {
      n: '2309',
      clientId: 'c3',
      vehicleTypeId: 'suv',
      cityId: 'jed',
      vehicleId: 'v-jed-suv-1',
      driverId: 'd4',
      startDate: '2026-11-28',
      guest: L('Abeer Al-Qahtani', 'عبير القحطاني'),
      pickup: L('Tahlia Street', 'شارع التحلية'),
      dropoff: L('Jeddah Yacht Club', 'نادي جدة لليخوت'),
      phone: '+966 55 101 0009',
      price: 410,
      departedAt: '2026-11-28T10:00:00+03:00',
      arrivedAt: '2026-11-28T10:35:00+03:00',
    },
    {
      n: '2310',
      clientId: 'c5',
      vehicleTypeId: 'van',
      cityId: 'ruh',
      vehicleId: 'v-ruh-van-1',
      driverId: 'd3',
      startDate: '2026-11-26',
      guest: L('Sultan Al-Harbi', 'سلطان الحربي'),
      pickup: L('Riyadh Front', 'الرياض فرونت'),
      dropoff: L('KAFD', 'مركز الملك عبدالله المالي'),
      phone: '+966 55 101 0010',
      price: 880,
      departedAt: '2026-11-26T08:40:00+03:00',
      arrivedAt: '2026-11-27T09:10:00+03:00',
    },
    {
      n: '2311',
      clientId: 'c1',
      vehicleTypeId: 'sedan',
      cityId: 'dmm',
      vehicleId: 'v-dmm-sed-1',
      driverId: 'd6',
      startDate: '2026-11-25',
      guest: L('Hanan Al-Otaibi', 'حنان العتيبي'),
      pickup: L('Dammam Corniche', 'كورنيش الدمام'),
      dropoff: L('King Fahd Airport', 'مطار الملك فهد'),
      phone: '+966 55 101 0011',
      price: 360,
      departedAt: '2026-11-25T12:20:00+03:00',
      arrivedAt: '2026-11-25T12:55:00+03:00',
    },
    {
      n: '2312',
      clientId: 'c2',
      vehicleTypeId: 'bus',
      cityId: 'ruh',
      vehicleId: 'v-ruh-bus-1',
      driverId: 'd5',
      startDate: '2026-11-24',
      guest: L('Delegation, Neom', 'وفد نيوم'),
      pickup: L('Riyadh Season Boulevard', 'بوليفارد موسم الرياض'),
      dropoff: L('King Khalid Airport', 'مطار الملك خالد'),
      phone: '+966 55 101 0012',
      price: 1600,
      departedAt: '2026-11-24T17:00:00+03:00',
      arrivedAt: '2026-11-24T17:50:00+03:00',
    },
  ]

  for (const row of archives) {
    const pickup = row.pickup
    const dropoff = row.dropoff
    addProject({
      request: {
        id: `REQ-${row.n}`,
        clientId: row.clientId,
        vehicleTypeId: row.vehicleTypeId,
        cityId: row.cityId,
        startDate: row.startDate,
        pickup,
        dropoff,
        guestName: row.guest,
        guestPhone: row.phone,
        quotationId: `QTN-${row.n}`,
        status: 'approved',
        changeReason: null,
      },
      quotation: {
        id: `QTN-${row.n}`,
        number: `QTN-${row.n}`,
        requestId: `REQ-${row.n}`,
        price: row.price,
        currency: 'SAR',
        validUntil: row.startDate,
        notes: emptyNotes,
        assignments: [assignment(`ASG-${row.n}`, row.vehicleId, row.driverId)],
        status: 'approved',
        rejectionReason: null,
      },
      tripRows: [
        {
          id: `TRP-${row.n}`,
          vehicleId: row.vehicleId,
          driverId: row.driverId,
          events: [
            event(`EVT-${row.n}-D`, row.departedAt, 'departed', pickup),
            event(`EVT-${row.n}-A`, row.arrivedAt, 'arrived', dropoff),
          ],
        },
      ],
    })
  }

  return {
    cities,
    vehicleTypes,
    vehicles,
    drivers,
    clients,
    escorts,
    requests,
    quotations,
    projects,
    trips,
    permissions: seedPermissions(),
  }
}
