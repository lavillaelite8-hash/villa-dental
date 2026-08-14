import {
  User,
  Clinic,
  Patient,
  Appointment,
  Transaction,
  LabOrder,
  InventoryItem,
  Prescription,
  ClinicRoom,
  Partner,
  PriceList,
  InsuranceClaim
} from './types';

export const INITIAL_CLINICS: Clinic[] = [
  {
    id: 'c-october',
    code: 'OCTOBER-101',
    name: 'مركز Dentolize لطب وتجميل الأسنان',
    subtitle: 'استشاري جراحة الفم وزراعة والتركيبات المتقدمة',
    branch: 'فرع أكتوبر - El Villa',
    phone: '01001234567',
    address: 'مجمع العيادات الطبية - السادس من أكتوبر',
    subscriptionPlan: 'yearly',
    subscriptionExpiry: '2027-12-31',
    status: 'active',
    maxDoctors: 5,
    adminUsername: 'admin',
    adminName: 'د. أحمد خليل',
    createdAt: '2025-01-01',
    startHour: '09:00',
    endHour: '22:00',
    slotDuration: 30
  },
  {
    id: 'c-zayed',
    code: 'ZAYED-202',
    name: 'عيادات التاج الذهبي للأسنان',
    subtitle: 'مركز متخصص في التقويم والتجميل وزراعة الأسنان',
    branch: 'فرع الشيخ زايد - الأرجوان',
    phone: '01123456789',
    address: 'شارع البستان - الشيخ زايد',
    subscriptionPlan: 'yearly',
    subscriptionExpiry: '2027-08-30',
    status: 'active',
    maxDoctors: 3,
    adminUsername: 'zayed_admin',
    adminName: 'د. سامح أنور',
    createdAt: '2025-03-15',
    startHour: '09:00',
    endHour: '22:00',
    slotDuration: 30
  }
];

export const INITIAL_USERS: User[] = [
  {
    id: 'u-super',
    username: 'super',
    password: 'super123',
    name: 'مالك النظام الرئيسي (Super Admin)',
    role: 'super_admin',
    roleTitle: 'مدير السحابة والمالك الرئيسي',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    phone: '01000000000'
  },
  {
    id: 'u1',
    username: 'admin',
    password: 'admin123',
    name: 'د. أحمد خليل',
    role: 'admin',
    roleTitle: 'مدير العيادة / طبيب استشاري',
    avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=150&q=80',
    phone: '01001234567',
    clinicId: 'c-october'
  },
  {
    id: 'u2',
    username: 'doctor',
    password: 'doc123',
    name: 'د. إبراهيم عبد السلام',
    role: 'doctor',
    roleTitle: 'طبيب أسنان وجراحة الفم',
    avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=150&q=80',
    phone: '01112223334',
    clinicId: 'c-october'
  },
  {
    id: 'u3',
    username: 'gendy',
    password: 'doc123',
    name: 'د. الجندي',
    role: 'doctor',
    roleTitle: 'أخصائي حشو العصب والتقويم',
    avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=150&q=80',
    phone: '01223334445',
    clinicId: 'c-october'
  },
  {
    id: 'u4',
    username: 'reception',
    password: 'rec123',
    name: 'م. سارة علي',
    role: 'receptionist',
    roleTitle: 'مسؤولة الاستقبال والمواعيد',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80',
    phone: '01556667778',
    clinicId: 'c-october'
  },
  {
    id: 'u5',
    username: 'accountant',
    password: 'acc123',
    name: 'أ. محمود جابر',
    role: 'accountant',
    roleTitle: 'المحاسب المالي',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&q=80',
    phone: '01099887766',
    clinicId: 'c-october'
  },
  {
    id: 'u-zayed-admin',
    username: 'zayed_admin',
    password: 'zayed123',
    name: 'د. سامح أنور',
    role: 'admin',
    roleTitle: 'مدير عيادات التاج الذهبي بالزايد',
    avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=150&q=80',
    phone: '01123456789',
    clinicId: 'c-zayed'
  }
];

