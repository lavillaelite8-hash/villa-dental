import React, { useState, useMemo } from 'react';
import { useClinic } from '../context/ClinicContext';
import { Patient, Transaction } from '../types';
import { formatDateDMY } from '../utils/dateFormatter';
import { TODAY_DATE } from '../mockData';
import { PatientPaymentModal } from './PatientPaymentModal';
import {
  CircleDollarSign,
  TrendingUp,
  TrendingDown,
  Plus,
  Printer,
  Calendar,
  Filter,
  Search,
  CheckCircle2,
  Receipt,
  Download,
  Building2,
  Trash2,
  Eraser,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
  Scale,
  UserCheck,
  AlertCircle,
  Clock,
  Sparkles,
  User,
  ArrowUpRight,
  FileSpreadsheet,
  Check,
  Percent
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

interface FinanceViewProps {
  onOpenNewTransaction: () => void;
  onNavigateToPatient?: (patientId: string) => void;
}

export const FinanceView: React.FC<FinanceViewProps> = ({
  onOpenNewTransaction,
  onNavigateToPatient
}) => {
  const {
    transactions,
    deleteTransaction,
    clearTransactions,
    selectedDate,
    setSelectedDate,
    users,
    patients,
    treatmentPlans,
    showToast,
    currentUser
  } = useClinic();

  const [activeFinanceTab, setActiveFinanceTab] = useState<'transactions' | 'debts'>('transactions');
  const [timeframe, setTimeframe] = useState<'day' | 'month' | 'all'>('day');
  const [filterType, setFilterType] = useState<'ALL' | 'income' | 'expense' | 'remaining_settlement'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Debts Tab state
  const [debtSearchQuery, setDebtSearchQuery] = useState('');
  const [debtFilter, setDebtFilter] = useState<'ALL_DEBTS' | 'HIGH_DEBTS' | 'SETTLED'>('ALL_DEBTS');
  const [patientForSettlement, setPatientForSettlement] = useState<Patient | null>(null);

  const currentMonthPrefix = selectedDate.substring(0, 7);

  const navigateDate = (days: number) => {
    try {
      const current = new Date(selectedDate);
      if (isNaN(current.getTime())) return;
      current.setDate(current.getDate() + days);
      const year = current.getFullYear();
      const month = String(current.getMonth() + 1).padStart(2, '0');
      const day = String(current.getDate()).padStart(2, '0');
      setSelectedDate(`${year}-${month}-${day}`);
    } catch {
      // fallback
    }
  };

  // Transactions filtered by selected timeframe
  const periodTransactions = useMemo(() => {
    return transactions.filter(t => {
      if (timeframe === 'day') return t.date === selectedDate;
      if (timeframe === 'month') return t.date.startsWith(currentMonthPrefix);
      return true; // 'all'
    });
  }, [transactions, timeframe, selectedDate, currentMonthPrefix]);

  // Filtered transactions list with category/search
  const filteredList = useMemo(() => {
    return periodTransactions.filter(t => {
      let typeMatch = true;
      if (filterType === 'income') {
        typeMatch = t.type === 'income';
      } else if (filterType === 'expense') {
        typeMatch = t.type === 'expense';
      } else if (filterType === 'remaining_settlement') {
        typeMatch =
          t.type === 'income' &&
          (t.category === 'سداد باقي حساب' ||
            t.category === 'دفعة خطة علاج' ||
            t.description.includes('باقي') ||
            t.description.includes('سداد باقي'));
      }

      const queryMatch =
        t.description.includes(searchQuery.trim()) ||
        (t.patientName && t.patientName.includes(searchQuery.trim())) ||
        (t.doctorName && t.doctorName.includes(searchQuery.trim())) ||
        t.category.includes(searchQuery.trim());
      return typeMatch && queryMatch;
    });
  }, [periodTransactions, filterType, searchQuery]);

  // Calculate totals for selected timeframe
  const totalIncome = useMemo(() => {
    return periodTransactions
      .filter(t => t.type === 'income')
      .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
  }, [periodTransactions]);

  const totalExpense = useMemo(() => {
    return periodTransactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
  }, [periodTransactions]);

  const netBalance = totalIncome - totalExpense;

  // Calculate Patient Balances / Debts across the entire clinic
  const patientBalanceSummaries = useMemo(() => {
    return patients.map(p => {
      const pPlans = treatmentPlans.filter(tp => tp.patientId === p.id);
      const totalEstimated =
        pPlans.reduce((sum, tp) => sum + (Number(tp.totalEstimatedCost) || 0), 0) +
        (p.balanceDue && pPlans.length === 0 ? p.balanceDue : 0);

      const pIncomeTransactions = transactions.filter(
        t => t.patientId === p.id && t.type === 'income'
      );
      const totalPaid = pIncomeTransactions.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
      const remaining = Math.max(0, totalEstimated - totalPaid);

      const sortedTxs = [...pIncomeTransactions].sort((a, b) =>
        (b.date + ' ' + b.time).localeCompare(a.date + ' ' + a.time)
      );
      const lastTx = sortedTxs[0];

      const percentPaid =
        totalEstimated > 0 ? Math.min(100, Math.round((totalPaid / totalEstimated) * 100)) : (totalPaid > 0 ? 100 : 0);

      const plansTitle =
        pPlans.map(tp => tp.title).filter(Boolean).join(' + ') ||
        (totalEstimated > 0 ? 'خطة علاج وخدمات طبية' : 'كشوفات وزيارات');

      return {
        patient: p,
        plansTitle,
        treatmentPlansCount: pPlans.length,
        totalEstimated,
        totalPaid,
        remaining,
        percentPaid,
        lastPaymentDate: lastTx?.date,
        lastPaymentAmount: lastTx?.amount,
        lastPaymentCategory: lastTx?.category
      };
    });
  }, [patients, treatmentPlans, transactions]);

  // Patients with remaining balance (Debts)
  const patientsWithRemainingDebts = useMemo(() => {
    return patientBalanceSummaries.filter(item => item.remaining > 0);
  }, [patientBalanceSummaries]);

  // Overall Debt metrics
  const totalOutstandingClinicDebts = useMemo(() => {
    return patientsWithRemainingDebts.reduce((sum, item) => sum + item.remaining, 0);
  }, [patientsWithRemainingDebts]);

  const totalClinicTreatmentCost = useMemo(() => {
    return patientBalanceSummaries.reduce((sum, item) => sum + item.totalEstimated, 0);
  }, [patientBalanceSummaries]);

  const totalClinicCollectedFromTreatments = useMemo(() => {
    return patientBalanceSummaries.reduce((sum, item) => sum + item.totalPaid, 0);
  }, [patientBalanceSummaries]);

  const overallCollectionRate = totalClinicTreatmentCost > 0
    ? Math.round((totalClinicCollectedFromTreatments / totalClinicTreatmentCost) * 100)
    : 100;

  // Filtered Debts List
  const filteredDebtsList = useMemo(() => {
    return patientBalanceSummaries
      .filter(item => {
        if (debtFilter === 'ALL_DEBTS') return item.remaining > 0;
        if (debtFilter === 'HIGH_DEBTS') return item.remaining >= 1000;
        if (debtFilter === 'SETTLED') return item.remaining === 0 && item.totalEstimated > 0;
        return true;
      })
      .filter(item => {
        if (!debtSearchQuery.trim()) return true;
        const q = debtSearchQuery.trim().toLowerCase();
        return (
          item.patient.name.toLowerCase().includes(q) ||
          item.patient.code.toLowerCase().includes(q) ||
          (item.patient.phone && item.patient.phone.includes(q)) ||
          item.plansTitle.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.remaining - a.remaining);
  }, [patientBalanceSummaries, debtFilter, debtSearchQuery]);

  // Revenue by Doctor calculation
  const doctors = users.filter(u => u.role === 'doctor' || u.role === 'admin');
  const revenueByDoctor = doctors.map(doc => {
    const docIncome = periodTransactions
      .filter(
        t =>
          t.type === 'income' &&
          (t.doctorId === doc.id ||
            (t.doctorName && (t.doctorName.includes(doc.name) || doc.name.includes(t.doctorName))))
      )
      .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
    return {
      name: doc.name,
      amount: docIncome
    };
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Top Banner & Navigation Header */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 shrink-0">
            <CircleDollarSign className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-800 flex items-center gap-2">
              <span>نظام الإيرادات والمصروفات وحسابات المرضى</span>
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-500 font-semibold">
              إدارة الخزينة، حركات سداد الباقي من الحساب، ومتابعة مديونيات ومستحقات المرضى
            </p>
          </div>
        </div>

        {/* Action Controls Toolbar */}
        <div className="flex flex-wrap items-center gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
          {/* Timeframe Scope Selector */}
          {activeFinanceTab === 'transactions' && (
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => setTimeframe('day')}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  timeframe === 'day'
                    ? 'bg-white text-indigo-700 font-black shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                اليوم
              </button>
              <button
                type="button"
                onClick={() => setTimeframe('month')}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  timeframe === 'month'
                    ? 'bg-white text-indigo-700 font-black shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                الشهر الحالي
              </button>
              <button
                type="button"
                onClick={() => setTimeframe('all')}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  timeframe === 'all'
                    ? 'bg-white text-indigo-700 font-black shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                الكل
              </button>
            </div>
          )}

          {/* Date Selector (When day or month timeframe is active) */}
          {activeFinanceTab === 'transactions' && timeframe === 'day' && (
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 p-1 rounded-xl text-xs font-bold text-slate-700 grow md:grow-0">
              <button
                type="button"
                onClick={() => navigateDate(1)}
                className="p-1 text-slate-500 hover:text-indigo-600 hover:bg-white rounded-lg transition cursor-pointer"
                title="اليوم التالي (+1)"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <div
                className="flex items-center gap-1.5 px-2 py-1 bg-white hover:bg-indigo-50/50 rounded-lg border border-slate-200 text-xs font-bold text-slate-800 transition cursor-pointer relative group"
                title="اختر التاريخ من التقويم"
              >
                <Calendar className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span className="hidden xs:inline text-slate-500 text-[11px]">التاريخ:</span>
                <span className="font-mono font-black text-indigo-950 text-xs">
                  {formatDateDMY(selectedDate)}
                </span>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={e => {
                    if (e.target.value) setSelectedDate(e.target.value);
                  }}
                  className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10"
                  title="اختر التاريخ (يوم / شهر / سنة)"
                />
              </div>

              <button
                type="button"
                onClick={() => navigateDate(-1)}
                className="p-1 text-slate-500 hover:text-indigo-600 hover:bg-white rounded-lg transition cursor-pointer"
                title="اليوم السابق (-1)"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              {selectedDate !== TODAY_DATE && (
                <button
                  type="button"
                  onClick={() => setSelectedDate(TODAY_DATE)}
                  className="px-1.5 py-0.5 bg-indigo-100 hover:bg-indigo-200 text-indigo-800 text-[10px] font-extrabold rounded-lg transition cursor-pointer flex items-center gap-0.5"
                  title="العودة لتاريخ اليوم"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  <span className="hidden sm:inline">اليوم</span>
                </button>
              )}
            </div>
          )}

          <button
            onClick={onOpenNewTransaction}
            className="flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-2 rounded-xl shadow-xs transition cursor-pointer grow xs:grow-0"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>تسجيل حركة مالية / سداد</span>
          </button>

          {(currentUser?.role === 'admin' || currentUser?.role === 'super_admin') && (
            <button
              onClick={() => setShowResetConfirm(true)}
              className="flex items-center justify-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold px-2.5 py-2 rounded-xl transition cursor-pointer no-print shrink-0"
              title="تصفير البيانات المالية للبدء من جديد (أدمن فقط)"
            >
              <Eraser className="w-3.5 h-3.5 text-rose-600 shrink-0" />
              <span className="hidden sm:inline">تصفير</span>
            </button>
          )}

          <button
            onClick={handlePrint}
            className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold px-3 py-2 rounded-xl shadow-xs transition no-print cursor-pointer shrink-0"
            title="طباعة التقرير المالي"
          >
            <Printer className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">طباعة التقرير</span>
            <span className="sm:hidden text-[11px]">طباعة</span>
          </button>
        </div>
      </div>

      {/* Main Tabs Switcher */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 no-print">
        <button
          onClick={() => setActiveFinanceTab('transactions')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-extrabold text-xs transition cursor-pointer ${
            activeFinanceTab === 'transactions'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>
            حركات الخزينة ({timeframe === 'day' ? `اليوم: ${filteredList.length}` : timeframe === 'month' ? `الشهر: ${filteredList.length}` : `الكل: ${filteredList.length}`})
          </span>
        </button>

        <button
          onClick={() => setActiveFinanceTab('debts')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-extrabold text-xs transition cursor-pointer ${
            activeFinanceTab === 'debts'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Scale className="w-4 h-4" />
          <span>بواقي الحسابات ومديونيات المرضى</span>
          {patientsWithRemainingDebts.length > 0 && (
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                activeFinanceTab === 'debts'
                  ? 'bg-white text-amber-900'
                  : 'bg-amber-100 text-amber-800 border border-amber-300'
              }`}
            >
              {patientsWithRemainingDebts.length}
            </span>
          )}
        </button>
      </div>

      {/* 4 Financial Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Total Income */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-slate-500 text-xs mb-1 font-extrabold flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                {timeframe === 'day'
                  ? `مقبوضات اليوم (${formatDateDMY(selectedDate)})`
                  : timeframe === 'month'
                  ? `مقبوضات الشهر (${currentMonthPrefix})`
                  : 'إجمالي مقبوضات العيادة الكلية'}
              </span>
            </p>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl sm:text-2xl font-black text-slate-900">
                {totalIncome.toLocaleString('ar-EG')}
              </span>
              <span className="text-xs font-bold text-slate-400">ج.م</span>
            </div>
            <div className="mt-1.5 text-[10px] text-emerald-700 font-extrabold bg-emerald-50 px-2 py-0.5 rounded-md inline-block">
              علاج + كشوفات + سداد بواقي
            </div>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* Card 2: Total Expenses */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-slate-500 text-xs mb-1 font-extrabold flex items-center gap-1">
              <TrendingDown className="w-3.5 h-3.5 text-rose-600" />
              <span>
                {timeframe === 'day'
                  ? 'مصروفات وتشغيل اليوم'
                  : timeframe === 'month'
                  ? 'مصروفات الشهر الحالي'
                  : 'إجمالي المصروفات الكلية'}
              </span>
            </p>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl sm:text-2xl font-black text-slate-900">
                {totalExpense.toLocaleString('ar-EG')}
              </span>
              <span className="text-xs font-bold text-slate-400">ج.م</span>
            </div>
            <div className="mt-1.5 text-[10px] text-rose-700 font-extrabold bg-rose-50 px-2 py-0.5 rounded-md inline-block">
              مستلزمات + معامل + تشغيل
            </div>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 border border-rose-100">
            <TrendingDown className="w-5 h-5" />
          </div>
        </div>

        {/* Card 3: Net Cash Balance */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-slate-500 text-xs mb-1 font-extrabold flex items-center gap-1">
              <CircleDollarSign className="w-3.5 h-3.5 text-indigo-600" />
              <span>
                {timeframe === 'day'
                  ? 'صافي الخزينة اليومي'
                  : timeframe === 'month'
                  ? 'صافي أرباح الشهر'
                  : 'صافي الخزينة الإجمالي'}
              </span>
            </p>
            <div className="flex items-baseline gap-1.5">
              <span
                className={`text-xl sm:text-2xl font-black ${
                  netBalance >= 0 ? 'text-indigo-700' : 'text-rose-600'
                }`}
              >
                {netBalance.toLocaleString('ar-EG')}
              </span>
              <span className="text-xs font-bold text-slate-400">ج.م</span>
            </div>
            <div className="mt-1.5 text-[10px] text-indigo-800 font-extrabold bg-indigo-50 px-2 py-0.5 rounded-md inline-block">
              {netBalance >= 0 ? 'فائض نقدي متاح' : 'عجز في الخزينة'}
            </div>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-100">
            <Receipt className="w-5 h-5" />
          </div>
        </div>

        {/* Card 4: Total Clinic Remaining Balances / Debts */}
        <div
          onClick={() => setActiveFinanceTab('debts')}
          className="bg-white p-3.5 sm:p-4 rounded-2xl border border-amber-200 shadow-xs flex items-center justify-between hover:border-amber-400 transition cursor-pointer group"
          title="انقر لعرض تفاصيل مديونيات وبواقي الحسابات"
        >
          <div>
            <p className="text-amber-800 text-xs mb-1 font-extrabold flex items-center gap-1">
              <Scale className="w-3.5 h-3.5 text-amber-600" />
              <span>إجمالي بواقي ومديونيات المرضى</span>
            </p>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl sm:text-2xl font-black text-amber-700 font-mono">
                {totalOutstandingClinicDebts.toLocaleString('ar-EG')}
              </span>
              <span className="text-xs font-bold text-slate-400">ج.م</span>
            </div>
            <div className="mt-1.5 text-[10px] text-amber-900 font-extrabold bg-amber-50 px-2 py-0.5 rounded-md inline-flex items-center gap-1">
              <span>{patientsWithRemainingDebts.length} مريض عليهم متبقي</span>
              <ArrowUpRight className="w-3 h-3 text-amber-600 group-hover:translate-x-0.5 transition" />
            </div>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-200 group-hover:bg-amber-100 transition">
            <Scale className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Tab 1: Daily Transactions View */}
      {activeFinanceTab === 'transactions' && (
        <div className="printable-area space-y-4">
          <div className="hidden print:block text-center border-b pb-4 mb-4 font-cairo">
            <h1 className="text-xl font-bold">مركز Dentolize لطب وجراحة الأسنان</h1>
            <p className="text-xs">
              تقرير الحركة المالية اليومية والخزينة - بتاريخ: {formatDateDMY(selectedDate)}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Main Transaction Records Table (2 Columns) */}
            <div className="lg:col-span-2 bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3 pb-2 border-b border-slate-100">
                <h3 className="font-extrabold text-xs sm:text-sm text-slate-800 flex items-center gap-1.5">
                  <Receipt className="w-4 h-4 text-indigo-600" />
                  <span>
                    جدول المعاملات المالية ({timeframe === 'day' ? formatDateDMY(selectedDate) : timeframe === 'month' ? `شهر ${currentMonthPrefix}` : 'كافة الفترات'})
                  </span>
                  <span className="text-xs font-bold text-slate-400">({filteredList.length})</span>
                </h3>

                {/* Filters & Search */}
                <div className="flex items-center gap-2 no-print flex-wrap">
                  <div className="relative flex-1 sm:w-40">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5" />
                    <input
                      type="text"
                      placeholder="بحث بالحركة..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="w-full pr-8 pl-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold outline-none focus:bg-white focus:border-indigo-500"
                    />
                  </div>

                  <div className="flex items-center gap-0.5 bg-slate-100 p-1 rounded-lg text-xs font-bold shrink-0">
                    <button
                      onClick={() => setFilterType('ALL')}
                      className={`px-2 py-1 rounded-md transition cursor-pointer ${
                        filterType === 'ALL'
                          ? 'bg-white shadow-2xs text-slate-900 font-extrabold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      الكل
                    </button>
                    <button
                      onClick={() => setFilterType('income')}
                      className={`px-2 py-1 rounded-md transition cursor-pointer ${
                        filterType === 'income'
                          ? 'bg-emerald-600 text-white font-extrabold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      إيراد
                    </button>
                    <button
                      onClick={() => setFilterType('expense')}
                      className={`px-2 py-1 rounded-md transition cursor-pointer ${
                        filterType === 'expense'
                          ? 'bg-rose-600 text-white font-extrabold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      مصروف
                    </button>
                    <button
                      onClick={() => setFilterType('remaining_settlement')}
                      className={`px-2 py-1 rounded-md transition cursor-pointer ${
                        filterType === 'remaining_settlement'
                          ? 'bg-amber-600 text-white font-extrabold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                      title="حركات سداد باقي الحساب والدفعات"
                    >
                      سداد باقي
                    </button>
                  </div>
                </div>
              </div>

              {/* Mobile Cards View (Visible on Mobile < 640px) */}
              <div className="block sm:hidden space-y-2.5">
                {filteredList.length > 0 ? (
                  filteredList.map(t => (
                    <div
                      key={t.id}
                      className="p-3 bg-slate-50/80 rounded-xl border border-slate-200/90 text-xs space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 font-bold">{t.time}</span>
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                            t.category === 'سداد باقي حساب'
                              ? 'bg-amber-100 text-amber-900 border border-amber-300 font-black'
                              : t.type === 'income'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-rose-100 text-rose-800 border border-rose-300'
                          }`}
                        >
                          {t.category === 'سداد باقي حساب'
                            ? '⚡ سداد باقي حساب'
                            : t.type === 'income'
                            ? '🟢 إيراد'
                            : '🔴 مصروف'}{' '}
                          ({t.category})
                        </span>
                      </div>

                      <div className="font-extrabold text-slate-900 text-sm">{t.description}</div>

                      {(t.patientName || t.doctorName) && (
                        <div className="text-slate-600 text-[11px] font-semibold bg-white p-1.5 rounded-lg border border-slate-100">
                          {t.patientName ? `👤 مريض: ${t.patientName}` : ''}{' '}
                          {t.doctorName ? `• 🩺 طبيب: ${t.doctorName}` : ''}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                        <span
                          className={`text-base font-black ${
                            t.type === 'income' ? 'text-emerald-700' : 'text-rose-600'
                          }`}
                        >
                          {t.type === 'income' ? '+' : '-'}
                          {t.amount.toLocaleString()} ج.م
                        </span>
                        {(currentUser?.role === 'admin' || currentUser?.role === 'super_admin') && (
                          <button
                            onClick={() => deleteTransaction(t.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                            title="حذف الحركة (أدمن فقط)"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-slate-400 font-semibold bg-slate-50 rounded-xl border border-slate-200">
                    لا توجد حركات مالية مسجلة لهذا اليوم
                  </div>
                )}
              </div>

              {/* Tablet & Desktop Table View (Visible on >= 640px) */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-700 font-extrabold border-b border-slate-200">
                      <th className="p-2.5">الوقت</th>
                      <th className="p-2.5">النوع والتصنيف</th>
                      <th className="p-2.5">البيان / الوصف</th>
                      <th className="p-2.5">المريض / الطبيب</th>
                      <th className="p-2.5">المبلغ</th>
                      <th className="p-2.5 no-print text-center">حذف</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-semibold">
                    {filteredList.length > 0 ? (
                      filteredList.map(t => (
                        <tr key={t.id} className="hover:bg-slate-50/80 transition">
                          <td className="p-2.5 text-slate-500 font-bold whitespace-nowrap">{t.time}</td>
                          <td className="p-2.5 whitespace-nowrap">
                            <span
                              className={`text-[10px] font-black px-2 py-0.5 rounded-md ${
                                t.category === 'سداد باقي حساب'
                                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                  : t.type === 'income'
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : 'bg-rose-100 text-rose-800 border border-rose-200'
                              }`}
                            >
                              {t.category === 'سداد باقي حساب'
                                ? '⚡ سداد باقي حساب'
                                : t.type === 'income'
                                ? 'إيراد'
                                : 'مصروف'}{' '}
                              ({t.category})
                            </span>
                          </td>
                          <td className="p-2.5 text-slate-900 font-extrabold">{t.description}</td>
                          <td className="p-2.5 text-slate-600">
                            {t.patientName ? `مريض: ${t.patientName}` : ''}{' '}
                            {t.doctorName ? `(${t.doctorName})` : ''}
                          </td>
                          <td
                            className={`p-2.5 font-black whitespace-nowrap ${
                              t.type === 'income' ? 'text-emerald-700' : 'text-rose-600'
                            }`}
                          >
                            {t.type === 'income' ? '+' : '-'}
                            {t.amount.toLocaleString()} ج.م
                          </td>
                          <td className="p-2.5 no-print text-center whitespace-nowrap">
                            {currentUser?.role === 'admin' || currentUser?.role === 'super_admin' ? (
                              <button
                                onClick={() => deleteTransaction(t.id)}
                                className="p-1 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                                title="حذف (أدمن فقط)"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            ) : (
                              <span className="text-slate-300 text-[10px]">-</span>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="text-center py-8 text-slate-400 font-semibold">
                          لا توجد حركات مالية مسجلة لهذا اليوم
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Revenue By Doctor Bar Chart & Breakdown */}
            <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-3">
              <div>
                <h3 className="font-extrabold text-xs sm:text-sm text-slate-800 border-b border-slate-100 pb-2 mb-3">
                  توزيع الإيرادات حسب الطبيب اليوم
                </h3>

                <div className="h-48 sm:h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={revenueByDoctor}
                      layout="vertical"
                      margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                      <XAxis type="number" tick={{ fontSize: 10 }} />
                      <YAxis
                        dataKey="name"
                        type="category"
                        tick={{ fontSize: 10, fontWeight: 'bold' }}
                        width={75}
                      />
                      <Tooltip formatter={value => [`${Number(value).toLocaleString()} ج.م`, 'المحصل']} />
                      <Bar dataKey="amount" fill="#4f46e5" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Quick Doctors List */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  {revenueByDoctor.map((doc, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs font-bold p-1.5 bg-slate-50 rounded-lg"
                    >
                      <span className="text-slate-700">{doc.name}</span>
                      <span className="text-indigo-900 font-black">
                        {doc.amount.toLocaleString('ar-EG')} ج.م
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-50 p-2.5 sm:p-3 rounded-xl text-xs font-bold text-slate-700 border border-slate-200">
                <div className="flex justify-between">
                  <span>المسؤول المالي المباشر:</span>
                  <span className="text-indigo-800">أ. محمود جابر</span>
                </div>
                <div className="flex justify-between mt-1 text-[11px] text-slate-500">
                  <span>طريقة الدفع السائدة:</span>
                  <span>نقدي (Cash)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Patient Outstanding Balances / Debts Ledger */}
      {activeFinanceTab === 'debts' && (
        <div className="space-y-4 printable-area">
          {/* Printable Header */}
          <div className="hidden print:block text-center border-b pb-4 mb-4 font-cairo">
            <h1 className="text-xl font-bold">مركز Dentolize لطب الأسنان</h1>
            <p className="text-xs">
              تقرير مديونيات وبواقي حسابات المرضى المعتمدة - تاريخ الإصدار: {formatDateDMY(TODAY_DATE)}
            </p>
          </div>

          {/* Debts Overview Banner */}
          <div className="bg-linear-to-r from-amber-500 to-amber-600 text-white p-4 sm:p-5 rounded-2xl shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-amber-200" />
                <h3 className="font-extrabold text-sm sm:text-base">
                  سجل مديونيات وبواقي حسابات خطط العلاج للمرضى
                </h3>
              </div>
              <p className="text-xs text-amber-100 font-medium">
                متابعة المتبقي غير المحصل من جلسات وخطط العلاج وإجراء سداد مباشر وفوري
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-center">
              <div className="bg-white/15 backdrop-blur-xs p-2.5 rounded-xl border border-white/20">
                <span className="text-[11px] text-amber-100 block font-bold">إجمالي المتبقي المستحق</span>
                <span className="text-base sm:text-lg font-black font-mono">
                  {totalOutstandingClinicDebts.toLocaleString()} ج.م
                </span>
              </div>

              <div className="bg-white/15 backdrop-blur-xs p-2.5 rounded-xl border border-white/20">
                <span className="text-[11px] text-amber-100 block font-bold">المرضى المطلوب سدادهم</span>
                <span className="text-base sm:text-lg font-black font-mono">
                  {patientsWithRemainingDebts.length} مريض
                </span>
              </div>

              <div className="bg-white/15 backdrop-blur-xs p-2.5 rounded-xl border border-white/20 col-span-2 sm:col-span-1">
                <span className="text-[11px] text-amber-100 block font-bold">نسبة التحصيل العامة</span>
                <span className="text-base sm:text-lg font-black font-mono">
                  %{overallCollectionRate}
                </span>
              </div>
            </div>
          </div>

          {/* Search, Filter & Debts Actions Bar */}
          <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
            <div className="flex items-center gap-2 flex-1 max-w-md">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                <input
                  type="text"
                  placeholder="بحث باسم المريض أو رقم الهاتف أو كود الملف..."
                  value={debtSearchQuery}
                  onChange={e => setDebtSearchQuery(e.target.value)}
                  className="w-full pr-9 pl-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:bg-white focus:border-amber-500"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
                <button
                  onClick={() => setDebtFilter('ALL_DEBTS')}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    debtFilter === 'ALL_DEBTS'
                      ? 'bg-amber-600 text-white font-black shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  جميع المتبقيات ({patientsWithRemainingDebts.length})
                </button>
                <button
                  onClick={() => setDebtFilter('HIGH_DEBTS')}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    debtFilter === 'HIGH_DEBTS'
                      ? 'bg-amber-600 text-white font-black shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  أكثر من 1,000 ج.م
                </button>
                <button
                  onClick={() => setDebtFilter('SETTLED')}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    debtFilter === 'SETTLED'
                      ? 'bg-emerald-600 text-white font-black shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  مكتمل السداد
                </button>
              </div>

              <button
                onClick={handlePrint}
                className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold px-3 py-2 rounded-xl transition cursor-pointer"
                title="طباعة كشف مديونيات وبواقي الحسابات"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>طباعة الكشف</span>
              </button>
            </div>
          </div>

          {/* Debts Table (Desktop & Tablet) */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-700 font-extrabold border-b border-slate-200">
                    <th className="p-3">المريض / الملف</th>
                    <th className="p-3">بيان خطة العلاج</th>
                    <th className="p-3">إجمالي التكلفة</th>
                    <th className="p-3">المسدد</th>
                    <th className="p-3">نسبة السداد</th>
                    <th className="p-3">الباقي من الحساب (المستحق)</th>
                    <th className="p-3">آخر دفعة مسددة</th>
                    <th className="p-3 no-print text-center">إجراء السداد</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-semibold">
                  {filteredDebtsList.length > 0 ? (
                    filteredDebtsList.map(item => (
                      <tr key={item.patient.id} className="hover:bg-amber-50/30 transition">
                        {/* Patient info */}
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-xs">
                              {item.patient.name.charAt(0)}
                            </div>
                            <div>
                              <div className="font-black text-slate-900 text-xs flex items-center gap-1.5">
                                <span>{item.patient.name}</span>
                                <span className="text-[10px] text-slate-400 font-mono">
                                  ({item.patient.code})
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-500 font-mono">
                                {item.patient.phone || 'بدون هاتف'}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Plan Title */}
                        <td className="p-3 text-slate-700 max-w-xs truncate" title={item.plansTitle}>
                          <span className="font-bold">{item.plansTitle}</span>
                        </td>

                        {/* Estimated Cost */}
                        <td className="p-3 font-bold text-slate-800 whitespace-nowrap font-mono">
                          {item.totalEstimated.toLocaleString()} ج.م
                        </td>

                        {/* Total Paid */}
                        <td className="p-3 font-bold text-emerald-700 whitespace-nowrap font-mono">
                          {item.totalPaid.toLocaleString()} ج.م
                        </td>

                        {/* Percent Bar */}
                        <td className="p-3 whitespace-nowrap min-w-28">
                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px] font-bold text-slate-600">
                              <span>%{item.percentPaid}</span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  item.percentPaid >= 100
                                    ? 'bg-emerald-500'
                                    : item.percentPaid >= 50
                                    ? 'bg-amber-500'
                                    : 'bg-rose-500'
                                }`}
                                style={{ width: `${item.percentPaid}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        {/* Remaining Balance Due */}
                        <td className="p-3 whitespace-nowrap">
                          {item.remaining > 0 ? (
                            <span className="font-black text-sm text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg inline-block font-mono">
                              {item.remaining.toLocaleString()} ج.م
                            </span>
                          ) : (
                            <span className="text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-lg text-[11px] inline-flex items-center gap-1">
                              <Check className="w-3 h-3" />
                              <span>مكتمل السداد</span>
                            </span>
                          )}
                        </td>

                        {/* Last payment info */}
                        <td className="p-3 text-[11px] text-slate-600 whitespace-nowrap">
                          {item.lastPaymentDate ? (
                            <div>
                              <div className="font-bold text-slate-800">
                                {item.lastPaymentAmount?.toLocaleString()} ج.م
                              </div>
                              <div className="text-slate-400 text-[10px]">
                                {formatDateDMY(item.lastPaymentDate)}
                              </div>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-[10px]">لا توجد دفعات سابقة</span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="p-3 no-print text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1.5">
                            {item.remaining > 0 ? (
                              <button
                                onClick={() => setPatientForSettlement(item.patient)}
                                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs rounded-xl transition shadow-xs cursor-pointer flex items-center gap-1"
                                title="سداد باقي الحساب فوراً"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>سداد الباقي</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => setPatientForSettlement(item.patient)}
                                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
                              >
                                دفعة جديدة
                              </button>
                            )}

                            {onNavigateToPatient && (
                              <button
                                onClick={() => onNavigateToPatient(item.patient.id)}
                                className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition cursor-pointer"
                                title="فتح ملف المريض وكشف الحساب"
                              >
                                <User className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="text-center py-10 text-slate-400 font-semibold">
                        لا توجد مديونيات أو بواقي حسابات مطابقة لمعايير البحث
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Debts Cards View (Visible < 768px) */}
            <div className="block md:hidden p-3 space-y-3">
              {filteredDebtsList.length > 0 ? (
                filteredDebtsList.map(item => (
                  <div
                    key={item.patient.id}
                    className="p-3.5 bg-slate-50/90 rounded-xl border border-slate-200 space-y-2.5 text-xs font-cairo"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-extrabold text-slate-900 text-sm">{item.patient.name}</span>
                        <span className="text-slate-500 text-[11px] block font-mono">
                          كود: {item.patient.code} • {item.patient.phone || 'بدون هاتف'}
                        </span>
                      </div>
                      <div>
                        {item.remaining > 0 ? (
                          <span className="font-black text-amber-700 bg-amber-100/80 border border-amber-300 px-2 py-0.5 rounded-lg text-xs font-mono">
                            باقي: {item.remaining.toLocaleString()} ج.م
                          </span>
                        ) : (
                          <span className="text-emerald-700 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-lg text-[10px] font-extrabold">
                            مكتمل السداد
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-slate-600 text-[11px] font-semibold bg-white p-2 rounded-lg border border-slate-100">
                      <span className="font-bold text-slate-700">خطة العلاج: </span>
                      <span>{item.plansTitle}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] font-bold text-slate-700">
                      <div className="bg-white p-1.5 rounded-lg border border-slate-100">
                        <span className="text-slate-400 block text-[10px]">إجمالي التكلفة:</span>
                        <span className="font-mono">{item.totalEstimated.toLocaleString()} ج.م</span>
                      </div>
                      <div className="bg-white p-1.5 rounded-lg border border-slate-100">
                        <span className="text-slate-400 block text-[10px]">المسدد:</span>
                        <span className="font-mono text-emerald-700">{item.totalPaid.toLocaleString()} ج.م</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                      <div className="text-[10px] text-slate-500">
                        نسبة السداد: <span className="font-bold text-slate-700">%{item.percentPaid}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {item.remaining > 0 && (
                          <button
                            onClick={() => setPatientForSettlement(item.patient)}
                            className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs rounded-xl shadow-xs cursor-pointer flex items-center gap-1"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>سداد الباقي</span>
                          </button>
                        )}
                        {onNavigateToPatient && (
                          <button
                            onClick={() => onNavigateToPatient(item.patient.id)}
                            className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl transition cursor-pointer"
                          >
                            الملف
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-slate-400 font-semibold">
                  لا توجد مديونيات أو بواقي حسابات مطابقة لمعايير البحث
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Direct Payment / Remaining Balance Settlement Modal */}
      {patientForSettlement && (
        <PatientPaymentModal
          isOpen={true}
          onClose={() => setPatientForSettlement(null)}
          patient={patientForSettlement}
          initialCategory="سداد باقي حساب"
        />
      )}

      {/* Reset Finance Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 font-cairo">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-2">
              <Eraser className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-base font-extrabold text-slate-900">
                تأكيد تصفير السجلات والبيانات المالية
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                هل أنت متأكد من تصفير كافة سجلات الخزينة والمعاملات المالية للبدء من جديد؟
              </p>
              <p className="text-[11px] text-rose-600 font-bold bg-rose-50 p-2.5 rounded-lg border border-rose-200">
                ⚠️ سيتم تصفير جميع الإيرادات والمصروفات المسجلة وجعل الميزانية تبدأ من الصفر.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => {
                  clearTransactions();
                  showToast('تم تصفير البيانات المالية للعيادة بنجاح');
                  setShowResetConfirm(false);
                }}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-extrabold text-xs transition shadow-md shadow-rose-600/20 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Eraser className="w-4 h-4" />
                <span>تأكيد التصفير</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
