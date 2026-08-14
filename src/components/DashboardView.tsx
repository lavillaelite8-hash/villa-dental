import React, { useState } from 'react';
import { useClinic } from '../context/ClinicContext';
import { formatDateDMY, formatDateArabic } from '../utils/dateFormatter';
import {
  Users,
  Calendar,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  UserPlus,
  Trash2,
  Eraser
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface DashboardViewProps {
  onOpenBooking: () => void;
  onOpenPatient: () => void;
  onOpenTransaction: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onOpenBooking,
  onOpenPatient,
  onOpenTransaction
}) => {
  const {
    appointments,
    transactions,
    patients,
    labOrders,
    inventory,
    prescriptions,
    clinicInfo,
    selectedDate,
    setActiveTab,
    updateAppointmentStatus,
    deleteAppointment,
    clearAllData,
    clearTransactions,
    showToast
  } = useClinic();

  const [showFinanceResetConfirm, setShowFinanceResetConfirm] = useState(false);
  const [showDataResetConfirm, setShowDataResetConfirm] = useState(false);
  const [financeTimeframe, setFinanceTimeframe] = useState<'today' | 'month' | 'all'>('today');

  // Today's appointments
  const todayAppointments = appointments.filter(a => a.date === selectedDate);
  const waitingPatients = todayAppointments.filter(a => a.status === 'waiting');
  const completedToday = todayAppointments.filter(a => a.status === 'completed');

  // Financial calculations with dynamic timeframe
  const currentMonthPrefix = selectedDate.substring(0, 7); // YYYY-MM

  const periodTransactions = transactions.filter(t => {
    if (financeTimeframe === 'today') return t.date === selectedDate;
    if (financeTimeframe === 'month') return t.date.startsWith(currentMonthPrefix);
    return true; // 'all'
  });

  const periodIncomeTxs = periodTransactions.filter(t => t.type === 'income');
  const periodExpenseTxs = periodTransactions.filter(t => t.type === 'expense');

  const periodIncome = periodIncomeTxs.reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
  const periodExpenses = periodExpenseTxs.reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
  const periodNet = periodIncome - periodExpenses;

  // All-time totals for reference
  const allTimeIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);

  // Dynamic 7-Day Financial Data calculation from real transactions
  const dayNamesAr = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  const getLocalDate = (str?: string) => {
    if (!str) return new Date();
    const parts = str.split('-');
    if (parts.length === 3) {
      return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    }
    return new Date(str);
  };

  const formatLocalDate = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const baseDate = getLocalDate(selectedDate);

  const monthlyFinancialData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(baseDate);
    d.setDate(d.getDate() - (6 - i));
    const dateStr = formatLocalDate(d);
    const dayName = dayNamesAr[d.getDay()];

    const dayTxs = transactions.filter(t => t.date === dateStr);
    const income = dayTxs.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expense = dayTxs.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);

    const isToday = dateStr === selectedDate;

    return {
      name: isToday ? `${dayName} (المحدد)` : dayName,
      date: dateStr,
      income,
      expense
    };
  });

  // Dynamic Procedure Breakdown from real appointments
  const getProcedureDistribution = () => {
    if (appointments.length === 0) {
      return [
        { name: 'كشوفات جديدة', value: 30, count: 0, color: '#0284c7' },
        { name: 'حشو عصب وجذور', value: 30, count: 0, color: '#ec4899' },
        { name: 'متابعات وتقويم', value: 20, count: 0, color: '#10b981' },
        { name: 'تركيبات وزراعة', value: 20, count: 0, color: '#8b5cf6' },
      ];
    }

    const counts: Record<string, number> = {};
    appointments.forEach(a => {
      const type = a.procedureType || 'كشف عام';
      counts[type] = (counts[type] || 0) + 1;
    });

    const total = appointments.length;
    const colors = ['#ec4899', '#0284c7', '#10b981', '#8b5cf6', '#f59e0b', '#14b8a6', '#6366f1'];

    return Object.entries(counts).map(([name, count], index) => ({
      name,
      count,
      value: Math.round((count / total) * 100),
      color: colors[index % colors.length]
    }));
  };

  const procedureDistribution = getProcedureDistribution();

  // Active Lab Orders count
  const activeLabCount = labOrders.filter(l => l.status !== 'fitted').length;
  // Low Stock Items count
  const lowStockCount = inventory.filter(i => i.quantity <= i.minQuantity).length;

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Actions */}
      <div className="bg-gradient-to-r from-[#00486b] via-[#003853] to-[#002235] text-white p-5 rounded-2xl border border-[#00557e] shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-[#38bdf8] animate-pulse"></span>
            <span className="text-[11px] font-bold text-sky-200 uppercase tracking-wider">لوحة القيادة والمتابعة الحية</span>
          </div>
          <h2 className="text-lg font-black text-white leading-tight">
            {clinicInfo.name}
          </h2>
          <p className="text-xs text-sky-100/80 mt-0.5">
            متابعة المواعيد، الإيرادات والمصروفات، حركة صالة الانتظار، ونشاط العيادة
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <button
            onClick={onOpenBooking}
            className="flex-1 md:flex-none flex items-center justify-center gap-1.5 bg-[#0092c8] hover:bg-[#0081b2] text-white text-xs font-black px-4 py-2.5 rounded-xl transition shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>حجز موعد</span>
          </button>
          <button
            onClick={onOpenPatient}
            className="flex-1 md:flex-none flex items-center justify-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition border border-white/15 cursor-pointer backdrop-blur-xs"
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span>ملف مريض جديد</span>
          </button>
          <button
            onClick={onOpenTransaction}
            className="flex-1 md:flex-none flex items-center justify-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition border border-white/15 cursor-pointer backdrop-blur-xs"
          >
            <DollarSign className="w-4 h-4 shrink-0" />
            <span>تسجيل حركة مالية</span>
          </button>
        </div>
      </div>

      {/* Financial Timeframe Filter Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 sm:px-5 sm:py-3 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <DollarSign className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-900 block">
              مؤشرات الأداء المالي
            </span>
            <span className="text-[11px] text-slate-500">
              إحصائيات الإيرادات والمصروفات وصافي الأرباح
            </span>
          </div>
        </div>

        {/* Timeframe Switcher Buttons */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setFinanceTimeframe('today')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
              financeTimeframe === 'today'
                ? 'bg-white shadow-2xs text-indigo-700 font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            اليوم ({formatDateDMY(selectedDate)})
          </button>
          <button
            type="button"
            onClick={() => setFinanceTimeframe('month')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
              financeTimeframe === 'month'
                ? 'bg-white shadow-2xs text-indigo-700 font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            الشهر الحالي ({currentMonthPrefix})
          </button>
          <button
            type="button"
            onClick={() => setFinanceTimeframe('all')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
              financeTimeframe === 'all'
                ? 'bg-white shadow-2xs text-indigo-700 font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            كافة السجلات
          </button>
        </div>
      </div>

      {/* KPI Financial & Operational Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Income Card */}
        <div 
          onClick={() => setActiveTab('finance')}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-emerald-400/80 shadow-2xs transition-all cursor-pointer group"
          title="انقر لفتح كشف حساب الخزينة والتحصيلات"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 text-xs font-bold">
              {financeTimeframe === 'today'
                ? 'إيرادات اليوم'
                : financeTimeframe === 'month'
                ? 'إيرادات الشهر'
                : 'إجمالي الإيرادات'}
            </span>
            <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
              تحصيل وارد
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 font-numeric">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 group-hover:text-emerald-700 transition">
              {periodIncome.toLocaleString('en-US')}
            </span>
            <span className="text-xs font-bold text-slate-400">ج.م</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-emerald-600 text-[11px] font-bold border-t border-slate-100 pt-2.5">
            <span className="font-numeric">↑ {periodIncomeTxs.length} حركة تحصيل</span>
            <span className="text-slate-400 font-normal">كشوفات & علاجات</span>
          </div>
        </div>

        {/* Expenses Card */}
        <div 
          onClick={() => setActiveTab('finance')}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-rose-400/80 shadow-2xs transition-all cursor-pointer group"
          title="انقر لفتح كشف المصروفات والتشغيل"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 text-xs font-bold">
              {financeTimeframe === 'today'
                ? 'مصروفات اليوم'
                : financeTimeframe === 'month'
                ? 'مصروفات الشهر'
                : 'إجمالي المصروفات'}
            </span>
            <span className="text-[11px] text-rose-700 font-bold bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100">
              صرف وتشغيل
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 font-numeric">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 group-hover:text-rose-700 transition">
              {periodExpenses.toLocaleString('en-US')}
            </span>
            <span className="text-xs font-bold text-slate-400">ج.م</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-rose-600 text-[11px] font-bold border-t border-slate-100 pt-2.5">
            <span className="font-numeric">↓ {periodExpenseTxs.length} سند صرف</span>
            <span className="text-slate-400 font-normal">معامل & مستلزمات</span>
          </div>
        </div>

        {/* Net Profit Card */}
        <div 
          onClick={() => setActiveTab('finance')}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-indigo-400/80 shadow-2xs transition-all cursor-pointer group"
          title="انقر لفتح كشف الخزينة وصافي الأرباح"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 text-xs font-bold">
              {financeTimeframe === 'today'
                ? 'صافي اليوم'
                : financeTimeframe === 'month'
                ? 'صافي الشهر'
                : 'صافي الأرباح'}
            </span>
            <span className="text-[11px] text-indigo-700 font-bold bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
              السيولة المتاحة
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 font-numeric">
            <span className={`text-2xl sm:text-3xl font-extrabold ${periodNet >= 0 ? 'text-indigo-600' : 'text-rose-600'}`}>
              {periodNet.toLocaleString('en-US')}
            </span>
            <span className="text-xs font-bold text-slate-400">ج.م</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-indigo-600 text-[11px] font-bold border-t border-slate-100 pt-2.5">
            <span>{periodNet >= 0 ? 'فائض متاح' : 'عجز في الخزينة'}</span>
            <span className="text-slate-400 font-normal">الرصيد المحقق</span>
          </div>
        </div>

        {/* Waiting Room Patients */}
        <div 
          onClick={() => setActiveTab('schedule')}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-amber-400/80 shadow-2xs transition-all cursor-pointer group"
          title="انقر لفتح جدول المواعيد وصالة الانتظار"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 text-xs font-bold">صالة الانتظار</span>
            <span className="text-[11px] text-amber-800 font-bold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100">
              اليوم الحالي
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 font-numeric">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {waitingPatients.length}
            </span>
            <span className="text-xs font-bold text-slate-400">مريض</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-slate-600 text-[11px] font-bold border-t border-slate-100 pt-2.5">
            <span className="font-numeric">{completedToday.length} مكتمل</span>
            <span className="text-slate-400 font-numeric">/ {todayAppointments.length} إجمالي المواعيد</span>
          </div>
        </div>
      </div>

      {/* Secondary Operational Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-bold">
        <div
          onClick={() => setActiveTab('patients')}
          className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs hover:border-indigo-400/80 transition-all cursor-pointer flex items-center justify-between group"
        >
          <div>
            <p className="text-slate-400 text-[11px] font-medium">المرضى المسجلين</p>
            <p className="text-lg text-slate-900 font-extrabold mt-0.5 font-numeric group-hover:text-indigo-600 transition">
              {patients.length} <span className="text-xs font-normal text-slate-400">مريض</span>
            </p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Users className="w-4 h-4" />
          </div>
        </div>

        <div
          onClick={() => setActiveTab('lab')}
          className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs hover:border-rose-400/80 transition-all cursor-pointer flex items-center justify-between group"
        >
          <div>
            <p className="text-slate-400 text-[11px] font-medium">طلبات المعمل</p>
            <p className="text-lg text-rose-700 font-extrabold mt-0.5 font-numeric group-hover:text-rose-600 transition">
              {activeLabCount} <span className="text-xs font-normal text-slate-400">طلب قيد التنفيذ</span>
            </p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <Activity className="w-4 h-4" />
          </div>
        </div>

        <div
          onClick={() => setActiveTab('inventory')}
          className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs hover:border-amber-400/80 transition-all cursor-pointer flex items-center justify-between group"
        >
          <div>
            <p className="text-slate-400 text-[11px] font-medium">نواقص المخزون</p>
            <p className="text-lg text-amber-700 font-extrabold mt-0.5 font-numeric group-hover:text-amber-600 transition">
              {lowStockCount} <span className="text-xs font-normal text-slate-400">أصناف تحتاج طلب</span>
            </p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <AlertCircle className="w-4 h-4" />
          </div>
        </div>

        <div
          onClick={() => setActiveTab('prescriptions')}
          className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs hover:border-emerald-400/80 transition-all cursor-pointer flex items-center justify-between group"
        >
          <div>
            <p className="text-slate-400 text-[11px] font-medium">الروشتات الصادرة</p>
            <p className="text-lg text-emerald-700 font-extrabold mt-0.5 font-numeric group-hover:text-emerald-600 transition">
              {prescriptions.length} <span className="text-xs font-normal text-slate-400">روشتة علاج</span>
            </p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Main Charts & Live Queue Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Financial Chart (Income vs Expense) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5 mb-4">
            <div>
              <h3 className="font-bold text-sm text-slate-900">التحصيل المالي والدخل الأسبوعي</h3>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5">مقارنة الإيرادات المحصلة مع المصروفات التشغيلية</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowFinanceResetConfirm(true)}
                className="text-rose-600 hover:bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                title="تصفير البيانات المالية للبدء من جديد"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>تصفير الحسابات</span>
              </button>
              <button
                onClick={() => setActiveTab('finance')}
                className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold px-3 py-1.5 rounded-xl transition cursor-pointer"
              >
                التقرير التفصيلي
              </button>
            </div>
          </div>

          <div className="h-64 font-numeric">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyFinancialData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: '600', fill: '#64748b' }} axisLine={{ stroke: '#e2e8f0' }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value) => [`${value} ج.م`, '']}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', borderColor: '#1e293b', color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 'bold', paddingTop: '10px' }} />
                <Bar dataKey="income" name="الإيرادات" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expense" name="المصروفات" fill="#f43f5e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Featured Dark Active Patient Card & Waiting List */}
        <div className="flex flex-col gap-4">
          <div className="bg-slate-900 rounded-2xl p-5 text-white relative overflow-hidden shadow-sm flex-1 flex flex-col justify-between border border-slate-800">
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider">
                  مريض بانتظار الدخول
                </h3>
                {waitingPatients.length > 0 && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                )}
              </div>
              {waitingPatients.length > 0 ? (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-sm font-extrabold text-white shadow-xs">
                      {waitingPatients[0].patientName[0]}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white leading-tight">{waitingPatients[0].patientName}</p>
                      <p className="text-[11px] text-slate-400 font-numeric mt-0.5">
                        {waitingPatients[0].clinicRoom} • {waitingPatients[0].timeSlot}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
                      <p className="text-slate-400 text-[10px] mb-0.5">الإجراء المطلـوب</p>
                      <p className="text-indigo-200 font-bold">{waitingPatients[0].procedureType}</p>
                    </div>
                    <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
                      <p className="text-slate-400 text-[10px] mb-0.5">الطبيب المعالج</p>
                      <p className="text-slate-200 font-medium">{waitingPatients[0].doctorName}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => updateAppointmentStatus(waitingPatients[0].id, 'in_progress')}
                    className="w-full mt-4 bg-indigo-600 py-2.5 rounded-xl text-xs font-bold hover:bg-indigo-500 transition-colors shadow-sm cursor-pointer"
                  >
                    إدخال المريض للعيادة الآن
                  </button>
                </>
              ) : (
                <div className="py-10 text-center text-slate-400 text-xs">
                  <div className="w-10 h-10 rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-2">
                    <Users className="w-5 h-5 opacity-60" />
                  </div>
                  <p className="font-bold">لا يوجد مريض بالانتظار حالياً</p>
                  <p className="text-[11px] text-slate-500 mt-1">جميع المواعيد المجدولة منتظمة</p>
                </div>
              )}
            </div>
            <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-indigo-500 rounded-full opacity-10 blur-2xl pointer-events-none"></div>
          </div>
        </div>
      </div>

      {/* Today's Appointments List & Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <span>جدول مواعيد اليوم</span>
              <span className="text-xs font-numeric font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-100">
                {formatDateDMY(selectedDate)}
              </span>
              {todayAppointments.length > 0 && (
                <span className="bg-slate-100 text-slate-700 text-[11px] px-2 py-0.5 rounded-full font-bold font-numeric">
                  {todayAppointments.length}
                </span>
              )}
            </h3>
            <div className="flex items-center gap-2">
              {todayAppointments.length > 0 && (
                <button
                  onClick={() => setShowDataResetConfirm(true)}
                  className="text-rose-600 hover:bg-rose-50 px-2.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border border-rose-100"
                  title="مسح كافة البيانات الوهمية"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>مسح البيانات</span>
                </button>
              )}
              <button
                onClick={() => setActiveTab('calendar')}
                className="text-indigo-600 hover:text-indigo-700 text-xs font-bold px-2 py-1 transition"
              >
                عرض التقويم
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            {todayAppointments.length === 0 ? (
              <div className="p-10 text-center text-slate-400 font-bold text-xs space-y-2">
                <Calendar className="w-9 h-9 mx-auto opacity-30 text-slate-400" />
                <p className="text-slate-600">لا توجد مواعيد مسجلة لهذا اليوم</p>
                <button
                  onClick={onOpenBooking}
                  className="mt-2 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>حجز موعد جديد</span>
                </button>
              </div>
            ) : (
              <table className="w-full text-right border-collapse">
                <thead className="bg-slate-50/80 sticky top-0">
                  <tr className="text-[11px] text-slate-500 uppercase font-bold border-b border-slate-100">
                    <th className="p-3.5">المريض</th>
                    <th className="p-3.5">الموعد</th>
                    <th className="p-3.5">الخدمة / الإجراء</th>
                    <th className="p-3.5">الطبيب والعيادة</th>
                    <th className="p-3.5">الحالة</th>
                    <th className="p-3.5 text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="text-xs divide-y divide-slate-100 font-medium">
                  {todayAppointments.map(a => (
                    <tr key={a.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3.5 font-bold text-slate-800">{a.patientName}</td>
                      <td className="p-3.5 text-slate-600 font-numeric font-bold">{a.timeSlot}</td>
                      <td className="p-3.5 text-indigo-700 font-bold">{a.procedureType}</td>
                      <td className="p-3.5 text-slate-500">{a.doctorName} ({a.clinicRoom})</td>
                      <td className="p-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                            a.status === 'in_progress'
                              ? 'bg-emerald-100 text-emerald-800'
                              : a.status === 'waiting'
                              ? 'bg-amber-100 text-amber-800'
                              : a.status === 'completed'
                              ? 'bg-slate-100 text-slate-600'
                              : 'bg-indigo-100 text-indigo-700'
                          }`}
                        >
                          {a.status === 'booked'
                            ? 'مؤكد'
                            : a.status === 'waiting'
                            ? 'في الانتظار'
                            : a.status === 'completed'
                            ? 'مكتمل'
                            : 'بالعيادة'}
                        </span>
                      </td>
                      <td className="p-3.5 text-center">
                        <button
                          onClick={() => {
                            deleteAppointment(a.id);
                            showToast(`تم حذف موعد المريض ${a.patientName}`);
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                          title="حذف هذا الموعد"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Procedures Breakdown */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-3 mb-3">
              توزيع الخدمات والحالات
            </h3>
            <div className="h-44 font-numeric">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={procedureDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {procedureDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-2 text-xs font-bold pt-3 border-t border-slate-100">
            {procedureDistribution.map(item => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-700">{item.name}</span>
                </div>
                <span className="text-slate-900 font-numeric">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Reset Finance Confirmation Modal */}
      {showFinanceResetConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 font-cairo">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-2">
              <Eraser className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-base font-extrabold text-slate-900">
                تأكيد تصفير البيانات المالية
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                هل أنت متأكد من تصفير كافة سجلات الإيرادات والمصروفات؟
              </p>
              <p className="text-[11px] text-rose-600 font-bold bg-rose-50 p-2.5 rounded-lg border border-rose-200">
                ⚠️ سيتم جعل الميزانية والتقرير والرسم البياني يظهران بقيمة صفر للبدء بإدخال معاملاتك الحقيقية.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowFinanceResetConfirm(false)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => {
                  clearTransactions();
                  showToast('تم تصفير البيانات المالية بنجاح');
                  setShowFinanceResetConfirm(false);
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

      {/* Clear Demo Data Confirmation Modal */}
      {showDataResetConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 font-cairo">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-2">
              <Eraser className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-base font-extrabold text-slate-900">
                مسح البيانات والمواعيد التجريبية
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                هل ترغب في مسح المواعيد والبيانات التجريبية للبدء بإدخال بياناتك الحقيقية النظيفة؟
              </p>
              <p className="text-[11px] text-rose-600 font-bold bg-rose-50 p-2.5 rounded-lg border border-rose-200">
                ⚠️ سيتم مسح المواعيد وسجلات اليوم لتجهيز جدول العيادة للعمل الفعلي.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowDataResetConfirm(false)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => {
                  clearAllData();
                  showToast('تم مسح البيانات التجريبية بنجاح');
                  setShowDataResetConfirm(false);
                }}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-extrabold text-xs transition shadow-md shadow-rose-600/20 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Eraser className="w-4 h-4" />
                <span>تأكيد المسح</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