export const INITIAL_ROOMS: ClinicRoom[] = [
  { id: 'r1', name: 'عيادة A', doctorAssigned: '', color: 'bg-emerald-500' },
  { id: 'r2', name: 'عيادة B', doctorAssigned: '', color: 'bg-indigo-500' },
  { id: 'r3', name: 'عيادة C', doctorAssigned: '', color: 'bg-purple-500' },
  { id: 'r4', name: 'عيادة D', doctorAssigned: '', color: 'bg-sky-500' },
  { id: 'r5', name: 'غرفة الكشف', doctorAssigned: '', color: 'bg-amber-500' },
  { id: 'r6', name: 'غرفة العمليات', doctorAssigned: '', color: 'bg-rose-500' },
];

export const INITIAL_PATIENTS: Patient[] = [];

// Local date string format YYYY-MM-DD
const _now = new Date();
export const TODAY_DATE = `${_now.getFullYear()}-${String(_now.getMonth() + 1).padStart(2, '0')}-${String(_now.getDate()).padStart(2, '0')}`;

export const INITIAL_APPOINTMENTS: Appointment[] = [];

export const INITIAL_TRANSACTIONS: Transaction[] = [];

export const INITIAL_LAB_ORDERS: LabOrder[] = [];

export const INITIAL_INVENTORY: InventoryItem[] = [];

export const INITIAL_PRESCRIPTIONS: Prescription[] = [];

export const INITIAL_PRICE_LISTS: PriceList[] = [
  {
    id: 'pl-standard',
    name: 'قائمة الأسعار القياسية (Standard)',
    code: 'PL-STD-2026',
    type: 'standard',
    isDefault: true,
    items: [
      { id: 'pli-1', serviceName: 'كشف استشاري وفحص شامل', category: 'كشوفات', standardPrice: 500, partnerPrice: 500, discountPercentage: 0 },
      { id: 'pli-2', serviceName: 'تنظيف وتلميع وإزالة الجير', category: 'وقائي وتنظيف', standardPrice: 700, partnerPrice: 700, discountPercentage: 0 },
      { id: 'pli-3', serviceName: 'حشو كمبوزيت تجميلي ليزر', category: 'حشو وعلاج جذور', standardPrice: 950, partnerPrice: 950, discountPercentage: 0 },
      { id: 'pli-4', serviceName: 'علاج جذور وحشو عصب ضرس (Root Canal)', category: 'حشو وعلاج جذور', standardPrice: 2200, partnerPrice: 2200, discountPercentage: 0 },
      { id: 'pli-5', serviceName: 'طربوش زيركون عالي الشفافية', category: 'تركيبات وتجميل', standardPrice: 3500, partnerPrice: 3500, discountPercentage: 0 },
      { id: 'pli-6', serviceName: 'طربوش إيماكس تجميلي E-Max', category: 'تركيبات وتجميل', standardPrice: 4200, partnerPrice: 4200, discountPercentage: 0 },
      { id: 'pli-7', serviceName: 'خلع جراحي لضرس العقل المدفون', category: 'جراحة وخلع', standardPrice: 2500, partnerPrice: 2500, discountPercentage: 0 },
      { id: 'pli-8', serviceName: 'زراعة سن ألماني كاملة مع الدعامة', category: 'زراعة', standardPrice: 12500, partnerPrice: 12500, discountPercentage: 0 },
      { id: 'pli-9', serviceName: 'تبييض أسنان زووم ليزر (Zoom 4)', category: 'تركيبات وتجميل', standardPrice: 4500, partnerPrice: 4500, discountPercentage: 0 },
    ]
  },
  {
    id: 'pl-bupa',
    name: 'قائمة أسعار شبكة بوبا للرعاية الصحية (Bupa Gold)',
    code: 'PL-BUPA-2026',
    type: 'insurance',
    partnerName: 'بوبا للتأمين الطبي (Bupa Egypt)',
    items: [
      { id: 'b-1', serviceName: 'كشف استشاري وفحص شامل', category: 'كشوفات', standardPrice: 500, partnerPrice: 400, discountPercentage: 20 },
      { id: 'b-2', serviceName: 'تنظيف وتلميع وإزالة الجير', category: 'وقائي وتنظيف', standardPrice: 700, partnerPrice: 550, discountPercentage: 21 },
      { id: 'b-3', serviceName: 'حشو كمبوزيت تجميلي ليزر', category: 'حشو وعلاج جذور', standardPrice: 950, partnerPrice: 750, discountPercentage: 21 },
      { id: 'b-4', serviceName: 'علاج جذور وحشو عصب ضرس (Root Canal)', category: 'حشو وعلاج جذور', standardPrice: 2200, partnerPrice: 1750, discountPercentage: 20 },
      { id: 'b-5', serviceName: 'طربوش زيركون عالي الشفافية', category: 'تركيبات وتجميل', standardPrice: 3500, partnerPrice: 2900, discountPercentage: 17 },
      { id: 'b-6', serviceName: 'خلع جراحي لضرس العقل المدفون', category: 'جراحة وخلع', standardPrice: 2500, partnerPrice: 1950, discountPercentage: 22 },
      { id: 'b-7', serviceName: 'زراعة سن ألماني كاملة مع الدعامة', category: 'زراعة', standardPrice: 12500, partnerPrice: 10500, discountPercentage: 16 },
    ]
  },
  {
    id: 'pl-axa',
    name: 'قائمة أسعار شركة أكسا للتأمين (AXA Network)',
    code: 'PL-AXA-2026',
    type: 'insurance',
    partnerName: 'أكسا مصر للتأمين الطبي (AXA Egypt)',
    items: [
      { id: 'a-1', serviceName: 'كشف استشاري وفحص شامل', category: 'كشوفات', standardPrice: 500, partnerPrice: 380, discountPercentage: 24 },
      { id: 'a-2', serviceName: 'تنظيف وتلميع وإزالة الجير', category: 'وقائي وتنظيف', standardPrice: 700, partnerPrice: 520, discountPercentage: 25 },
      { id: 'a-3', serviceName: 'حشو كمبوزيت تجميلي ليزر', category: 'حشو وعلاج جذور', standardPrice: 950, partnerPrice: 720, discountPercentage: 24 },
      { id: 'a-4', serviceName: 'علاج جذور وحشو عصب ضرس (Root Canal)', category: 'حشو وعلاج جذور', standardPrice: 2200, partnerPrice: 1680, discountPercentage: 23 },
      { id: 'a-5', serviceName: 'طربوش زيركون عالي الشفافية', category: 'تركيبات وتجميل', standardPrice: 3500, partnerPrice: 2800, discountPercentage: 20 },
      { id: 'a-6', serviceName: 'خلع جراحي لضرس العقل المدفون', category: 'جراحة وخلع', standardPrice: 2500, partnerPrice: 1900, discountPercentage: 24 },
    ]
  }
];

