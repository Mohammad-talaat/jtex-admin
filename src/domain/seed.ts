import { seedPermissions } from './permissions.ts'
import type {
  Assignment,
  Client,
  DemoState,
  Driver,
  Localized,
  Project,
  Quotation,
  RequestRecord,
  Trip,
  TripEvent,
} from './types.ts'

function L(en: string, ar: string): Localized {
  return { en, ar }
}

const emptyNotes = L('', '')

function assignment(id: string, vehicleId: string, driverId: string): Assignment {
  return { id, vehicleId, driverId }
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
    { id: 'v-ruh-sed-1', code: 'RYD-1042', vehicleTypeId: 'sedan', cityId: 'ruh', active: true },
    { id: 'v-ruh-sed-2', code: 'RYD-1188', vehicleTypeId: 'sedan', cityId: 'ruh', active: true },
    { id: 'v-ruh-suv-1', code: 'RYD-2218', vehicleTypeId: 'suv', cityId: 'ruh', active: true },
    { id: 'v-ruh-van-1', code: 'RYD-3301', vehicleTypeId: 'van', cityId: 'ruh', active: true },
    { id: 'v-ruh-van-2', code: 'RYD-3308', vehicleTypeId: 'van', cityId: 'ruh', active: true },
    { id: 'v-ruh-bus-1', code: 'RYD-4410', vehicleTypeId: 'bus', cityId: 'ruh', active: true },
    { id: 'v-jed-sed-1', code: 'JED-1184', vehicleTypeId: 'sedan', cityId: 'jed', active: true },
    { id: 'v-jed-suv-1', code: 'JED-2290', vehicleTypeId: 'suv', cityId: 'jed', active: true },
    { id: 'v-jed-van-1', code: 'JED-3304', vehicleTypeId: 'van', cityId: 'jed', active: true },
    { id: 'v-dmm-sed-1', code: 'DMM-1410', vehicleTypeId: 'sedan', cityId: 'dmm', active: true },
    { id: 'v-dmm-suv-1', code: 'DMM-2522', vehicleTypeId: 'suv', cityId: 'dmm', active: true },
    { id: 'v-mak-suv-1', code: 'MKH-1099', vehicleTypeId: 'suv', cityId: 'mak', active: true },
    { id: 'v-med-sed-1', code: 'MED-1160', vehicleTypeId: 'sedan', cityId: 'med', active: true },
    { id: 'v-jed-sed-x', code: 'JED-9901', vehicleTypeId: 'sedan', cityId: 'jed', active: false },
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

  const requests: RequestRecord[] = [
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

  const quotations: Quotation[] = []
  const projects: Project[] = []
  const trips: Trip[] = []

  function addRequest(request: RequestRecord) {
    requests.push(request)
  }

  function addQuotation(quotation: Quotation) {
    quotations.push(quotation)
    const request = requests.find((item) => item.id === quotation.requestId)
    if (request) request.quotationId = quotation.id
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

  function addProject(input: {
    request: RequestRecord
    quotation: Quotation
    tripRows: Array<{
      id: string
      vehicleId: string
      driverId: string
      events: TripEvent[]
    }>
  }) {
    addRequest(input.request)
    addQuotation(input.quotation)
    const projectId = input.request.id.replace('REQ', 'BKG')
    const tripIds = input.tripRows.map((row) => row.id)
    projects.push({
      id: projectId,
      requestId: input.request.id,
      quotationId: input.quotation.id,
      tripIds,
    })
    for (const row of input.tripRows) {
      trips.push({
        id: row.id,
        projectId,
        vehicleId: row.vehicleId,
        driverId: row.driverId,
        events: row.events,
      })
    }
  }

  const scheduledPickup = L('Abraj Al Bait', 'أبراج البيت')
  const scheduledDropoff = L('Makkah Hotel', 'فندق مكة')
  addProject({
    request: {
      id: 'REQ-2406',
      clientId: 'c1',
      vehicleTypeId: 'suv',
      cityId: 'mak',
      startDate: '2026-12-22',
      pickup: scheduledPickup,
      dropoff: scheduledDropoff,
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
    tripRows: [{ id: 'TRP-2406', vehicleId: 'v-mak-suv-1', driverId: 'd5', events: [] }],
  })

  const progressPickup = L('KAFD, Riyadh', 'مركز الملك عبدالله المالي، الرياض')
  const progressDropoff = L('Diriyah Gate', 'بوابة الدرعية')
  addProject({
    request: {
      id: 'REQ-2407',
      clientId: 'c2',
      vehicleTypeId: 'van',
      cityId: 'ruh',
      startDate: '2026-12-07',
      pickup: progressPickup,
      dropoff: progressDropoff,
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
    tripRows: [
      {
        id: 'TRP-2407-A',
        vehicleId: 'v-ruh-van-1',
        driverId: 'd2',
        events: [
          event('EVT-2407-A', '2026-12-07T08:10:00+03:00', 'departed', progressPickup),
        ],
      },
      { id: 'TRP-2407-B', vehicleId: 'v-ruh-van-2', driverId: 'd3', events: [] },
    ],
  })

  const openPickup = L('King Fahd Airport', 'مطار الملك فهد')
  const openDropoff = L('Dhahran Mall', 'الظهران مول')
  addProject({
    request: {
      id: 'REQ-2413',
      clientId: 'c5',
      vehicleTypeId: 'sedan',
      cityId: 'dmm',
      startDate: '2026-12-07',
      pickup: openPickup,
      dropoff: openDropoff,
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
    tripRows: [
      {
        id: 'TRP-2413',
        vehicleId: 'v-dmm-sed-1',
        driverId: 'd6',
        events: [event('EVT-2413', '2026-12-07T09:40:00+03:00', 'departed', openPickup)],
      },
    ],
  })

  const completedPickup = L('Prince Mohammed Airport', 'مطار الأمير محمد')
  const completedDropoff = L('Anwar Al Madinah Mövenpick', 'موفنبيك أنوار المدينة')
  addProject({
    request: {
      id: 'REQ-2408',
      clientId: 'c3',
      vehicleTypeId: 'sedan',
      cityId: 'med',
      startDate: '2026-12-05',
      pickup: completedPickup,
      dropoff: completedDropoff,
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
    tripRows: [
      {
        id: 'TRP-2408',
        vehicleId: 'v-med-sed-1',
        driverId: 'd5',
        events: [
          event('EVT-2408-D', '2026-12-05T07:20:00+03:00', 'departed', completedPickup),
          event('EVT-2408-A', '2026-12-05T08:05:00+03:00', 'arrived', completedDropoff),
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
    requests,
    quotations,
    projects,
    trips,
    permissions: seedPermissions(),
  }
}
