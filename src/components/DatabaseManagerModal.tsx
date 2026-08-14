import React, { useState, useEffect, useRef } from 'react';
import { useClinic } from '../context/ClinicContext';
import {
  Database,
  Download,
  Upload,
  ShieldCheck,
  HardDrive,
  Clock,
  RotateCcw,
  CheckCircle2,
  FileSpreadsheet,
  FileJson,
  Layers,
  Users,
  Calendar,
  DollarSign,
  AlertTriangle,
  X,
  Sparkles,
  RefreshCw,
  FolderArchive,
  Crown
} from 'lucide-react';
import {
  downloadDatabaseBackupFile,
  parseAndValidateDatabaseDump,
  saveLocalSnapshot,
  getLocalSnapshots,
  exportToCSV,
  DBSnapshot,
  FullDatabaseDump
} from '../lib/storageEngine';
import { formatDateDMY } from '../utils/dateFormatter';

interface DatabaseManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DatabaseManagerModal: React.FC<DatabaseManagerModalProps> = ({ isOpen, onClose }) => {
  const {
    currentUser,
    clinics,
    currentClinic,
    users,
    allPatients,
    allAppointments,
    allTransactions,
    allLabOrders,
    allInventory,
    allPrescriptions,
    allTreatmentPlans,
    allRooms,
    restoreCompleteDatabase,
    showToast
  } = useClinic();

  const [activeTab, setActiveTab] = useState<'overview' | 'backup_restore' | 'excel_export' | 'snapshots'>('overview');
  const [snapshots, setSnapshots] = useState<DBSnapshot[]>([]);
  const [loadingSnapshots, setLoadingSnapshots] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fullData: FullDatabaseDump['data'] = {
    clinics,
    currentClinicId: currentClinic.id,
    users,
    patients: allPatients,
    appointments: allAppointments,
    transactions: allTransactions,
    labOrders: allLabOrders,
    inventory: allInventory,
    prescriptions: allPrescriptions,
    treatmentPlans: allTreatmentPlans,
    rooms: allRooms
  };