export const INITIAL_PARTNERS: Partner[] = [
  {
    id: 'prt-bupa',
    clinicId: 'c-october',
    code: 'PRT-BUPA',
    name: 'شركة بوبا للتأمين الطبي (Bupa Egypt)',
    type: 'insurance',
    phone: '16688',
    email: 'claims@bupa.com.eg',
    contactPerson: 'د. كريم عبد الرازق (مدير الشبكة الطبية)',
    contactPhone: '01012348899',
    address: 'مبنى بوبا، القرية الذكية، طريق مصر إسكندرية الصحراوي',
    taxNumber: '432-889-102',
    commercialRecord: 'CR-88921',
    contractStartDate: '2025-01-01',
    contractEndDate: '2026-12-31',
    status: 'active',
    priceListId: 'pl-bupa',
    priceListName: 'قائمة أسعار شبكة بوبا للرعاية الصحية (Bupa Gold)',
    paymentTermDays: 30,
    totalClaimsAmount: 64500,
    totalCollectedAmount: 48000,
    balanceDue: 16500,
    notes: 'تغطية الأسنان تشمل العلاج التحفظي والجذور والخلع، الزراعة والتقويم تتطلب موافقة مسبقة.',
    contracts: [
      {
        id: 'cnt-bupa-1',
        partnerId: 'prt-bupa',
        policyName: 'وثيقة Class A (VIP تغطية 100%)',
        policyCode: 'BUPA-VIP-A',
        discountPercentage: 20,
        patientCoPayPercentage: 0,
        maxCoverageLimit: 50000,
        requiresPreApproval: true,
        preApprovalThreshold: 2000,
        startDate: '2025-01-01',
        endDate: '2026-12-31',
        status: 'active',
        coveredProcedures: ['كشف وفحص', 'تنظيف جير', 'حشوات تجميلية', 'علاج عصب', 'خلع جراحي', 'طربوش زيركون'],
        excludedProcedures: ['تبييض ليزر تجميلي', 'فينير وهوليوود سمايل'],
      },
      {
        id: 'cnt-bupa-2',
        partnerId: 'prt-bupa',
        policyName: 'وثيقة Class B (تغطية 80% مع تحمل 20%)',
        policyCode: 'BUPA-STD-B',
        discountPercentage: 20,
        patientCoPayPercentage: 20,
        maxCoverageLimit: 25000,
        requiresPreApproval: true,
        preApprovalThreshold: 1500,
        startDate: '2025-01-01',
        endDate: '2026-12-31',
        status: 'active',
        coveredProcedures: ['كشف وفحص', 'تنظيف جير', 'حشوات تجميلية', 'علاج عصب', 'خلع عادي'],
        excludedProcedures: ['زراعة أسنان', 'تقويم', 'تبييض ليزر'],
      }
    ]
  },
  {
    id: 'prt-axa',
    clinicId: 'c-october',
    code: 'PRT-AXA',
    name: 'أكسا مصر للرعاية الصحية (AXA Egypt)',
    type: 'insurance',
    phone: '19753',
    email: 'medical.provider@axa.one',
    contactPerson: 'أ. دينا الشاذلي (قسم المطالبات)',
    contactPhone: '01155443322',
    address: 'برج أكسا، شارع التسعين الجنوبي، التجمع الخامس',
    taxNumber: '654-321-998',
    commercialRecord: 'CR-10492',
    contractStartDate: '2025-03-01',
    contractEndDate: '2027-02-28',
    status: 'active',
    priceListId: 'pl-axa',
    priceListName: 'قائمة أسعار شركة أكسا للتأمين (AXA Network)',
    paymentTermDays: 45,
    totalClaimsAmount: 42800,
    totalCollectedAmount: 31000,
    balanceDue: 11800,
    notes: 'الدفع يتم دورياً كل 45 يوماً عبر تحويل بنكي على حساب العيادة.',
    contracts: [
      {
        id: 'cnt-axa-1',
        partnerId: 'prt-axa',
        policyName: 'وثيقة أكسا بلاتينيوم (AXA Platinum)',
        policyCode: 'AXA-PLAT-01',
        discountPercentage: 24,
        patientCoPayPercentage: 10,
        maxCoverageLimit: 40000,
        requiresPreApproval: true,
        preApprovalThreshold: 1800,
        startDate: '2025-03-01',
        endDate: '2027-02-28',
        status: 'active',
        coveredProcedures: ['كشف وفحص', 'تنظيف جير', 'حشو عصب', 'حشو كمبوزيت', 'خلع جراحي', 'تركيبات تجميلية'],
        excludedProcedures: ['تبييض زووم'],
      }
    ]
  },
  {
    id: 'prt-metlife',
    clinicId: 'c-october',
    code: 'PRT-METLIFE',
    name: 'شركة متلايف للتأمين (MetLife Alico)',
    type: 'insurance',
    phone: '19979',
    email: 'provider.network@metlife.com.eg',
    contactPerson: 'د. هشام فوزي (المسؤول الطبي)',
    contactPhone: '01233445566',
    address: 'كورنيش النيل، المعادي، القاهرة',
    taxNumber: '112-998-334',
    commercialRecord: 'CR-54321',
    contractStartDate: '2024-06-01',
    contractEndDate: '2026-05-31',
    status: 'active',
    priceListId: 'pl-standard',
    priceListName: 'قائمة الأسعار القياسية (Standard)',
    paymentTermDays: 30,
    totalClaimsAmount: 28400,
    totalCollectedAmount: 28400,
    balanceDue: 0,
    notes: 'سداد كامل ومطالبات مسواة بالكامل حتى الشهر السابق.',
    contracts: [
      {
        id: 'cnt-met-1',
        partnerId: 'prt-metlife',
        policyName: 'وثيقة متلايف الذهبية (Corporate Gold)',
        policyCode: 'MET-GOLD-80',
        discountPercentage: 15,
        patientCoPayPercentage: 20,
        maxCoverageLimit: 30000,
        requiresPreApproval: false,
        preApprovalThreshold: 3000,
        startDate: '2024-06-01',
        endDate: '2026-05-31',
        status: 'active',
        coveredProcedures: ['كشف', 'تنظيف', 'حشو', 'علاج جذور', 'خلع'],
        excludedProcedures: ['زراعة', 'تجميل'],
      }
    ]
  },
  {
    id: 'prt-syndicate',
    clinicId: 'c-october',
    code: 'PRT-ENG',
    name: 'نقابة المهندسين المصرية (مشروع الرعاية الصحية)',
    type: 'syndicate',
    phone: '16111',
    email: 'healthcare@eea.org.eg',
    contactPerson: 'أ. طارق عبد العليم',
    contactPhone: '01099881122',
    address: 'شارع رمسيس، وسط البلد، القاهرة',
    contractStartDate: '2025-01-01',
    contractEndDate: '2025-12-31',
    status: 'active',
    priceListId: 'pl-standard',
    priceListName: 'قائمة الأسعار القياسية (Standard)',
    paymentTermDays: 30,
    totalClaimsAmount: 18900,
    totalCollectedAmount: 12000,
    balanceDue: 6900,
    notes: 'خطاب تحويل من النقابة مع كارنيه العضوية ساري المفعول.',
    contracts: [
      {
        id: 'cnt-eng-1',
        partnerId: 'prt-syndicate',
        policyName: 'كارنيه المهندسين وأسرهم (خصم 25% فوري)',
        policyCode: 'ENG-SYND-25',
        discountPercentage: 25,
        patientCoPayPercentage: 100, // Patient pays directly with instant discount
        maxCoverageLimit: 100000,
        requiresPreApproval: false,
        preApprovalThreshold: 5000,
        startDate: '2025-01-01',
        endDate: '2025-12-31',
        status: 'active',
        coveredProcedures: ['جميع خدمات وعلاجات الأسنان والتركيبات والزراعة'],
        excludedProcedures: [],
      }
    ]
  }
];

