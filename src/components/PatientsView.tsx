import React, { useState } from 'react';
import { useClinic } from '../context/ClinicContext';
import { Patient, TeethStatus, TreatmentPlan, Transaction } from '../types';
import { formatDateDMY } from '../utils/dateFormatter';
import {
  Users,
  Search,
  Plus,
  FileText,
  Phone,
  Calendar,
  AlertTriangle,
  AlertCircle,
  HeartPulse,
  DollarSign,
  Activity,
  Edit,
  ChevronLeft,
  ChevronRight,
  X,
  Printer,
  Trash2,
  RefreshCw,
  Sparkles,
  Receipt,
  CheckCircle2,
  Clock,
  Pill,
  CreditCard,
  ShieldAlert,
  ArrowUpRight,
  Stethoscope,
  PlusCircle,
  Table as TableIcon,
  LayoutGrid,
  CheckSquare,
  Square,
  Send,
  Filter,
  SlidersHorizontal,
  Layers,
  Building2,
  Shield,
  Tag,
  ChevronDown,
  Edit3,
  UserCheck,
  ArrowLeft
} from 'lucide-react';
import { PatientMedicalHistoryModal } from './PatientMedicalHistoryModal';
import { PatientTreatmentPlanModal } from './PatientTreatmentPlanModal';
import { PatientPaymentModal } from './PatientPaymentModal';
import { TransactionReceiptModal } from './TransactionReceiptModal';

interface PatientsViewProps {
  onOpenNewPatient: () => void;
  onOpenBookingForPatient: (patient: Patient, procedureType?: string) => void;
  onOpenPrescriptionForPatient: (patient: Patient) => void;
  selectedPatientId?: string;
}

type PatientTab = 'overview' | 'medical' | 'treatment' | 'finance' | 'visits_rx';