  const loadSnapshotsList = async () => {
    setLoadingSnapshots(true);
    try {
      const list = await getLocalSnapshots();
      setSnapshots(list);
    } catch {
      // ignore
    } finally {
      setLoadingSnapshots(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadSnapshotsList();
      setImportError(null);
      setImportSuccess(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  if (currentUser?.role !== 'super_admin') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs font-cairo animate-fadeIn">
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 mx-auto flex items-center justify-center border border-rose-100 shadow-xs">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-900">صلاحية محظورة (Super Admin فقط)</h3>
            <p className="text-xs text-slate-600 font-medium mt-1.5 leading-relaxed">
              عذراً، عمليات النسخ الاحتياطي الكامل، استرجاع قواعد البيانات وتصدير السجلات الشاملة مقتصرة حصرياً على حساب السوبر آدمن (Super Admin) لضمان أمان وخصوصية البيانات.
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition cursor-pointer"
          >
            إغلاق النافذة
          </button>
        </div>
      </div>
    );
  }

  const handleExportCompleteDatabase = () => {
    try {
      downloadDatabaseBackupFile(fullData);
      showToast('تم تحميل وحفظ ملف قاعدة البيانات الكامل بنجاح 💾');
    } catch (err: any) {
      showToast('حدث خطأ أثناء تحميل ملف قاعدة البيانات');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportError(null);
    setImportSuccess(null);
    setIsProcessing(true);

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        const dump = parseAndValidateDatabaseDump(text);
        
        // Save a safety snapshot first before restoring
        await saveLocalSnapshot(fullData, 'نسخة أمان قبل استرجاع ملف قاعدة بيانات خارجي');

        // Restore into context & IndexedDB
        restoreCompleteDatabase(dump.data);
        
        setImportSuccess(
          `تم استرجاع قاعدة البيانات بنجاح! تشمل ${dump.stats.patientsCount} مريض و ${dump.stats.appointmentsCount} موعد و ${dump.stats.transactionsCount} حركة مالية عبر ${dump.stats.clinicsCount} عيادة.`
        );
        showToast('تم استرجاع وتحديث كافة البيانات في النظام بنجاح ⚡');
        loadSnapshotsList();
      } catch (err: any) {
        setImportError(err.message || 'فشل في قراءة واسترجاع ملف قاعدة البيانات');
      } finally {
        setIsProcessing(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };

    reader.onerror = () => {
      setImportError('حدث خطأ أثناء قراءة الملف من جهازك');
      setIsProcessing(false);
    };

    reader.readAsText(file);
  };

  const handleCreateManualSnapshot = async () => {
    setIsProcessing(true);
    try {
      await saveLocalSnapshot(fullData, 'نسخة احتياطية يدوية من مركز التحكم');
      showToast('تم إنشاء وحفظ نقطة استعادة جديدة في قاعدة البيانات بنجاح ✅');
      await loadSnapshotsList();
    } catch {
      showToast('حدث خطأ أثناء حفظ نقطة الاستعادة');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRestoreSnapshot = async (snapshot: DBSnapshot) => {
    if (!window.confirm(`هل أنت متأكد من استرجاع النسخة المحفوظة بتاريخ (${new Date(snapshot.createdAt).toLocaleString('ar-EG')})؟`)) {
      return;
    }

    setIsProcessing(true);
    try {
      // Save current as safety before restore
      await saveLocalSnapshot(fullData, 'نسخة أمان قبل استرجاع نقطة سابقة');
      restoreCompleteDatabase(snapshot.data);
      showToast('تم استرجاع نقطة الاستعادة بنجاح ⚡');
      await loadSnapshotsList();
    } catch {
      showToast('فشل في استرجاع النقطة المحددة');
    } finally {
      setIsProcessing(false);
    }
  };

  // CSV Exporters
  const handleExportPatientsCSV = () => {
    const headers = [
      'كود المريض',
      'الاسم الكامل',
      'رقم الهاتف',
      'العمر',
      'الجنس',
      'العنوان',
      'تاريخ التسجيل',
      'إجمالي الزيارات',
      'إجمالي المدفوعات (ج.م)',
      'الرصيد المستحق / الباقي (ج.م)',
      'التاريخ الطبي والأمراض المزمنة',
      'كود العيادة'
    ];

    const rows = allPatients.map(p => [
      p.code,
      p.name,
      p.phone,
      p.age || '',
      p.gender === 'male' ? 'ذكر' : 'أنثى',
      p.address || '',
      p.createdAt || '',
      p.totalVisits || 0,
      p.totalSpent || 0,
      p.balanceDue || 0,
      p.medicalHistory?.join(' - ') || 'سليم',
      p.clinicId || currentClinic.id
    ]);

    exportToCSV(headers, rows, `Dentolize_Patients_Export_${new Date().toISOString().slice(0, 10)}`);
    showToast('تم تصدير كشف المرضى إلى ملف Excel/CSV بنجاح 📊');
  };

  const handleExportTransactionsCSV = () => {
    const headers = [
      'رقم الحركة',
      'التاريخ',
      'النوع',
      'المبلغ (ج.م)',
      'التصنيف',
      'اسم المريض',
      'الطبيب المعالج',
      'طريقة الدفع',
      'البيان / الوصف',
      'كود العيادة'
    ];

    const rows = allTransactions.map(t => [
      t.id,
      t.date,
      t.type === 'income' ? 'إيراد / مقبوضات' : 'مصروفات وتشغيل',
      t.amount,
      t.category,
      t.patientName || '',
      t.doctorName || '',
      t.paymentMethod === 'cash' ? 'نقدي (كاش)' : t.paymentMethod === 'card' ? 'فيزا / بطاقة' : t.paymentMethod === 'instapay' ? 'إنستاباي / فودافون كاش' : 'أخرى',
      t.description,
      t.clinicId || currentClinic.id
    ]);

    exportToCSV(headers, rows, `Dentolize_Finance_Transactions_${new Date().toISOString().slice(0, 10)}`);
    showToast('تم تصدير جدول المعاملات المالية إلى Excel/CSV بنجاح 📊');
  };

  const handleExportAppointmentsCSV = () => {
    const headers = [
      'رقم الحجز',
      'تاريخ الموعد',
      'الوقت',
      'اسم المريض',
      'هاتف المريض',
      'الطبيب المعالج',
      'العيادة / الغرفة',
      'نوع الإجراء',
      'حالة الموعد',
      'ملاحظات الحجز'
    ];

    const rows = allAppointments.map(a => [
      a.id,
      a.date,
      a.time,
      a.patientName,
      a.patientPhone,
      a.doctorName,
      a.room,
      a.procedureType || '',
      a.status === 'completed' ? 'تم الكشف' : a.status === 'in_progress' ? 'بالعيادة حالياً' : a.status === 'confirmed' ? 'مؤكد' : a.status === 'waiting' ? 'في الانتظار' : a.status === 'cancelled' ? 'ملغي' : 'غير مؤكد',
      a.notes || ''
    ]);

    exportToCSV(headers, rows, `Dentolize_Appointments_${new Date().toISOString().slice(0, 10)}`);
    showToast('تم تصدير جدول المواعيد إلى Excel/CSV بنجاح 📊');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-xs font-cairo animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 sm:px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base sm:text-lg">مركز إدارة وحفظ قاعدة البيانات</h3>
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-black px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Crown className="w-3 h-3 text-amber-400" />
                  صلاحية السوبر آدمن (Super Admin)
                </span>
                <span className="hidden sm:inline-flex bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-black px-2 py-0.5 rounded-full items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  حفظ فوري دائم 100%
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">
                محرك تخزين IndexedDB فائق السعة + نسخ احتياطي تلقائي وتصدير ملفات بدون أي فقد للبيانات
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 px-4 sm:px-6 bg-slate-50 shrink-0 overflow-x-auto text-xs font-bold py-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'overview'
                ? 'bg-white text-indigo-700 shadow-2xs font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>حالة النظام وملايين السجلات</span>
          </button>

          <button
            onClick={() => setActiveTab('backup_restore')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'backup_restore'
                ? 'bg-white text-indigo-700 shadow-2xs font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileJson className="w-3.5 h-3.5" />
            <span>تصدير واسترجاع ملف قاعدة البيانات (.json)</span>
          </button>

          <button
            onClick={() => setActiveTab('excel_export')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'excel_export'
                ? 'bg-white text-indigo-700 shadow-2xs font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>تصدير إكسل (Excel / CSV)</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('snapshots');
              loadSnapshotsList();
            }}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'snapshots'
                ? 'bg-white text-indigo-700 shadow-2xs font-black'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>نقاط الاستعادة التلقائية ({snapshots.length})</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5 text-slate-800 text-xs">
          {/* Notifications */}
          {importSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 font-bold flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-black text-xs">عملية الاسترجاع تمت بنجاح!</p>
                <p className="text-[11px] font-medium mt-0.5">{importSuccess}</p>
              </div>
            </div>
          )}

          {importError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 font-bold flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-black text-xs">خطأ في استيراد الملف:</p>
                <p className="text-[11px] font-medium mt-0.5">{importError}</p>
              </div>
            </div>
          )}

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              {/* Security & Zero Loss Banner */}
              <div className="bg-linear-to-r from-slate-900 to-indigo-950 text-white p-4 rounded-2xl border border-slate-800 shadow-md">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                      <span className="font-black text-sm sm:text-base text-white">
                        محرك قاعدة بيانات عالي الموثوقية (Zero-Data-Loss Engine)
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 font-medium leading-relaxed">
                      يتم حفظ وتشفير كافة المدخلات والملفات الطبية والمالية تلقائياً في قاعدة بيانات محلية فئوية (IndexedDB)
                      تتحمل ملايين السجلات والعيادات ولا تعتمد على حد الـ 5MB للذاكرة المؤقتة.
                    </p>
                  </div>
                  <button
                    onClick={handleExportCompleteDatabase}
                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl shadow-xs transition flex items-center gap-1.5 shrink-0 self-start sm:self-auto cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>تحميل نسخة قاعدة البيانات كملف</span>
                  </button>
                </div>
              </div>

              {/* Live Collections Matrix */}
              <div>
                <h4 className="font-extrabold text-xs text-slate-800 mb-2 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-indigo-600" />
                  <span>إحصائيات السجلات المحفوظة في قاعدة البيانات الحالية:</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold block">العيادات والفروع</span>
                    <span className="text-lg font-black text-slate-900">{clinics.length}</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">عيادات مسجلة</span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold block">إجمالي المرضى</span>
                    <span className="text-lg font-black text-indigo-600">{allPatients.length}</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">ملف طبي نشط</span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold block">المواعيد والكشوفات</span>
                    <span className="text-lg font-black text-slate-900">{allAppointments.length}</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">موعد مسجل</span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold block">الحركات المالية</span>
                    <span className="text-lg font-black text-emerald-600">{allTransactions.length}</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">إيراد ومصروف</span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold block">خطط العلاج والأسنان</span>
                    <span className="text-lg font-black text-purple-600">{allTreatmentPlans.length}</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">خطة مفصلة</span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold block">الروشتات الطبية</span>
                    <span className="text-lg font-black text-slate-900">{allPrescriptions.length}</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">روشتة علاجية</span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold block">طلبات المعامل</span>
                    <span className="text-lg font-black text-slate-900">{allLabOrders.length}</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">تركيبات وحالات</span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold block">أصناف المستودع</span>
                    <span className="text-lg font-black text-slate-900">{allInventory.length}</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">مستلزم ومادة</span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold block">الأطباء والموظفين</span>
                    <span className="text-lg font-black text-slate-900">{users.length}</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">حساب مستخدم</span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold block">نقاط الاستعادة</span>
                    <span className="text-lg font-black text-amber-600">{snapshots.length}</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">نسخة أمان محلية</span>
                  </div>
                </div>
              </div>

              {/* Quick Actions Row */}
              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  onClick={handleCreateManualSnapshot}
                  disabled={isProcessing}
                  className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-bold rounded-xl border border-indigo-200 transition cursor-pointer flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <span>إنشاء نقطة استعادة فورية الآن</span>
                </button>

                <button
                  onClick={() => setActiveTab('backup_restore')}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl border border-slate-200 transition cursor-pointer flex items-center gap-1.5"
                >
                  <Upload className="w-4 h-4 text-slate-600" />
                  <span>استرجاع أو استيراد ملف خارجي</span>
                </button>

                <button
                  onClick={() => setActiveTab('excel_export')}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl border border-slate-200 transition cursor-pointer flex items-center gap-1.5"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                  <span>تصدير ملفات Excel</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: BACKUP & RESTORE (.JSON) */}
          {activeTab === 'backup_restore' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Export Card */}
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3">
                      <Download className="w-5 h-5" />
                    </div>
                    <h4 className="font-extrabold text-sm text-slate-900 mb-1">
                      تصدير وحفظ قاعدة البيانات كملف كامل (.dentolize.json)
                    </h4>
                    <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                      يقوم بإنشاء ملف شامل لكافة العيادات، المرضى، المخططات، الحسابات، والمواعيد مع طابع زمني دقيق يمكن حفظه على جهازك أو نقله لأي جهاز آخر.
                    </p>
                  </div>

                  <button
                    onClick={handleExportCompleteDatabase}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>تحميل ملف قاعدة البيانات الآن</span>
                  </button>
                </div>

                {/* Import Card */}
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center mb-3">
                      <Upload className="w-5 h-5" />
                    </div>
                    <h4 className="font-extrabold text-sm text-slate-900 mb-1">
                      استرجاع واستيراد قاعدة بيانات من ملف خارجي
                    </h4>
                    <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                      اختر ملف نسخة احتياطية سابقة بتنسيق JSON لاستعادة كامل بيانات النظام فوراً مع إنشاء نسخة أمان تلقائية قبل التطبيق.
                    </p>
                  </div>

                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json,.dentolize.json"
                      onChange={handleFileSelect}
                      className="hidden"
                      id="dbFileInput"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isProcessing}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-extrabold rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      <span>{isProcessing ? 'جاري قراءة واسترجاع الملف...' : 'اختيار ملف الاسترجاع (.json)'}</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl text-amber-800 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-[11px] leading-relaxed">
                  <span className="font-black block">نصيحة أمان:</span>
                  يُوصى بأخذ نسخة احتياطية أسبوعية أو شهرية وتخزينها في مجلد آمن على جهاز الكمبيوتر أو السحابة (Google Drive / OneDrive) لضمان أعلى مستويات الأمان.
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: EXCEL EXPORT */}
          {activeTab === 'excel_export' && (
            <div className="space-y-4">
              <p className="text-slate-600 font-medium text-xs">
                تصدير السجلات إلى ملفات جداول بيانات Excel و CSV متوافقة 100% مع اللغة العربية (UTF-8 BOM) للاستخدام المكتبي أو المحاسبي:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <h5 className="font-extrabold text-xs text-slate-800">سجل المرضى</h5>
                      <span className="text-[10px] text-slate-400 font-bold">{allPatients.length} مريض</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-500">
                    يشمل أرقام الهواتف، السجل الطبي، إجمالي المدفوعات، والأرصدة المستحقة.
                  </p>
                  <button
                    onClick={handleExportPatientsCSV}
                    className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-extrabold rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 text-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>تصدير Excel / CSV</span>
                  </button>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                      <DollarSign className="w-5 h-5" />
                    </div>
                    <div>
                      <h5 className="font-extrabold text-xs text-slate-800">الحركات المالية والخزينة</h5>
                      <span className="text-[10px] text-slate-400 font-bold">{allTransactions.length} حركة</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-500">
                    يشمل الإيرادات، المصروفات، طرق الدفع، اسم المريض والطبيب المعالج.
                  </p>
                  <button
                    onClick={handleExportTransactionsCSV}
                    className="w-full py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-extrabold rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 text-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>تصدير Excel / CSV</span>
                  </button>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                      <h5 className="font-extrabold text-xs text-slate-800">جدول المواعيد والكشوفات</h5>
                      <span className="text-[10px] text-slate-400 font-bold">{allAppointments.length} موعد</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-500">
                    يشمل أوقات الزيارات، الحالات، الغرف، الإجراءات، وملاحظات الحجز.
                  </p>
                  <button
                    onClick={handleExportAppointmentsCSV}
                    className="w-full py-2 bg-purple-50 hover:bg-purple-100 text-purple-800 font-extrabold rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 text-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>تصدير Excel / CSV</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: LOCAL SNAPSHOTS */}
          {activeTab === 'snapshots' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-slate-600 font-medium text-xs">
                  نقاط استعادة تلقائية يتم الاحتفاظ بها في قاعدة البيانات المحلية لاسترجاع النظام لأي حالة سابقة فوراً:
                </p>
                <button
                  onClick={handleCreateManualSnapshot}
                  disabled={isProcessing}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-lg transition cursor-pointer flex items-center gap-1 text-xs"
                >
                  <PlusSnapshotIcon className="w-3.5 h-3.5" />
                  <span>أخذ نقطة الآن</span>
                </button>
              </div>

              {loadingSnapshots ? (
                <div className="p-8 text-center text-slate-500 font-bold">جاري تحميل نقاط الاستعادة...</div>
              ) : snapshots.length === 0 ? (
                <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  لا توجد نقاط استعادة حتى الآن. اضغط على "أخذ نقطة الآن" لإنشاء نقطة استعادة فورية.
                </div>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {snapshots.map((snap) => (
                    <div
                      key={snap.id}
                      className="bg-white p-3 rounded-xl border border-slate-200 hover:border-indigo-300 transition flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-black text-slate-900 text-xs">{snap.reason}</span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(snap.createdAt).toLocaleString('ar-EG')}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-500 font-medium mt-0.5 flex items-center gap-2">
                          <span>👤 {snap.stats?.patientsCount || 0} مريض</span>
                          <span>•</span>
                          <span>📅 {snap.stats?.appointmentsCount || 0} موعد</span>
                          <span>•</span>
                          <span>💰 {snap.stats?.transactionsCount || 0} معاملة</span>
                          <span>•</span>
                          <span>🏥 {snap.stats?.clinicsCount || 1} عيادة</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleRestoreSnapshot(snap)}
                        disabled={isProcessing}
                        className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 font-black rounded-lg border border-amber-200 transition cursor-pointer text-xs flex items-center gap-1 self-end sm:self-auto shrink-0"
                        title="استرجاع هذه النقطة"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-amber-700" />
                        <span>استرجاع هذه الحالة ⚡</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-4 sm:px-6 py-3 border-t border-slate-200 flex items-center justify-between shrink-0 text-xs">
          <div className="text-slate-500 font-semibold flex items-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5 text-indigo-600" />
            <span>نظام تخزين Dentolize الهجين - سعة غير محدودة محلياً وملفات متوافقة</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-extrabold rounded-lg transition cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};

function PlusSnapshotIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  );
}
