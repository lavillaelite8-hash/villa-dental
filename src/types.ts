export type Role = 'super_admin' | 'admin' | 'doctor' | 'receptionist' | 'accountant';

export interface User {
  id: string;
  username: string;
  password?: string;
  name: string;
  role: Role;
  roleTitle: string;
  avatar?: string;
  phone?: string;
  clinicId?: string;
}

export interface Clinic {
  id: string;
  code: string; // Unique Clinic Code for license sales e.g. 'OCTOBER-101'
  name: string;
  subtitle: string;
  branch: string;
  phone: string;
  address: string;
  subscriptionPlan: 'monthly' | 'yearly' | 'lifetime' | 'trial';
  subscriptionExpiry: string; // YYYY-MM-DD
  status: 'active' | 'suspended' | 'expired';
  maxDoctors?: number;
  adminUsername: string;
  adminName: string;
  createdAt: string;
  startHour?: string; // e.g. "09:00"
  endHour?: string;   // e.g. "22:00"
  slotDuration?: number; // minutes e.g. 30
  notes?: string;
}

export interface ClinicInfo {
  id?: string;
  code?: string;
  name: string;
  subtitle: string;
  branch: string;
  phone: string;
  address: string;
  startHour?: string;
  endHour?: string;
  slotDuration?: number;
  status?: 'active' | 'suspended' | 'expired';
  subscriptionExpiry?: string;
}

export type AppointmentStatus = 'booked' | 'waiting' | 'in_progress' | 'completed' | 'cancelled';

export interface Appointment {
  id: string;
  clinicId?: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  doctorId: string;
  doctorName: string;
  clinicRoom: string; // e.g., 'clinic A', 'clinic B', 'clinic C', 'clinic D', 'كشوفات', 'وفرلي'
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "04:00 p"
  procedureType: string; // e.g. "متابعة", "حشو عصب", "كشف جديد", "تنظيف أسنان", "تقويم"
  badgeColor?: 'green' | 'pink' | 'blue' | 'purple' | 'amber' | 'emerald';
  status: AppointmentStatus;
  price: number;
  paidAmount: number;
  notes?: string;
}

export interface TeethStatus {
  toothNumber: number; // 1 to 32 or ISO format
  condition: 'healthy' | 'caries' | 'filled' | 'extracted' | 'crowned' | 'implant' | 'root_canal';
  notes?: string;
}

export interface TreatmentPlanStep {
  id: string;
  stepNumber: number;
  toothNumber?: number;
  procedure: string; // e.g. "حشو عصب - جلسة أولى", "طربوش زيركون", "خلع جراحي"
  estimatedCost: number;
  paidCost: number;
  status: 'planned' | 'in_progress' | 'completed' | 'cancelled';
  scheduledDate?: string;
  completedDate?: string;
  notes?: string;
  doctorName?: string;
}

export interface TreatmentPlan {
  id: string;
  clinicId?: string;
  patientId: string;
  patientName: string;
  title: string; // e.g. "خطة علاج جذور وتجميل الفك العلوي", "خطة تقويم وزراعة"
  createdDate: string;
  doctorName: string;
  status: 'active' | 'completed' | 'paused';
  totalEstimatedCost: number;
  totalPaid: number;
  notes?: string;
  steps: TreatmentPlanStep[];
}

export interface Patient {
  id: string;
  clinicId?: string;
  code: string;
  name: string;
  phone: string;
  gender: 'ذكر' | 'أنثى';
  age: number;
  nationalId?: string;
  bloodType?: string;
  chronicDiseases: string[];
  allergies: string[];
  medicalHistoryNotes?: string;
  teethMap?: Record<number, TeethStatus>;
  totalVisits: number;
  totalSpent: number;
  balanceDue: number;
  createdAt: string;
}

export interface Transaction {
  id: string;
  clinicId?: string;
  date: string; // YYYY-MM-DD
  time: string;
  type: 'income' | 'expense';
  category: string; // e.g., 'كشف', 'علاج أسنان', 'روشتة', 'إيجار', 'مرتبات', 'مستلزمات طبية', 'معمل', 'مرافق'
  amount: number;
  patientId?: string;
  patientName?: string;
  doctorId?: string;
  doctorName?: string;
  description: string;
  paymentMethod: 'نقدي' | 'بطاقة' | 'تأمين' | 'تحويل';
  createdBy: string;
}