export const PatientsView: React.FC<PatientsViewProps> = ({
  onOpenNewPatient,
  onOpenBookingForPatient,
  onOpenPrescriptionForPatient,
  selectedPatientId
}) => {
  const {
    patients,
    updatePatientTeeth,
    editPatient,
    deletePatient,
    currentUser,
    appointments,
    transactions,
    prescriptions,
    treatmentPlans,
    deleteTreatmentPlan,
    deleteTransaction,
    selectedDate,
    setSelectedDate,
    showToast
  } = useClinic();

  const [displayMode, setDisplayMode] = useState<'table' | 'profile' | 'split'>(() => {
    return selectedPatientId ? 'profile' : 'table';
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [patientToDelete, setPatientToDelete] = useState<Patient | null>(null);
  const [activeTab, setActiveTab] = useState<PatientTab>('overview');
  const [financeDateFilter, setFinanceDateFilter] = useState<'ALL' | 'SELECTED_DAY'>('ALL');

  // Filter dropdown states
  const [branchFilter, setBranchFilter] = useState('all');
  const [doctorFilter, setDoctorFilter] = useState('all');
  const [referralFilter, setReferralFilter] = useState('all');
  const [insuranceFilter, setInsuranceFilter] = useState('all');
  const [policyFilter, setPolicyFilter] = useState('all');
  const [policyTierFilter, setPolicyTierFilter] = useState('all');
  const [tagsFilter, setTagsFilter] = useState('all');
  const [priceListFilter, setPriceListFilter] = useState('all');
  const [createdByFilter, setCreatedByFilter] = useState('all');
  const [startDateFilter, setStartDateFilter] = useState('');
  const [endDateFilter, setEndDateFilter] = useState('');

  // Table selection & pagination
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  const [activePatient, setActivePatient] = useState<Patient | null>(() => {
    if (selectedPatientId) {
      return patients.find(p => p.id === selectedPatientId) || patients[0] || null;
    }
    return patients[0] || null;
  });

  // Modals state
  const [isMedicalModalOpen, setIsMedicalModalOpen] = useState(false);
  const [isTreatmentModalOpen, setIsTreatmentModalOpen] = useState(false);
  const [editingTreatmentPlan, setEditingTreatmentPlan] = useState<TreatmentPlan | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentModalConfig, setPaymentModalConfig] = useState<{ category?: string; amount?: number }>({});
  const [receiptTransaction, setReceiptTransaction] = useState<Transaction | null>(null);
  const [activeToothModal, setActiveToothModal] = useState<number | null>(null);
  const [transactionTypeFilter, setTransactionTypeFilter] = useState<'ALL' | 'REMAINING_SETTLEMENT' | 'OTHER'>('ALL');

  const handleOpenPayment = (options?: { category?: string; amount?: number }) => {
    setPaymentModalConfig(options || {});
    setIsPaymentModalOpen(true);
  };

  // Sync activePatient if patients list changes
  React.useEffect(() => {
    if (activePatient) {
      const refreshed = patients.find(p => p.id === activePatient.id);
      if (refreshed) {
        setActivePatient(refreshed);
      }
    } else if (patients.length > 0) {
      setActivePatient(patients[0]);
    }
  }, [patients]);

  // Filtered patients
  const filteredPatients = patients.filter(p => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
      p.phone.includes(searchTerm.trim()) ||
      p.code.toLowerCase().includes(searchTerm.trim().toLowerCase());
    return matchesSearch;
  });

  // Pagination slice
  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / pageSize));
  const paginatedPatients = filteredPatients.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleSelectAll = () => {
    if (selectedIds.length === paginatedPatients.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedPatients.map(p => p.id));
    }
  };

  const handleToggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleSendBulkMessage = () => {
    showToast(`تم فتح نافذة إرسال رسائل جماعية إلى ${filteredPatients.length} مريض`);
  };

  // Financial helpers for a patient row
  const getPatientFinancials = (patientId: string) => {
    const pTransactions = transactions.filter(t => t.patientId === patientId && t.type === 'income');
    const pPlans = treatmentPlans.filter(tp => tp.patientId === patientId);
    const paid = pTransactions.reduce((sum, t) => sum + (t.amount || 0), 0);
    const estimated = pPlans.reduce((sum, tp) => sum + (Number(tp.totalEstimatedCost) || 0), 0);
    const remaining = Math.max(0, estimated - paid);
    return { paid, remaining, insurance: 0 };
  };

  // Teeth numbers (Standard adult 1 to 32)
  const upperTeeth = Array.from({ length: 16 }, (_, i) => i + 1); // 1-16
  const lowerTeeth = Array.from({ length: 16 }, (_, i) => 32 - i); // 32-17

  const handleUpdateToothCondition = (
    toothNum: number,
    condition: TeethStatus['condition']
  ) => {
    if (!activePatient) return;
    const currentTeethMap = activePatient.teethMap || {};
    const updatedMap = {
      ...currentTeethMap,
      [toothNum]: { toothNumber: toothNum, condition }
    };
    updatePatientTeeth(activePatient.id, updatedMap);
    setActiveToothModal(null);
  };

  const getToothColor = (condition?: TeethStatus['condition']) => {
    switch (condition) {
      case 'filled':
        return 'bg-sky-500 text-white border-sky-600';
      case 'root_canal':
        return 'bg-pink-500 text-white border-pink-600';
      case 'caries':
        return 'bg-rose-500 text-white border-rose-600';
      case 'crowned':
        return 'bg-purple-500 text-white border-purple-600';
      case 'extracted':
        return 'bg-slate-800 text-slate-300 border-slate-900';
      default:
        return 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300';
    }
  };

  const getToothLabel = (condition?: TeethStatus['condition']) => {
    switch (condition) {
      case 'filled':
        return 'حشو';
      case 'root_canal':
        return 'عصب';
      case 'caries':
        return 'تسوس';
      case 'crowned':
        return 'طربوش';
      case 'extracted':
        return 'مخلوع';
      default:
        return 'سليم';
    }
  };

  // Data linked to the current active patient
  const patientAppointments = activePatient
    ? appointments.filter(a => a.patientId === activePatient.id)
    : [];

  const patientTransactions = activePatient
    ? transactions.filter(t => t.patientId === activePatient.id && t.type === 'income')
    : [];

  const patientPrescriptions = activePatient
    ? prescriptions.filter(rx => rx.patientId === activePatient.id)
    : [];

  const patientTreatmentPlans = activePatient
    ? treatmentPlans.filter(tp => tp.patientId === activePatient.id)
    : [];

  // Financial calculations for active patient
  const totalPaidTransactions = patientTransactions.reduce((sum, t) => sum + (t.amount || 0), 0);
  const totalTreatmentPlanEstimated = patientTreatmentPlans.reduce(
    (sum, tp) => sum + (Number(tp.totalEstimatedCost) || 0),
    0
  );
  const balanceDue = Math.max(0, totalTreatmentPlanEstimated - totalPaidTransactions);

  return (
    <div className="space-y-4">
      {/* Dentolize Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
        {/* Right: Dentolize Title Badge with Count */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 bg-[#00486b] text-white px-3.5 py-1.5 rounded-xl font-black text-sm shadow-xs">
            <Users className="w-4 h-4 text-[#38bdf8]" />
            <span>المرضى</span>
            <span className="bg-[#002f47] text-[#7dd3fc] text-xs font-numeric font-bold px-2 py-0.5 rounded-lg">
              {patients.length}
            </span>
          </div>

          {displayMode === 'profile' && (
            <button
              onClick={() => setDisplayMode('table')}
              className="flex items-center gap-1.5 text-xs font-bold text-[#0088cc] hover:bg-sky-50 px-3 py-1.5 rounded-xl border border-sky-200 transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>العودة لجدول المرضى</span>
            </button>
          )}
        </div>

        {/* Left: View Mode Switches, Refresh & New Patient Button */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setDisplayMode('table')}
              title="عرض الجدول الكامل (Dentolize Table)"
              className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                displayMode === 'table'
                  ? 'bg-white text-[#00486b] shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <TableIcon className="w-4 h-4" />
              <span className="hidden sm:inline">جدول</span>
            </button>

            <button
              onClick={() => setDisplayMode('split')}
              title="عرض مقسم (قائمة + ملف المريض)"
              className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                displayMode === 'split'
                  ? 'bg-white text-[#00486b] shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="hidden sm:inline">مقسم</span>
            </button>

            {activePatient && (
              <button
                onClick={() => setDisplayMode('profile')}
                title="عرض ملف المريض بالكامل"
                className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                  displayMode === 'profile'
                    ? 'bg-white text-[#00486b] shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span className="hidden sm:inline">ملف المريض</span>
              </button>
            )}
          </div>

          <button
            onClick={() => {
              setSearchTerm('');
              showToast('تم تحديث قائمة المرضى');
            }}
            title="تحديث البيانات"
            className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 flex items-center justify-center text-slate-600 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onOpenNewPatient}
            className="flex items-center gap-1.5 bg-[#0092c8] hover:bg-[#0081b2] text-white text-xs font-black px-3.5 py-2 rounded-xl shadow-xs transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ مريض جديد</span>
          </button>
        </div>
      </div>

      {/* Dentolize Comprehensive Filter Bar */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs space-y-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2 text-xs">
          {/* Search Box */}
          <div className="relative col-span-1 sm:col-span-2">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
            <input
              type="text"
              placeholder="بحث بالاسم، الهاتف، أو رقم الملف..."
              value={searchTerm}
              onChange={e => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-3 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#0092c8] outline-none transition"
            />
          </div>

          {/* Date Range: Start < > End */}
          <div className="col-span-1 sm:col-span-2 flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl px-2 py-1">
            <span className="text-[11px] font-bold text-slate-500 shrink-0">البداية</span>
            <input
              type="date"
              value={startDateFilter}
              onChange={e => setStartDateFilter(e.target.value)}
              className="w-full bg-transparent text-[11px] font-bold text-slate-800 outline-none font-numeric"
            />
            <span className="text-slate-400 font-bold px-1">&lt; &gt;</span>
            <span className="text-[11px] font-bold text-slate-500 shrink-0">النهاية</span>
            <input
              type="date"
              value={endDateFilter}
              onChange={e => setEndDateFilter(e.target.value)}
              className="w-full bg-transparent text-[11px] font-bold text-slate-800 outline-none font-numeric"
            />
          </div>

          {/* Branch Filter */}
          <div>
            <select
              value={branchFilter}
              onChange={e => setBranchFilter(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none"
            >
              <option value="all">الفرع (الكل)</option>
              <option value="main">الفرع الرئيسي</option>
              <option value="branch2">فرع المهندسين</option>
            </select>
          </div>

          {/* Doctor Filter */}
          <div>
            <select
              value={doctorFilter}
              onChange={e => setDoctorFilter(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none"
            >
              <option value="all">طبيب (الكل)</option>
              <option value="doc1">د. أحمد مجدي</option>
              <option value="doc2">د. سارة عادل</option>
            </select>
          </div>
        </div>

        {/* Second Filter Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 text-xs">
          <div>
            <select
              value={referralFilter}
              onChange={e => setReferralFilter(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 outline-none"
            >
              <option value="all">الإحالة (الكل)</option>
              <option value="social">سوشيال ميديا</option>
              <option value="friend">ترشيح صديق</option>
              <option value="doc">طبيب محول</option>
            </select>
          </div>

          <div>
            <select
              value={insuranceFilter}
              onChange={e => setInsuranceFilter(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 outline-none"
            >
              <option value="all">شركة التأمين</option>
              <option value="bupa">بوبا للتأمين</option>
              <option value="axa">أكسا مصر</option>
              <option value="metlife">متلايف</option>
            </select>
          </div>

          <div>
            <select
              value={policyFilter}
              onChange={e => setPolicyFilter(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 outline-none"
            >
              <option value="all">وثيقة التأمين</option>
              <option value="gold">الذهبية VIP</option>
              <option value="silver">الفضية</option>
            </select>
          </div>

          <div>
            <select
              value={policyTierFilter}
              onChange={e => setPolicyTierFilter(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 outline-none"
            >
              <option value="all">فئة السياسة</option>
              <option value="class_a">Class A (100%)</option>
              <option value="class_b">Class B (80%)</option>
            </select>
          </div>

          <div>
            <select
              value={tagsFilter}
              onChange={e => setTagsFilter(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 outline-none"
            >
              <option value="all">علامات (Tags)</option>
              <option value="vip">VIP</option>
              <option value="ortho">تقويم أسنان</option>
              <option value="implant">زراعة</option>
            </select>
          </div>

          <div>
            <select
              value={priceListFilter}
              onChange={e => setPriceListFilter(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 outline-none"
            >
              <option value="all">مجموعة الأسعار</option>
              <option value="standard">الأسعار القياسية</option>
              <option value="discount">عرض خاص</option>
            </select>
          </div>
        </div>
      </div>

      {/* MODE 1: DENTOLIZE PATIENTS TABLE VIEW (Default) */}
      {displayMode === 'table' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-black text-slate-600">
                  <th className="py-3 px-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={
                        paginatedPatients.length > 0 &&
                        selectedIds.length === paginatedPatients.length
                      }
                      onChange={handleSelectAll}
                      className="rounded text-[#0092c8] focus:ring-[#0092c8] cursor-pointer"
                    />
                  </th>
                  <th className="py-3 px-4">إسم</th>
                  <th className="py-3 px-3">رقم الملف</th>
                  <th className="py-3 px-3">رقم الهاتف</th>
                  <th className="py-3 px-3">السن</th>
                  <th className="py-3 px-3 text-emerald-700">إجمالي المدفوعات</th>
                  <th className="py-3 px-3 text-rose-700">المتبقي</th>
                  <th className="py-3 px-3 text-sky-700">إجمالي التأمين</th>
                  <th className="py-3 px-3 text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {paginatedPatients.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-400 font-bold">
                      لا يوجد مرضى مطابقين لنتائج البحث والتصفية
                    </td>
                  </tr>
                ) : (
                  paginatedPatients.map(p => {
                    const isSelected = selectedIds.includes(p.id);
                    const fin = getPatientFinancials(p.id);
                    const pDoctor = 'د. أحمد مجدي';

                    return (
                      <tr
                        key={p.id}
                        className={`hover:bg-sky-50/40 transition group ${
                          isSelected ? 'bg-sky-50/60' : ''
                        }`}
                      >
                        {/* Checkbox */}
                        <td className="py-3 px-3 text-center">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleSelect(p.id)}
                            className="rounded text-[#0092c8] focus:ring-[#0092c8] cursor-pointer"
                          />
                        </td>

                        {/* Patient Name + Doctor Subtitle + Edit Pencil */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div>
                              <button
                                onClick={() => {
                                  setActivePatient(p);
                                  setDisplayMode('profile');
                                }}
                                className="font-extrabold text-[#0088cc] hover:underline text-xs text-right cursor-pointer"
                              >
                                {p.name}
                              </button>
                              <div className="text-[10px] text-slate-500 font-medium">
                                {pDoctor}
                              </div>
                            </div>
                            <button
                              onClick={() => {
                                setActivePatient(p);
                                setDisplayMode('profile');
                              }}
                              className="text-slate-300 hover:text-[#0088cc] transition p-1 cursor-pointer"
                              title="تعديل وفتح الملف"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>

                        {/* File Number / Code Badge */}
                        <td className="py-3 px-3">
                          <span className="bg-slate-100 text-slate-700 text-[11px] font-mono font-bold px-2 py-0.5 rounded-md font-numeric border border-slate-200">
                            {p.code}
                          </span>
                        </td>

                        {/* Phone Number */}
                        <td className="py-3 px-3">
                          <span className="text-[#0088cc] font-mono font-bold text-xs font-numeric">
                            {p.phone}
                          </span>
                        </td>

                        {/* Age */}
                        <td className="py-3 px-3 text-slate-700 font-bold">
                          {p.age} سنة
                        </td>

                        {/* Total Paid */}
                        <td className="py-3 px-3 font-mono font-extrabold text-emerald-600 font-numeric">
                          {fin.paid.toLocaleString()} ج.م
                        </td>

                        {/* Remaining Due */}
                        <td className="py-3 px-3 font-mono font-extrabold text-rose-600 font-numeric">
                          {fin.remaining > 0 ? `${fin.remaining.toLocaleString()} ج.م` : '0'}
                        </td>

                        {/* Total Insurance */}
                        <td className="py-3 px-3 font-mono font-bold text-slate-500 font-numeric">
                          {fin.insurance}
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => {
                                setActivePatient(p);
                                setDisplayMode('profile');
                              }}
                              className="px-2.5 py-1 bg-sky-50 hover:bg-sky-100 text-[#0088cc] rounded-lg font-bold text-[11px] border border-sky-200 transition cursor-pointer"
                            >
                              فتح الملف
                            </button>
                            <button
                              onClick={() => onOpenBookingForPatient(p)}
                              className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg font-bold text-[11px] border border-emerald-200 transition cursor-pointer"
                            >
                              حجز موعد
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Bottom Pagination & Bulk Action Bar */}
          <div className="p-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            {/* Rows Per Page & Page Info */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-slate-600 font-bold">
                <span>{pageSize} / الصفحة</span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  className="w-7 h-7 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-slate-600 disabled:opacity-40 hover:bg-slate-100 transition cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <span className="font-mono font-bold px-2 text-slate-800 font-numeric">
                  {currentPage} / {totalPages}
                </span>
                <button
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  className="w-7 h-7 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-slate-600 disabled:opacity-40 hover:bg-slate-100 transition cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>

              <span className="text-slate-500 font-numeric font-medium">
                {Math.min(filteredPatients.length, (currentPage - 1) * pageSize + 1)}-
                {Math.min(filteredPatients.length, currentPage * pageSize)} من{' '}
                {filteredPatients.length}
              </span>
            </div>

            {/* Bulk Action Button: Send Message */}
            <button
              type="button"
              onClick={handleSendBulkMessage}
              className="flex items-center gap-1.5 bg-[#0088cc] hover:bg-[#0077b3] text-white font-extrabold px-4 py-2 rounded-xl transition cursor-pointer shadow-xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>إرسال رساله إلى الجميع ({filteredPatients.length})</span>
            </button>
          </div>
        </div>
      )}

      {/* MODE 2 & 3: SPLIT VIEW or FULL PROFILE VIEW */}
      {(displayMode === 'split' || displayMode === 'profile') && (
        <div className={`grid grid-cols-1 ${displayMode === 'split' ? 'lg:grid-cols-12' : 'grid-cols-1'} gap-5 items-start`}>
          
          {/* Patient Directory Sidebar (List) - only in Split Mode */}
          {displayMode === 'split' && (
            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#00486b]" />
                  <h3 className="font-extrabold text-sm text-slate-900">سجل المرضى ({patients.length})</h3>
                </div>
                <button
                  onClick={onOpenNewPatient}
                  className="flex items-center gap-1 bg-[#0092c8] hover:bg-[#0081b2] text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-xs transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>مريض جديد</span>
                </button>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                <input
                  type="text"
                  placeholder="بحث بالاسم، رقم الهاتف، أو كود المريض..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-3 pr-9 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#0092c8] focus:bg-white transition"
                />
              </div>

              {/* Patients List */}
              <div className="space-y-1.5 max-h-[calc(100vh-280px)] overflow-y-auto pr-1">
                {filteredPatients.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-400 font-bold">
                    لا يوجد مرضى مطابقين لنتائج البحث
                  </div>
                ) : (
                  filteredPatients.map(p => {
                    const isActive = activePatient?.id === p.id;
                    const hasAlerts = (p.chronicDiseases && p.chronicDiseases.length > 0) || (p.allergies && p.allergies.length > 0);
                    const pPlans = treatmentPlans.filter(tp => tp.patientId === p.id);

                    return (
                      <div
                        key={p.id}
                        onClick={() => {
                          setActivePatient(p);
                          setActiveTab('overview');
                        }}
                        className={`p-3 rounded-xl border text-right transition cursor-pointer flex items-center justify-between group ${
                          isActive
                            ? 'bg-sky-50 border-[#0092c8] shadow-xs'
                            : 'bg-white border-slate-100 hover:bg-slate-50 hover:border-slate-200'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-xs text-slate-900 group-hover:text-[#0088cc] transition">
                              {p.name}
                            </span>
                            <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-numeric">
                              {p.code}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium">
                            <span className="flex items-center gap-1 font-mono font-numeric">
                              <Phone className="w-3 h-3 text-slate-400" />
                              {p.phone}
                            </span>
                            <span>• {p.gender === 'male' ? 'ذكر' : 'أنثى'}, {p.age} سنة</span>
                          </div>

                          {/* Tags */}
                          <div className="flex flex-wrap gap-1 pt-0.5">
                            {hasAlerts && (
                              <span className="inline-flex items-center gap-0.5 text-[9px] font-extrabold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
                                <AlertTriangle className="w-2.5 h-2.5" />
                                <span>تنبيه طبي</span>
                              </span>
                            )}
                            {pPlans.length > 0 && (
                              <span className="text-[9px] font-bold text-sky-700 bg-sky-100 px-1.5 py-0.5 rounded">
                                {pPlans.length} خطة علاج
                              </span>
                            )}
                          </div>
                        </div>

                        <ChevronLeft
                          className={`w-4 h-4 transition ${
                            isActive ? 'text-[#0088cc] -translate-x-1' : 'text-slate-300 group-hover:text-slate-500'
                          }`}
                        />
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* Main Patient File / Workspace */}
          <div className={`${displayMode === 'split' ? 'lg:col-span-8' : 'w-full'} space-y-4`}>
            {activePatient ? (
              <>
                {/* Patient Header Card */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-[#00486b] text-white flex items-center justify-center font-black text-lg shadow-md shrink-0">
                        {activePatient.name.charAt(0)}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h2 className="text-lg font-black text-slate-900">{activePatient.name}</h2>
                          <span className="font-mono text-xs font-black bg-sky-50 text-[#0088cc] border border-sky-200 px-2 py-0.5 rounded-lg font-numeric">
                            {activePatient.code}
                          </span>
                          {activePatient.bloodType && activePatient.bloodType !== 'غير محدد' && (
                            <span className="text-xs font-black bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded-lg">
                              فصيلة: {activePatient.bloodType}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-semibold">
                          <span className="flex items-center gap-1 font-mono text-slate-700 font-numeric">
                            <Phone className="w-3.5 h-3.5 text-slate-400" />
                            {activePatient.phone}
                          </span>
                          <span>• {activePatient.gender === 'male' ? 'ذكر' : 'أنثى'}</span>
                          <span>• {activePatient.age} سنة</span>
                          <span>• تاريخ التسجيل: {formatDateDMY(activePatient.createdAt)}</span>
                          {activePatient.nationalId && (
                            <span>• القومي: <span className="font-mono font-numeric">{activePatient.nationalId}</span></span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Quick Top Actions for Active Patient */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={() => onOpenBookingForPatient(activePatient)}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        <span>حجز موعد</span>
                      </button>

                      <button
                        onClick={() => onOpenPrescriptionForPatient(activePatient)}
                        className="px-3.5 py-1.5 bg-[#00486b] hover:bg-[#003853] text-white rounded-xl text-xs font-black transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <Pill className="w-3.5 h-3.5" />
                        <span>روشتة</span>
                      </button>

                      <button
                        onClick={() => handleOpenPayment()}
                        className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-black transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <DollarSign className="w-3.5 h-3.5" />
                        <span>سداد</span>
                      </button>

                      {currentUser?.role === 'super_admin' && (
                        <button
                          onClick={() => setPatientToDelete(activePatient)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 border border-rose-200 rounded-xl transition cursor-pointer"
                          title="حذف ملف المريض"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                {/* Primary Action Buttons */}
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Quick Settle Remaining Balance Button */}
                  {balanceDue > 0 && (
                    <button
                      onClick={() => handleOpenPayment({ category: 'سداد باقي حساب', amount: balanceDue })}
                      className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs font-black px-3.5 py-2 rounded-xl shadow-xs transition cursor-pointer"
                      title="تسجيل سداد فوري لكامل الرصيد المتبقي على المريض"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-100 animate-pulse" />
                      <span>⚡ سداد باقي الحساب ({balanceDue.toLocaleString()} ج.م)</span>
                    </button>
                  )}

                  <button
                    onClick={() => handleOpenPayment()}
                    className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold px-3 py-2 rounded-xl shadow-xs transition cursor-pointer"
                  >
                    <DollarSign className="w-4 h-4" />
                    <span>+ سداد دفعة مالية</span>
                  </button>

                  <button
                    onClick={() => {
                      setEditingTreatmentPlan(null);
                      setIsTreatmentModalOpen(true);
                    }}
                    className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold px-3 py-2 rounded-xl shadow-xs transition cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>+ خطة علاج</span>
                  </button>

                  <button
                    onClick={() => onOpenBookingForPatient(activePatient)}
                    className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-3 py-2 rounded-xl transition cursor-pointer"
                    title="حجز موعد كشف جديد"
                  >
                    <Calendar className="w-4 h-4 text-indigo-600" />
                    <span>حجز موعد</span>
                  </button>

                  <button
                    onClick={() => onOpenPrescriptionForPatient(activePatient)}
                    className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-3 py-2 rounded-xl transition cursor-pointer"
                    title="كتابة روشتة طبية"
                  >
                    <Pill className="w-4 h-4 text-emerald-600" />
                    <span>روشتة</span>
                  </button>

                  {currentUser?.role === 'admin' || currentUser?.role === 'super_admin' ? (
                    <button
                      onClick={() => setPatientToDelete(activePatient)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                      title="حذف ملف المريض"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Patient Financial & Medical Quick KPI Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div 
                  onClick={() => setActiveTab('finance')}
                  className="bg-emerald-50/60 p-2.5 rounded-xl border border-emerald-100 hover:border-emerald-300 transition cursor-pointer group"
                  title="عرض كشف الحساب والمدفوعات"
                >
                  <span className="text-[11px] text-emerald-800 font-bold block">إجمالي المسدد للحساب</span>
                  <span className="text-base font-black text-emerald-700 font-mono">
                    {totalPaidTransactions.toLocaleString()} <span className="text-xs">ج.م</span>
                  </span>
                </div>

                <div 
                  onClick={() => {
                    if (balanceDue > 0) {
                      handleOpenPayment({ category: 'سداد باقي حساب', amount: balanceDue });
                    } else {
                      setActiveTab('finance');
                    }
                  }}
                  className={`p-2.5 rounded-xl border transition cursor-pointer group relative ${
                    balanceDue > 0 
                      ? 'bg-amber-50/80 border-amber-200 hover:border-amber-400 hover:bg-amber-100/80 shadow-2xs' 
                      : 'bg-emerald-50/60 border-emerald-100 hover:border-emerald-300'
                  }`}
                  title={balanceDue > 0 ? "انقر لسداد باقي الحساب فوراً" : "الحساب خالص بالكامل"}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[11px] font-bold block ${balanceDue > 0 ? 'text-amber-900' : 'text-emerald-800'}`}>
                      المتبقي / الرصيد المستحق
                    </span>
                    {balanceDue > 0 && (
                      <span className="text-[10px] bg-amber-200/90 text-amber-950 font-black px-1.5 py-0.2 rounded group-hover:bg-amber-600 group-hover:text-white transition">
                        سداد ⚡
                      </span>
                    )}
                  </div>
                  <span className={`text-base font-black font-mono ${balanceDue > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                    {balanceDue.toLocaleString()} <span className="text-xs">ج.م</span>
                  </span>
                </div>

                <div 
                  onClick={() => setActiveTab('treatment')}
                  className="bg-indigo-50/60 p-2.5 rounded-xl border border-indigo-100 hover:border-indigo-300 transition cursor-pointer"
                  title="عرض خطط وجلسات العلاج"
                >
                  <span className="text-[11px] text-indigo-800 font-bold block">خطط ومراحل العلاج</span>
                  <span className="text-base font-black text-indigo-700">
                    {patientTreatmentPlans.length} خطة
                  </span>
                </div>

                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                  <span className="text-[11px] text-slate-600 font-bold block">الزيارات والروشتات</span>
                  <span className="text-base font-black text-slate-800">
                    {patientAppointments.length} زيارة / {patientPrescriptions.length} روشتة
                  </span>
                </div>
              </div>

              {/* Medical Alert Banner if any */}
              {((activePatient.chronicDiseases && activePatient.chronicDiseases.length > 0) ||
                (activePatient.allergies && activePatient.allergies.length > 0)) && (
                <div className="bg-amber-50/90 border border-amber-300 rounded-xl p-3 flex items-start gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-1 text-xs flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-amber-950">تنبيهات السجل الصحي والحساسية:</span>
                      <button
                        onClick={() => setIsMedicalModalOpen(true)}
                        className="text-indigo-700 hover:text-indigo-900 font-extrabold text-[11px] underline cursor-pointer"
                      >
                        تعديل السجل الطبي
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {activePatient.chronicDiseases?.map(d => (
                        <span key={d} className="bg-amber-200/80 text-amber-950 font-bold px-2 py-0.5 rounded text-[11px]">
                          {d}
                        </span>
                      ))}
                      {activePatient.allergies?.map(a => (
                        <span key={a} className="bg-rose-200 text-rose-950 font-bold px-2 py-0.5 rounded text-[11px]">
                          ⚠️ {a}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Sub Navigation Tabs */}
              <div className="flex items-center gap-1 border-b border-slate-200 pt-2 overflow-x-auto">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`pb-2.5 px-3 font-extrabold text-xs border-b-2 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                    activeTab === 'overview'
                      ? 'border-indigo-600 text-indigo-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Activity className="w-4 h-4" />
                  <span>نظرة شاملة وخريطة الأسنان</span>
                </button>

                <button
                  onClick={() => setActiveTab('medical')}
                  className={`pb-2.5 px-3 font-extrabold text-xs border-b-2 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                    activeTab === 'medical'
                      ? 'border-indigo-600 text-indigo-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <HeartPulse className="w-4 h-4" />
                  <span>السجل المرضي والحساسية</span>
                  {((activePatient.chronicDiseases?.length || 0) + (activePatient.allergies?.length || 0) > 0) && (
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('treatment')}
                  className={`pb-2.5 px-3 font-extrabold text-xs border-b-2 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                    activeTab === 'treatment'
                      ? 'border-indigo-600 text-indigo-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>خطط وجلسات العلاج</span>
                  {patientTreatmentPlans.length > 0 && (
                    <span className="bg-indigo-100 text-indigo-700 px-1.5 py-0.2 rounded-full text-[10px] font-black">
                      {patientTreatmentPlans.length}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('finance')}
                  className={`pb-2.5 px-3 font-extrabold text-xs border-b-2 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                    activeTab === 'finance'
                      ? 'border-indigo-600 text-indigo-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Receipt className="w-4 h-4" />
                  <span>الحركة المالية والمدفوعات</span>
                  {patientTransactions.length > 0 && (
                    <span className="bg-emerald-100 text-emerald-700 px-1.5 py-0.2 rounded-full text-[10px] font-black">
                      {patientTransactions.length}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('visits_rx')}
                  className={`pb-2.5 px-3 font-extrabold text-xs border-b-2 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                    activeTab === 'visits_rx'
                      ? 'border-indigo-600 text-indigo-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  <span>سجل الزيارات والروشتات</span>
                </button>
              </div>

            {/* Tab 1: Overview & Interactive Dental Chart */}
            {activeTab === 'overview' && (
              <div className="space-y-4">
                {/* Dental Chart Card */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-2">
                      <Stethoscope className="w-5 h-5 text-indigo-600" />
                      <div>
                        <h3 className="font-extrabold text-sm text-slate-900">خريطة الأسنان التفاعلية (Dental Chart)</h3>
                        <p className="text-[11px] text-slate-500 font-semibold">
                          انقر على أي سن لتحديد الحالة (سليم، حشو تجميلي، عصب، تسوس، طربوش، مخلوع)
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] font-bold flex-wrap">
                      <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-sky-500"></span> حشو</span>
                      <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-pink-500"></span> عصب</span>
                      <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-rose-500"></span> تسوس</span>
                      <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-purple-500"></span> طربوش</span>
                      <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-slate-800"></span> مخلوع</span>
                    </div>
                  </div>

                  {/* Upper Jaw */}
                  <div className="space-y-1.5 text-center">
                    <span className="text-[11px] font-extrabold text-slate-400 block">الفك العلوي (Upper Jaw - 1:16)</span>
                    <div className="flex justify-center gap-1 sm:gap-1.5 flex-wrap">
                      {upperTeeth.map(num => {
                        const toothData = activePatient.teethMap?.[num];
                        return (
                          <button
                            key={num}
                            onClick={() => setActiveToothModal(num)}
                            className={`w-8 h-12 sm:w-9 sm:h-14 rounded-lg border flex flex-col items-center justify-between p-1 transition shadow-2xs cursor-pointer hover:scale-105 ${getToothColor(
                              toothData?.condition
                            )}`}
                            title={`السن رقم ${num}: ${getToothLabel(toothData?.condition)}`}
                          >
                            <span className="text-[10px] font-mono font-black">{num}</span>
                            <span className="text-[8px] font-bold tracking-tighter truncate w-full text-center">
                              {getToothLabel(toothData?.condition)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-dashed border-slate-200"></div>

                  {/* Lower Jaw */}
                  <div className="space-y-1.5 text-center">
                    <span className="text-[11px] font-extrabold text-slate-400 block">الفك السفلي (Lower Jaw - 32:17)</span>
                    <div className="flex justify-center gap-1 sm:gap-1.5 flex-wrap">
                      {lowerTeeth.map(num => {
                        const toothData = activePatient.teethMap?.[num];
                        return (
                          <button
                            key={num}
                            onClick={() => setActiveToothModal(num)}
                            className={`w-8 h-12 sm:w-9 sm:h-14 rounded-lg border flex flex-col items-center justify-between p-1 transition shadow-2xs cursor-pointer hover:scale-105 ${getToothColor(
                              toothData?.condition
                            )}`}
                            title={`السن رقم ${num}: ${getToothLabel(toothData?.condition)}`}
                          >
                            <span className="text-[10px] font-mono font-black">{num}</span>
                            <span className="text-[8px] font-bold tracking-tighter truncate w-full text-center">
                              {getToothLabel(toothData?.condition)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Quick Snapshot Split: Recent Financial Movement & Active Treatment Plan */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Active Treatment Plan Summary */}
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-3">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                      <h4 className="font-extrabold text-xs text-slate-900 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-indigo-600" />
                        <span>خطة العلاج النشطة</span>
                      </h4>
                      <button
                        onClick={() => setActiveTab('treatment')}
                        className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        عرض الكل ({patientTreatmentPlans.length})
                      </button>
                    </div>

                    {patientTreatmentPlans.length > 0 ? (
                      <div className="space-y-2">
                        <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100 space-y-2">
                          <div className="flex justify-between items-start">
                            <span className="font-black text-xs text-indigo-950">
                              {patientTreatmentPlans[0].title}
                            </span>
                            <span className="bg-indigo-600 text-white font-bold text-[10px] px-2 py-0.5 rounded-md">
                              {patientTreatmentPlans[0].status === 'active' ? 'قيد التنفيذ' : 'مكتملة'}
                            </span>
                          </div>

                          <div className="flex justify-between text-[11px] text-slate-600 font-semibold">
                            <span>عدد المراحل: {patientTreatmentPlans[0].steps.length}</span>
                            <span className="font-bold text-emerald-700">
                              التكلفة التقديرية: {patientTreatmentPlans[0].totalEstimatedCost?.toLocaleString()} ج.م
                            </span>
                          </div>

                          {/* Progress bar */}
                          {patientTreatmentPlans[0].steps.length > 0 && (
                            <div className="space-y-1">
                              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                                <div
                                  className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                                  style={{
                                    width: `${Math.round(
                                      (patientTreatmentPlans[0].steps.filter(s => s.status === 'completed').length /
                                        patientTreatmentPlans[0].steps.length) *
                                        100
                                    )}%`
                                  }}
                                ></div>
                              </div>
                              <div className="text-[10px] text-slate-500 text-left font-bold font-mono">
                                {patientTreatmentPlans[0].steps.filter(s => s.status === 'completed').length} من{' '}
                                {patientTreatmentPlans[0].steps.length} مرحلة مكتملة
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="p-5 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200 space-y-2">
                        <p>لا توجد خطة علاج مسجلة لهذا المريض حالياً.</p>
                        <button
                          onClick={() => {
                            setEditingTreatmentPlan(null);
                            setIsTreatmentModalOpen(true);
                          }}
                          className="px-3 py-1.5 bg-indigo-600 text-white font-bold rounded-lg text-xs cursor-pointer shadow-xs hover:bg-indigo-700 transition"
                        >
                          + إنشاء خطة علاج جديدة
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Recent Financial Movements */}
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-3">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                      <h4 className="font-extrabold text-xs text-slate-900 flex items-center gap-1.5">
                        <Receipt className="w-4 h-4 text-emerald-600" />
                        <span>آخر الحركات المالية والمدفوعات</span>
                      </h4>
                      <button
                        onClick={() => setActiveTab('finance')}
                        className="text-[11px] font-bold text-emerald-600 hover:text-emerald-800 cursor-pointer"
                      >
                        كشف الحساب الكامل
                      </button>
                    </div>

                    {patientTransactions.length > 0 ? (
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {patientTransactions.slice(0, 3).map(tx => (
                          <div
                            key={tx.id}
                            className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs hover:bg-white hover:border-slate-200 transition"
                          >
                            <div className="space-y-0.5">
                              <span className="font-extrabold text-slate-900 block">{tx.category}</span>
                              <span className="text-[11px] text-slate-500 font-medium font-mono">
                                {formatDateDMY(tx.date)} - {tx.paymentMethod || 'نقدي'}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-black text-emerald-700 font-mono">
                                +{tx.amount.toLocaleString()} ج.م
                              </span>
                              <button
                                onClick={() => setReceiptTransaction(tx)}
                                className="text-slate-400 hover:text-indigo-600 p-1 cursor-pointer"
                                title="عرض وطباعة السند"
                              >
                                <Printer className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-5 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200 space-y-2">
                        <p>لم يتم تسجيل أي مدفوعات نقدية للمريض بعد.</p>
                        <button
                          onClick={() => setIsPaymentModalOpen(true)}
                          className="px-3 py-1.5 bg-emerald-600 text-white font-bold rounded-lg text-xs cursor-pointer shadow-xs hover:bg-emerald-700 transition"
                        >
                          + تسجيل حركة مالية أولى
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Medical Record & Chronic Conditions & Allergies */}
            {activeTab === 'medical' && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-5">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <HeartPulse className="w-5 h-5 text-amber-600" />
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-900">
                        السجل المرضي والأمراض المزمنة والتاريخ الطبي
                      </h3>
                      <p className="text-[11px] text-slate-500 font-semibold">
                        توثيق دقيق للأمراض المزمنة، الحساسية الدوائية، وفصيلة الدم لتفادي التداخلات العلاجية
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setIsMedicalModalOpen(true)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>تعديل السجل الطبي</span>
                  </button>
                </div>

                {/* Grid of Medical Health Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Chronic Diseases */}
                  <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-amber-950 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        <span>الأمراض المزمنة المسجلة:</span>
                      </span>
                      <span className="text-[11px] font-black text-amber-800 bg-amber-200/80 px-2 py-0.5 rounded-md">
                        {activePatient.chronicDiseases?.length || 0} حالة
                      </span>
                    </div>

                    {activePatient.chronicDiseases && activePatient.chronicDiseases.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {activePatient.chronicDiseases.map(d => (
                          <span
                            key={d}
                            className="bg-white border border-amber-300 text-amber-950 font-bold px-3 py-1 rounded-xl text-xs shadow-2xs"
                          >
                            {d}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 font-medium py-3 text-center bg-white/60 rounded-xl border border-amber-200/50">
                        لا توجد أمراض مزمنة مسجلة للمريض.
                      </p>
                    )}
                  </div>

                  {/* Allergies */}
                  <div className="bg-rose-50/70 p-4 rounded-2xl border border-rose-200/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-rose-950 flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 text-rose-600" />
                        <span>الحساسية تجاه الأدوية والمواد:</span>
                      </span>
                      <span className="text-[11px] font-black text-rose-800 bg-rose-200/80 px-2 py-0.5 rounded-md">
                        {activePatient.allergies?.length || 0} حساسية
                      </span>
                    </div>

                    {activePatient.allergies && activePatient.allergies.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {activePatient.allergies.map(a => (
                          <span
                            key={a}
                            className="bg-white border border-rose-300 text-rose-950 font-bold px-3 py-1 rounded-xl text-xs shadow-2xs flex items-center gap-1"
                          >
                            <span>⚠️</span>
                            <span>{a}</span>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 font-medium py-3 text-center bg-white/60 rounded-xl border border-rose-200/50">
                        لا توجد أي حساسية دوائية مسجلة.
                      </p>
                    )}
                  </div>
                </div>

                {/* Additional Clinical Notes */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <span className="font-extrabold text-xs text-slate-900 block flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-sky-600" />
                    <span>ملاحظات وتوصيات طبية وجراحية خاصة:</span>
                  </span>
                  <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 leading-relaxed min-h-[70px]">
                    {activePatient.medicalHistoryNotes || 'لا توجد ملاحظات جراحية خاصة مسجلة حتى الآن.'}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Treatment Plans & Step-by-Step Roadmap */}
            {activeTab === 'treatment' && (
              <div className="space-y-4">
                {/* Header Action */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-indigo-600" />
                      <div>
                        <h3 className="font-extrabold text-sm text-slate-900">
                          خطط العلاج وجلسات المتابعة والمراحل
                        </h3>
                        <p className="text-[11px] text-slate-500 font-semibold">
                          جدولة مراحل العلاج، تقدير التكاليف، وحجز المواعيد للجلسات بضغطة واحدة
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setEditingTreatmentPlan(null);
                        setIsTreatmentModalOpen(true);
                      }}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>+ إنشاء خطة علاج جديدة</span>
                    </button>
                  </div>

                  {/* List of Treatment Plans */}
                  {patientTreatmentPlans.length === 0 ? (
                    <div className="p-10 text-center space-y-3 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                      <div className="w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 mx-auto flex items-center justify-center">
                        <Sparkles className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-sm text-slate-800">لا توجد خطط علاج مسجلة</h4>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">
                          قم بإنشاء خطة علاج جديدة لتحديد الإجراءات المطلوبة ومتابعة خطوات تنفيذها.
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setEditingTreatmentPlan(null);
                          setIsTreatmentModalOpen(true);
                        }}
                        className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-xl text-xs cursor-pointer shadow-md hover:bg-indigo-700 transition inline-flex items-center gap-1"
                      >
                        <Plus className="w-4 h-4" />
                        <span>إنشاء خطة علاج للمريض</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {patientTreatmentPlans.map(plan => {
                        const completedCount = plan.steps.filter(s => s.status === 'completed').length;
                        const progressPct =
                          plan.steps.length > 0 ? Math.round((completedCount / plan.steps.length) * 100) : 0;

                        return (
                          <div
                            key={plan.id}
                            className="bg-slate-50/70 rounded-2xl border border-slate-200 p-4 space-y-4"
                          >
                            {/* Plan Header */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <h4 className="font-black text-sm text-slate-900">{plan.title}</h4>
                                  <span
                                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                                      plan.status === 'completed'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-indigo-100 text-indigo-800'
                                    }`}
                                  >
                                    {plan.status === 'completed' ? 'خطة مكتملة ✅' : 'خطة نشطة قيد التنفيذ'}
                                  </span>
                                </div>
                                <div className="flex items-center gap-3 text-xs text-slate-500 font-semibold">
                                  <span>تاريخ الإنشاء: {formatDateDMY(plan.createdDate)}</span>
                                  {plan.doctorName && <span>• الطبيب: {plan.doctorName}</span>}
                                  <span className="font-bold text-emerald-700">
                                    • التكلفة التقديرية: {(plan.totalEstimatedCost || 0).toLocaleString()} ج.م
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 flex-wrap">
                                <button
                                  onClick={() => handleOpenPayment({ 
                                    category: 'سداد باقي حساب', 
                                    amount: plan.totalEstimatedCost ? Math.min(plan.totalEstimatedCost, balanceDue > 0 ? balanceDue : plan.totalEstimatedCost) : undefined 
                                  })}
                                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-black rounded-lg transition cursor-pointer flex items-center gap-1 shadow-2xs"
                                  title="سداد باقي تكلفة هذه الخطة أو دفعة منها"
                                >
                                  <Sparkles className="w-3.5 h-3.5" />
                                  <span>سداد باقي الخطة ⚡</span>
                                </button>

                                <button
                                  onClick={() => {
                                    setEditingTreatmentPlan(plan);
                                    setIsTreatmentModalOpen(true);
                                  }}
                                  className="px-3 py-1.5 bg-white border border-slate-200 hover:border-indigo-300 text-slate-700 text-xs font-bold rounded-lg transition cursor-pointer flex items-center gap-1 shadow-2xs"
                                >
                                  <Edit className="w-3.5 h-3.5 text-indigo-600" />
                                  <span>تعديل الخطة</span>
                                </button>
                                <button
                                  onClick={() => deleteTreatmentPlan(plan.id)}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                                  title="حذف الخطة"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            {/* Plan Progress */}
                            <div className="space-y-1.5 bg-white p-3 rounded-xl border border-slate-200">
                              <div className="flex justify-between items-center text-xs font-bold">
                                <span className="text-slate-700">نسبة إنجاز الخطة:</span>
                                <span className="text-indigo-700 font-black font-mono">
                                  {completedCount} من {plan.steps.length} جلسة ({progressPct}%)
                                </span>
                              </div>
                              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                                <div
                                  className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                                  style={{ width: `${progressPct}%` }}
                                ></div>
                              </div>
                            </div>

                            {/* Steps Table / List */}
                            <div className="space-y-2">
                              <span className="font-extrabold text-xs text-slate-800 block">
                                جدول مراحل وجلسات الخطة:
                              </span>
                              <div className="space-y-2">
                                {plan.steps.map((st, idx) => (
                                  <div
                                    key={st.id}
                                    className="p-3 bg-white rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs"
                                  >
                                    <div className="flex items-center gap-3">
                                      <span className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-900 font-black text-xs flex items-center justify-center shrink-0">
                                        {idx + 1}
                                      </span>
                                      <div className="space-y-0.5">
                                        <div className="flex items-center gap-2">
                                          <span className="font-extrabold text-slate-900 text-xs">
                                            {st.procedure}
                                          </span>
                                          {st.toothNumber && (
                                            <span className="bg-sky-100 text-sky-800 font-bold text-[10px] px-2 py-0.5 rounded">
                                              سن #{st.toothNumber}
                                            </span>
                                          )}
                                        </div>
                                        {st.notes && (
                                          <p className="text-[11px] text-slate-500 font-medium">{st.notes}</p>
                                        )}
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-3 self-end sm:self-center">
                                      <span className="font-black text-slate-800 font-mono">
                                        {st.estimatedCost ? `${st.estimatedCost} ج.م` : '-'}
                                      </span>

                                      <span
                                        className={`text-[10px] font-black px-2 py-1 rounded-lg ${
                                          st.status === 'completed'
                                            ? 'bg-emerald-100 text-emerald-800'
                                            : st.status === 'in_progress'
                                            ? 'bg-amber-100 text-amber-800'
                                            : st.status === 'cancelled'
                                            ? 'bg-rose-100 text-rose-800'
                                            : 'bg-slate-100 text-slate-700'
                                        }`}
                                      >
                                        {st.status === 'completed'
                                          ? 'اكتملت ✅'
                                          : st.status === 'in_progress'
                                          ? 'قيد التنفيذ'
                                          : st.status === 'cancelled'
                                          ? 'ملغاة'
                                          : 'مخططة'}
                                      </span>

                                      {/* Quick Book Button for this specific step */}
                                      <button
                                        onClick={() =>
                                          onOpenBookingForPatient(
                                            activePatient,
                                            `${st.procedure}${st.toothNumber ? ` (سن #${st.toothNumber})` : ''}`
                                          )
                                        }
                                        className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold rounded-lg transition cursor-pointer flex items-center gap-1 border border-indigo-200"
                                        title="حجز موعد في الجدول لهذه الجلسة"
                                      >
                                        <Calendar className="w-3.5 h-3.5" />
                                        <span>حجز موعد</span>
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Plan General Notes */}
                            {plan.notes && (
                              <div className="p-2.5 bg-indigo-50/50 rounded-xl border border-indigo-100 text-xs text-indigo-950">
                                <span className="font-bold">ملاحظات الطبيب: </span>
                                <span>{plan.notes}</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tab 4: Financial Ledger & Patient Payments */}
            {activeTab === 'finance' && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Receipt className="w-5 h-5 text-emerald-600" />
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-900">
                        كشف الحساب وسجل الحركات المالية للمريض
                      </h3>
                      <p className="text-[11px] text-slate-500 font-semibold">
                        سجل الحركات النقدية، حركات سداد الباقي، سندات القبض، ومتابعة الرصيد المتبقي
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {balanceDue > 0 && (
                      <button
                        onClick={() => handleOpenPayment({ category: 'سداد باقي حساب', amount: balanceDue })}
                        className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs font-black rounded-xl transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                        title="تسجيل حركة سداد فوري لكامل الرصيد المتبقي على المريض"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-100 animate-pulse" />
                        <span>⚡ سداد باقي الحساب ({balanceDue.toLocaleString()} ج.م)</span>
                      </button>
                    )}

                    <button
                      onClick={() => handleOpenPayment()}
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold rounded-xl transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>+ إضافة حركة نقدية / سداد دفعة</span>
                    </button>
                  </div>
                </div>

                {/* Remaining Balance Urgent Action Banner */}
                {balanceDue > 0 ? (
                  <div className="p-4 bg-gradient-to-r from-amber-50 to-amber-100/70 border border-amber-300/80 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-2xs">
                    <div className="flex items-start sm:items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-amber-200/80 text-amber-900 flex items-center justify-center shrink-0 border border-amber-300">
                        <AlertCircle className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-black text-xs sm:text-sm text-amber-950">
                            يوجد رصيد متبقي مستحق على المريض:
                          </span>
                          <span className="font-mono font-black text-base text-amber-800 bg-white/80 px-2 py-0.5 rounded-lg border border-amber-200">
                            {balanceDue.toLocaleString()} ج.م
                          </span>
                        </div>
                        <p className="text-[11px] text-amber-800/90 font-semibold mt-0.5">
                          يمكنك تسوية وسداد حركة الباقي الآن بنقرة واحدة وإصدار إيصال وسند قبض رسمي فوري.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap self-end md:self-center">
                      <button
                        onClick={() => handleOpenPayment({ category: 'سداد باقي حساب', amount: balanceDue })}
                        className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-black rounded-xl shadow-xs transition flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>سداد كامل الباقي ({balanceDue.toLocaleString()} ج.م)</span>
                      </button>

                      {balanceDue >= 400 && (
                        <button
                          onClick={() => handleOpenPayment({ category: 'سداد باقي حساب', amount: Math.round(balanceDue / 2) })}
                          className="px-3 py-1.5 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold rounded-xl transition cursor-pointer"
                        >
                          سداد نصف الباقي ({Math.round(balanceDue / 2).toLocaleString()} ج.م)
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-emerald-900 text-xs font-bold">
                    <span className="text-base">✅</span>
                    <span>الحساب خالص بالكامل — لا توجد أي مديونيات أو بواقي حساب مسجلة على هذا المريض.</span>
                  </div>
                )}

                {/* Financial Ledger Metric Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-1">
                    <span className="text-xs font-bold text-emerald-800 block">إجمالي المقبوضات والمسدد</span>
                    <span className="text-xl font-black text-emerald-700 font-mono">
                      {totalPaidTransactions.toLocaleString()} <span className="text-xs font-bold">ج.م</span>
                    </span>
                    <p className="text-[10px] text-emerald-700 font-medium">
                      من خلال {patientTransactions.length} حركة تحصيل
                    </p>
                  </div>

                  <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-200 space-y-1">
                    <span className="text-xs font-bold text-indigo-800 block">تكلفة خطط العلاج التقديرية</span>
                    <span className="text-xl font-black text-indigo-700 font-mono">
                      {totalTreatmentPlanEstimated.toLocaleString()} <span className="text-xs font-bold">ج.م</span>
                    </span>
                    <p className="text-[10px] text-indigo-700 font-medium">
                      إجمالي تكاليف جميع الجلسات المعتمدة
                    </p>
                  </div>

                  <div 
                    onClick={() => balanceDue > 0 && handleOpenPayment({ category: 'سداد باقي حساب', amount: balanceDue })}
                    className={`p-4 rounded-2xl border space-y-1 transition ${
                      balanceDue > 0 
                        ? 'bg-amber-50 border-amber-200 hover:border-amber-400 hover:bg-amber-100/60 cursor-pointer shadow-2xs group' 
                        : 'bg-emerald-50 border-emerald-200'
                    }`}
                    title={balanceDue > 0 ? "انقر لسداد باقي الحساب فوراً" : "الحساب خالص"}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold block ${balanceDue > 0 ? 'text-amber-800' : 'text-emerald-800'}`}>
                        الرصيد المتبقي المستحق
                      </span>
                      {balanceDue > 0 && (
                        <span className="text-[10px] bg-amber-200 text-amber-950 font-black px-1.5 py-0.5 rounded group-hover:bg-amber-600 group-hover:text-white transition">
                          سداد ⚡
                        </span>
                      )}
                    </div>
                    <span className={`text-xl font-black font-mono ${balanceDue > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                      {balanceDue.toLocaleString()} <span className="text-xs font-bold">ج.م</span>
                    </span>
                    <p className={`text-[10px] font-medium ${balanceDue > 0 ? 'text-amber-800' : 'text-emerald-700'}`}>
                      {balanceDue === 0 ? 'الحساب خالص بالكامل ✅' : 'متبقي على المريض سداده'}
                    </p>
                  </div>
                </div>

                {/* Transactions Ledger Table Header & Date Filter */}
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <span className="font-extrabold text-xs text-slate-900">
                      جدول الحركات المالية وسجل السداد الصادر للمريض:
                    </span>

                    {/* Filter controls: Types (All, Remaining Settlements) & Date */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Movement Type Filter */}
                      <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
                        <button
                          type="button"
                          onClick={() => setTransactionTypeFilter('ALL')}
                          className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                            transactionTypeFilter === 'ALL'
                              ? 'bg-white shadow-2xs text-slate-900 font-extrabold'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          كافة الحركات
                        </button>
                        <button
                          type="button"
                          onClick={() => setTransactionTypeFilter('REMAINING_SETTLEMENT')}
                          className={`px-2.5 py-1 rounded-lg transition cursor-pointer flex items-center gap-1 ${
                            transactionTypeFilter === 'REMAINING_SETTLEMENT'
                              ? 'bg-amber-600 text-white font-extrabold'
                              : 'text-slate-600 hover:text-amber-800'
                          }`}
                        >
                          <span>⚡ حركات سداد الباقي</span>
                        </button>
                      </div>

                      {/* Date Filter */}
                      <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
                        <button
                          type="button"
                          onClick={() => setFinanceDateFilter('ALL')}
                          className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                            financeDateFilter === 'ALL'
                              ? 'bg-white shadow-2xs text-slate-900 font-extrabold'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          كافة التواريخ
                        </button>
                        <button
                          type="button"
                          onClick={() => setFinanceDateFilter('SELECTED_DAY')}
                          className={`px-2.5 py-1 rounded-lg transition cursor-pointer flex items-center gap-1 ${
                            financeDateFilter === 'SELECTED_DAY'
                              ? 'bg-indigo-600 text-white font-extrabold'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <Calendar className="w-3 h-3" />
                          <span>يوم: {formatDateDMY(selectedDate)}</span>
                        </button>
                      </div>

                      {financeDateFilter === 'SELECTED_DAY' && (
                        <div className="relative flex items-center gap-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-2 py-1 rounded-lg text-xs font-bold text-indigo-900 cursor-pointer">
                          <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                          <span>تغيير اليوم</span>
                          <input
                            type="date"
                            value={selectedDate}
                            onChange={e => {
                              if (e.target.value) setSelectedDate(e.target.value);
                            }}
                            className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                            title="اختر اليوم المالي"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {(() => {
                    let displayedTransactions = financeDateFilter === 'SELECTED_DAY'
                      ? patientTransactions.filter(t => t.date === selectedDate)
                      : patientTransactions;

                    if (transactionTypeFilter === 'REMAINING_SETTLEMENT') {
                      displayedTransactions = displayedTransactions.filter(
                        t =>
                          t.category === 'سداد باقي حساب' ||
                          t.category === 'دفعة خطة علاج' ||
                          t.description.includes('باقي') ||
                          t.description.includes('سداد باقي')
                      );
                    }

                    if (displayedTransactions.length === 0) {
                      return (
                        <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2">
                          <p>
                            {transactionTypeFilter === 'REMAINING_SETTLEMENT'
                              ? 'لا توجد حركات سداد باقي حساب مسجلة لهذا المريض بعد.'
                              : financeDateFilter === 'SELECTED_DAY'
                              ? `لا توجد حركات مالية مسجلة للمريض بتاريخ (${formatDateDMY(selectedDate)}).`
                              : 'لم تسجل أي حركة مالية أو سداد لهذا المريض حتى الآن.'}
                          </p>
                          <button
                            onClick={() => handleOpenPayment({ category: 'سداد باقي حساب', amount: balanceDue > 0 ? balanceDue : undefined })}
                            className="px-4 py-2 bg-emerald-600 text-white font-bold rounded-xl text-xs cursor-pointer hover:bg-emerald-700 transition inline-flex items-center gap-1.5"
                          >
                            <Sparkles className="w-4 h-4 text-amber-200" />
                            <span>{balanceDue > 0 ? `سداد باقي الحساب (${balanceDue.toLocaleString()} ج.م)` : 'تسجيل سداد جديد للمريض'}</span>
                          </button>
                        </div>
                      );
                    }

                    return (
                      <div className="border border-slate-200 rounded-2xl overflow-hidden">
                        <div className="overflow-x-auto">
                          <table className="w-full text-right text-xs">
                            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                              <tr>
                                <th className="p-3">رقم السند</th>
                                <th className="p-3">التاريخ والوقت</th>
                                <th className="p-3">البند / التصنيف</th>
                                <th className="p-3">البيان والوصف</th>
                                <th className="p-3">المبلغ المسدد</th>
                                <th className="p-3">طريقة الدفع</th>
                                <th className="p-3">المسؤول</th>
                                <th className="p-3 text-center">الإجراءات</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-semibold">
                              {displayedTransactions.map(tx => {
                                const isRemainingSettlement =
                                  tx.category === 'سداد باقي حساب' ||
                                  tx.category === 'دفعة خطة علاج' ||
                                  tx.description.includes('باقي') ||
                                  tx.description.includes('سداد باقي');

                                return (
                                  <tr key={tx.id} className={`transition ${isRemainingSettlement ? 'bg-amber-50/40 hover:bg-amber-50/70' : 'hover:bg-slate-50/80'}`}>
                                    <td className="p-3 font-mono font-bold text-slate-700">{tx.id}</td>
                                    <td className="p-3 font-mono text-slate-600">
                                      {formatDateDMY(tx.date)} {tx.time && `- ${tx.time}`}
                                    </td>
                                    <td className="p-3">
                                      {isRemainingSettlement ? (
                                        <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-900 border border-amber-300 font-black text-[11px] px-2 py-0.5 rounded-lg shadow-2xs">
                                          <Sparkles className="w-3 h-3 text-amber-600" />
                                          <span>سداد باقي حساب</span>
                                        </span>
                                      ) : (
                                        <span className="font-extrabold text-slate-900">{tx.category}</span>
                                      )}
                                    </td>
                                    <td className="p-3 text-slate-600 max-w-xs truncate">{tx.description}</td>
                                    <td className="p-3 font-black text-emerald-700 font-mono text-sm">
                                      +{tx.amount.toLocaleString()} ج.م
                                    </td>
                                    <td className="p-3">
                                      <span className="bg-slate-100 text-slate-800 font-bold text-[10px] px-2 py-0.5 rounded">
                                        {tx.paymentMethod || 'نقدي'}
                                      </span>
                                    </td>
                                    <td className="p-3 text-slate-500 text-[11px]">{tx.createdBy || '-'}</td>
                                    <td className="p-3 text-center">
                                      <div className="flex items-center justify-center gap-1">
                                        <button
                                          onClick={() => setReceiptTransaction(tx)}
                                          className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition cursor-pointer"
                                          title="طباعة إيصال سداد رسمي"
                                        >
                                          <Printer className="w-4 h-4" />
                                        </button>
                                        {(currentUser?.role === 'admin' || currentUser?.role === 'super_admin') && (
                                          <button
                                            onClick={() => deleteTransaction(tx.id)}
                                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                                            title="حذف الحركة المالية (أدمن فقط)"
                                          >
                                            <Trash2 className="w-4 h-4" />
                                          </button>
                                        )}
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}

            {/* Tab 5: Visits History & Prescriptions */}
            {activeTab === 'visits_rx' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Visits History */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                    <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-indigo-600" />
                      <span>سجل المواعيد والزيارات ({patientAppointments.length})</span>
                    </h3>
                    <button
                      onClick={() => onOpenBookingForPatient(activePatient)}
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                    >
                      + حجز موعد جديد
                    </button>
                  </div>

                  <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                    {patientAppointments.length > 0 ? (
                      patientAppointments.map(a => (
                        <div
                          key={a.id}
                          className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5 text-xs"
                        >
                          <div className="flex justify-between items-start">
                            <span className="font-extrabold text-slate-900">{a.procedureType}</span>
                            <span className="font-mono text-indigo-700 font-black bg-indigo-50 px-2 py-0.5 rounded">
                              {a.timeSlot}
                            </span>
                          </div>
                          <div className="flex justify-between text-[11px] text-slate-500">
                            <span>التاريخ: {formatDateDMY(a.date)}</span>
                            <span>العيادة: {a.clinicRoom}</span>
                          </div>
                          {a.doctorName && (
                            <div className="text-[11px] text-slate-600 font-semibold">
                              الطبيب: {a.doctorName}
                            </div>
                          )}
                          {a.notes && (
                            <p className="text-[11px] text-slate-500 bg-white p-2 rounded border border-slate-100">
                              {a.notes}
                            </p>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="text-xs text-slate-400 py-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                        لا توجد زيارات مسجلة لهذا المريض
                      </div>
                    )}
                  </div>
                </div>

                {/* Prescriptions History */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                    <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                      <Pill className="w-4 h-4 text-emerald-600" />
                      <span>الروشتات الطبية الصادرة ({patientPrescriptions.length})</span>
                    </h3>
                    <button
                      onClick={() => onOpenPrescriptionForPatient(activePatient)}
                      className="text-xs font-bold text-emerald-600 hover:text-emerald-800 cursor-pointer"
                    >
                      + كتابة روشتة جديدة
                    </button>
                  </div>

                  <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                    {patientPrescriptions.length > 0 ? (
                      patientPrescriptions.map(rx => (
                        <div
                          key={rx.id}
                          className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-200/80 space-y-2 text-xs"
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-slate-900">تشخيص: {rx.diagnosis}</span>
                            <span className="text-[10px] font-mono font-bold text-slate-500 bg-white px-2 py-0.5 rounded border">
                              {formatDateDMY(rx.date)}
                            </span>
                          </div>

                          <div className="space-y-1 bg-white p-2.5 rounded-lg border border-slate-200">
                            {rx.items.map((m, i) => (
                              <div key={i} className="flex justify-between text-[11px]">
                                <span className="font-bold text-indigo-900">{m.medicineName}</span>
                                <span className="text-slate-600">{m.dosage} ({m.duration})</span>
                              </div>
                            ))}
                          </div>

                          <div className="flex justify-between text-[10px] text-slate-500">
                            <span>الطبيب: {rx.doctorName}</span>
                            <button
                              onClick={() => onOpenPrescriptionForPatient(activePatient)}
                              className="text-indigo-600 font-bold hover:underline cursor-pointer"
                            >
                              عرض وطباعة
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-xs text-slate-400 py-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                        لم يتم إصدار روشتة طبية لهذا المريض بعد
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-24 bg-white rounded-2xl border border-slate-200 shadow-xs text-slate-400 text-sm font-bold space-y-3">
            <Users className="w-12 h-12 mx-auto text-slate-300" />
            <p>اختر مريضاً من القائمة الجانبية أو أضف مريضاً جديداً لفتح الملف الطبي الرقمي</p>
          </div>
        )}
          </div>
        </div>
      )}

      {/* Tooth Status Edit Modal */}
      {activeToothModal !== null && activePatient && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-4 shadow-xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-extrabold text-sm text-slate-900">
                تحديث حالة السن رقم ({activeToothModal})
              </h3>
              <button
                onClick={() => setActiveToothModal(null)}
                className="text-slate-400 hover:text-slate-700 font-bold p-1 rounded hover:bg-slate-100 transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              <button
                onClick={() => handleUpdateToothCondition(activeToothModal, 'healthy')}
                className="p-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 transition cursor-pointer"
              >
                سليم (Healthy)
              </button>
              <button
                onClick={() => handleUpdateToothCondition(activeToothModal, 'filled')}
                className="p-2.5 rounded-lg bg-sky-500 hover:bg-sky-600 text-white transition cursor-pointer"
              >
                حشو تجميلي
              </button>
              <button
                onClick={() => handleUpdateToothCondition(activeToothModal, 'root_canal')}
                className="p-2.5 rounded-lg bg-pink-500 hover:bg-pink-600 text-white transition cursor-pointer"
              >
                حشو عصب
              </button>
              <button
                onClick={() => handleUpdateToothCondition(activeToothModal, 'caries')}
                className="p-2.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white transition cursor-pointer"
              >
                تسوس
              </button>
              <button
                onClick={() => handleUpdateToothCondition(activeToothModal, 'crowned')}
                className="p-2.5 rounded-lg bg-purple-500 hover:bg-purple-600 text-white transition cursor-pointer"
              >
                طربوش / زيركون
              </button>
              <button
                onClick={() => handleUpdateToothCondition(activeToothModal, 'extracted')}
                className="p-2.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white transition cursor-pointer"
              >
                مخلوع
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Medical History Modal */}
      {activePatient && (
        <PatientMedicalHistoryModal
          isOpen={isMedicalModalOpen}
          onClose={() => setIsMedicalModalOpen(false)}
          patient={activePatient}
          onSave={updated => {
            editPatient(activePatient.id, updated);
          }}
        />
      )}

      {/* Treatment Plan Modal */}
      {activePatient && (
        <PatientTreatmentPlanModal
          isOpen={isTreatmentModalOpen}
          onClose={() => {
            setIsTreatmentModalOpen(false);
            setEditingTreatmentPlan(null);
          }}
          patient={activePatient}
          existingPlan={editingTreatmentPlan}
        />
      )}

      {/* Patient Direct Payment Modal */}
      {activePatient && (
        <PatientPaymentModal
          isOpen={isPaymentModalOpen}
          onClose={() => {
            setIsPaymentModalOpen(false);
            setPaymentModalConfig({});
          }}
          patient={activePatient}
          initialCategory={paymentModalConfig.category}
          initialAmount={paymentModalConfig.amount}
        />
      )}

      {/* Transaction Receipt Print Modal */}
      {receiptTransaction && (
        <TransactionReceiptModal
          isOpen={receiptTransaction !== null}
          onClose={() => setReceiptTransaction(null)}
          transaction={receiptTransaction}
          patient={activePatient}
        />
      )}

      {/* Delete Patient Confirmation Modal (Admin Only) */}
      {patientToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-rose-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-black text-lg text-slate-900">حذف ملف المريض نهائياً</h3>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">
                  هل أنت متأكد من رغبتك في حذف ملف المريض <span className="font-black text-rose-700">{patientToDelete.name}</span> (كود المريض:{' '}
                  <code className="font-mono bg-slate-100 px-1 rounded">{patientToDelete.code}</code>)؟
                </p>
              </div>
            </div>

            <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-800 font-bold space-y-1">
              <div>⚠️ تنبيه هام: سيتم مسح ملف المريض بالكامل من النظام.</div>
              <div className="text-[11px] text-rose-700 font-normal">هذا الإجراء متاح فقط لمدير النظام (Admin).</div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setPatientToDelete(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg transition cursor-pointer"
              >
                تراجع وإلغاء
              </button>
              <button
                onClick={() => {
                  deletePatient(patientToDelete.id);
                  setPatientToDelete(null);
                  if (activePatient?.id === patientToDelete.id) {
                    const remaining = patients.filter(p => p.id !== patientToDelete.id);
                    setActivePatient(remaining[0] || null);
                  }
                }}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-black text-xs rounded-lg shadow-md transition flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>نعم، حذف ملف المريض</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