export const INITIAL_CLAIMS: InsuranceClaim[] = [
  {
    id: 'clm-1',
    claimNumber: 'CLM-2026-001',
    clinicId: 'c-october',
    partnerId: 'prt-bupa',
    partnerName: 'شركة بوبا للتأمين الطبي (Bupa Egypt)',
    patientId: 'p1',
    patientName: 'مريم أحمد عبد الله',
    patientCode: 'PAT-101',
    policyNumber: 'BUPA-VIP-9941',
    approvalCode: 'APPR-88412',
    date: '2026-08-10',
    procedureName: 'علاج جذور وحشو عصب ضرس + حشو كمبوزيت',
    totalCost: 2500,
    insuranceShare: 2500,
    patientShare: 0,
    status: 'approved',
    submissionDate: '2026-08-10',
    notes: 'تمت الموافقة المسبقة إلكترونياً وتنتظر التحويل في دورة الصرف.'
  },
  {
    id: 'clm-2',
    claimNumber: 'CLM-2026-002',
    clinicId: 'c-october',
    partnerId: 'prt-axa',
    partnerName: 'أكسا مصر للرعاية الصحية (AXA Egypt)',
    patientId: 'p2',
    patientName: 'عمر خالد الصاوي',
    patientCode: 'PAT-102',
    policyNumber: 'AXA-PLAT-4412',
    approvalCode: 'AXA-OK-112',
    date: '2026-08-12',
    procedureName: 'خلع جراحي لضرس عقل مدفون',
    totalCost: 1900,
    insuranceShare: 1710,
    patientShare: 190,
    status: 'submitted',
    submissionDate: '2026-08-12',
    notes: 'تم استلام نسبة التحمل (190 ج.م) من المريض بالعيادة.'
  }
];