export interface LabOrder {
  id: string;
  clinicId?: string;
  patientId: string;
  patientName: string;
  labName: string;
  itemType: string; // e.g., 'طربوش زيركون', 'جسري إيماكس', 'طقم متحرك', 'تقويم شفاف'
  cost: number;
  status: 'requested' | 'sent' | 'received' | 'fitted';
  requestDate: string;
  dueDate: string;
  notes?: string;
}

export interface InventoryItem {
  id: string;
  clinicId?: string;
  code: string;
  name: string;
  category: string;
  quantity: number;
  minQuantity: number;
  unitPrice: number;
  unit: string;
  expiryDate?: string;
}

export interface PrescriptionMedication {
  name: string;
  dose: string; // e.g., "500mg"
  frequency: string; // e.g., "مرة كل 8 ساعات"
  duration: string; // e.g., "5 أيام"
  notes?: string;
}

export interface Prescription {
  id: string;
  clinicId?: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  date: string;
  diagnosis: string;
  medications: PrescriptionMedication[];
  notes?: string;
}

export interface ClinicRoom {
  id: string;
  clinicId?: string;
  name: string;
  doctorAssigned?: string;
  color: string;
}

// -------------------------------------------------------------
// Partners & Insurance Types
// -------------------------------------------------------------

export interface InsuranceContract {
  id: string;
  partnerId: string;
  policyName: string; // e.g. "وثيقة ذهبية Class A (100%)", "الفضية Class B (80%)"
  policyCode: string; // e.g. "POL-AXA-01"
  discountPercentage: number; // e.g. 20%
  patientCoPayPercentage: number; // e.g. 10% or 0%
  maxCoverageLimit: number; // e.g. 50,000 EGP
  requiresPreApproval: boolean;
  preApprovalThreshold: number; // e.g. 2,000 EGP
  startDate: string;
  endDate: string;
  status: 'active' | 'expired' | 'pending';
  coveredProcedures: string[];
  excludedProcedures: string[];
  notes?: string;
}

export interface ServicePriceItem {
  id: string;
  serviceName: string; // e.g. "كشف استشاري", "حشو عصب ضرس", "طربوش زيركون"
  category: 'كشوفات' | 'حشو وعلاج جذور' | 'تركيبات وتجميل' | 'جراحة وخلع' | 'تقويم' | 'زراعة' | 'وقائي وتنظيف';
  standardPrice: number; // e.g. 800
  partnerPrice: number; // e.g. 600
  discountPercentage: number; // e.g. 25%
  notes?: string;
}

export interface PriceList {
  id: string;
  clinicId?: string;
  name: string;
  code: string;
  type: 'standard' | 'insurance' | 'corporate' | 'promotional';
  partnerId?: string;
  partnerName?: string;
  items: ServicePriceItem[];
  isDefault?: boolean;
}

export interface InsuranceClaim {
  id: string;
  claimNumber: string; // e.g. "CLM-2026-089"
  clinicId?: string;
  partnerId: string;
  partnerName: string;
  patientId: string;
  patientName: string;
  patientCode: string;
  policyNumber: string;
  approvalCode?: string;
  date: string;
  procedureName: string;
  totalCost: number;
  insuranceShare: number;
  patientShare: number;
  status: 'submitted' | 'approved' | 'rejected' | 'settled';
  submissionDate: string;
  settledDate?: string;
  notes?: string;
}

export interface Partner {
  id: string;
  clinicId?: string;
  code: string;
  name: string;
  type: 'insurance' | 'corporate' | 'syndicate' | 'third_party_admin';
  logo?: string;
  phone: string;
  email: string;
  contactPerson: string;
  contactPhone: string;
  address: string;
  taxNumber?: string;
  commercialRecord?: string;
  contractStartDate: string;
  contractEndDate: string;
  status: 'active' | 'suspended' | 'pending_renewal';
  priceListId?: string;
  priceListName?: string;
  contracts: InsuranceContract[];
  paymentTermDays: number;
  totalClaimsAmount: number;
  totalCollectedAmount: number;
  balanceDue: number;
  notes?: string;
}
