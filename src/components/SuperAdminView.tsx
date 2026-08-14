import React, { useState } from 'react';
import { useClinic } from '../context/ClinicContext';
import { Clinic } from '../types';
import { formatDateDMY } from '../utils/dateFormatter';
import {
  Building2,
  Plus,
  Search,
  KeyRound,
  ShieldCheck,
  Users,
  Calendar,
  DollarSign,
  Copy,
  CheckCircle2,
  XCircle,
  AlertCircle,
  AlertTriangle,
  Edit,
  Trash2,
  RotateCcw,
  ExternalLink,
  Crown,
  Sparkles,
  Clock,
  Database,
  HardDrive
} from 'lucide-react';

interface SuperAdminViewProps {
  onOpenDatabaseManager?: () => void;
}

export const SuperAdminView: React.FC<SuperAdminViewProps> = ({ onOpenDatabaseManager }) => {
  const {
    clinics,
    addClinic,
    editClinic,
    deleteClinic,
    resetClinicData,
    switchClinic,
    currentClinic,
    allPatients,
    allAppointments,
    allTransactions,
    showToast
  } = useClinic();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended' | 'expired'>('all');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClinic, setEditingClinic] = useState<Clinic | null>(null);
  const [clinicToDelete, setClinicToDelete] = useState<Clinic | null>(null);
  const [clinicToReset, setClinicToReset] = useState<Clinic | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [branch, setBranch] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [plan, setPlan] = useState<'monthly' | 'yearly' | 'lifetime' | 'trial'>('yearly');
  const [expiry, setExpiry] = useState('2027-12-31');
  const [status, setStatus] = useState<'active' | 'suspended' | 'expired'>('active');
  const [adminUsername, setAdminUsername] = useState('');
  const [adminName, setAdminName] = useState('');
  const [startHour, setStartHour] = useState('09:00');
  const [endHour, setEndHour] = useState('22:00');
  const [slotDuration, setSlotDuration] = useState<number>(30);

  const handleOpenCreate = () => {
    setEditingClinic(null);
    setName('');
    const randomCode = `CLINIC-${Math.floor(100 + Math.random() * 900)}`;
    setCode(randomCode);
    setSubtitle('مركز طب وجراحة الفم والأسنان');
    setBranch('الفرع الرئيسي');
    setPhone('010' + Math.floor(10000000 + Math.random() * 90000000));
    setAddress('القاهرة - مصر');
    setPlan('yearly');
    setExpiry('2027-12-31');
    setStatus('active');
    setAdminUsername('admin_' + randomCode.toLowerCase().replace('-', ''));
    setAdminName('د. مدير العيادة');
    setStartHour('09:00');
    setEndHour('22:00');
    setSlotDuration(30);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (clinic: Clinic) => {
    setEditingClinic(clinic);
    setName(clinic.name);
    setCode(clinic.code);
    setSubtitle(clinic.subtitle || '');
    setBranch(clinic.branch || '');
    setPhone(clinic.phone || '');
    setAddress(clinic.address || '');
    setPlan(clinic.subscriptionPlan);
    setExpiry(clinic.subscriptionExpiry);
    setStatus(clinic.status);
    setAdminUsername(clinic.adminUsername);
    setAdminName(clinic.adminName);
    setStartHour(clinic.startHour || '09:00');
    setEndHour(clinic.endHour || '22:00');
    setSlotDuration(clinic.slotDuration || 30);
    setIsModalOpen(true);
  };

  const handleSaveClinic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) {
      showToast('يرجى كتابة اسم العيادة وكود الترخيص المخصص');
      return;
    }

    if (editingClinic) {
      editClinic(editingClinic.id, {
        name,
        code: code.trim().toUpperCase(),
        subtitle,
        branch,
        phone,
        address,
        subscriptionPlan: plan,
        subscriptionExpiry: expiry,
        status,
        adminUsername,
        adminName,
        startHour,
        endHour,
        slotDuration
      });
    } else {
      addClinic({
        name,
        code: code.trim().toUpperCase(),
        subtitle,
        branch,
        phone,
        address,
        subscriptionPlan: plan,
        subscriptionExpiry: expiry,
        status,
        adminUsername,
        adminName,
        startHour,
        endHour,
        slotDuration
      });
    }

    setIsModalOpen(false);
  };

  const handleCopyCode = (codeToCopy: string) => {
    navigator.clipboard.writeText(codeToCopy);
    setCopiedCode(codeToCopy);
    showToast(`تم نسخ كود العيادة (${codeToCopy}) للرابط أو إرساله للعميل!`);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const filteredClinics = clinics.filter(c => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.adminName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.branch && c.branch.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeClinicsCount = clinics.filter(c => c.status === 'active').length;
  const totalRevenueSystem = allTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 rounded-2xl border border-indigo-900/50 shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Crown className="w-6 h-6 text-amber-400 animate-pulse" />
            <h1 className="text-xl font-black text-white">
              لوحة التحكم الرئيسية والمالك (Super Admin SaaS)
            </h1>
          </div>
          <p className="text-xs text-indigo-200 font-medium max-w-2xl">
            من هنا يمكنك بيع البرنامج لأكثر من عيادة، إصدار أكواد التراخيص (Clinic Codes)، التحكم بالاشتراكات وتصفير أو تعديل بيانات العيادات.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {onOpenDatabaseManager && (
            <button
              onClick={onOpenDatabaseManager}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black px-4 py-2.5 rounded-xl transition shadow-md cursor-pointer border border-emerald-400/40"
            >
              <Database className="w-4 h-4" />
              <span>النسخ الاحتياطي وإدارة قاعدة البيانات</span>
            </button>
          )}

          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black px-4 py-2.5 rounded-xl transition shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ بيع ترخيص / إضافة عيادة جديدة</span>
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center shrink-0 font-bold">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-slate-500 text-xs font-bold">إجمالي العيادات المسجلة</p>
            <p className="text-xl font-extrabold text-slate-900">{clinics.length} عيادات</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center shrink-0 font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-slate-500 text-xs font-bold">الاشتراكات النشطة</p>
            <p className="text-xl font-extrabold text-emerald-600">{activeClinicsCount} عيادة مفعلة</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 bg-sky-50 text-sky-600 rounded-xl flex items-center justify-center shrink-0 font-bold">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-slate-500 text-xs font-bold">إجمالي مرضى النظام</p>
            <p className="text-xl font-extrabold text-slate-900">{allPatients.length} مريضاً</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center shrink-0 font-bold">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-slate-500 text-xs font-bold">إجمالي دخل كافة العيادات</p>
            <p className="text-xl font-extrabold text-slate-900">{totalRevenueSystem.toLocaleString('ar-EG')} ج.م</p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="ابحث باسم العيادة، كود الترخيص، اسم المسؤول..."
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pr-9 pl-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-600">حالة الاشتراك:</span>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as any)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-800 outline-none cursor-pointer"
          >
            <option value="all">كافة العيادات ({clinics.length})</option>
            <option value="active">العيادات المفعلة فقط</option>
            <option value="suspended">المعطلة</option>
            <option value="expired">منتهية الاشتراك</option>
          </select>
        </div>
      </div>

      {/* Clinics Table List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-indigo-600" />
            <span>قائمة العيادات وأكواد التراخيص المباعة ({filteredClinics.length})</span>
          </h2>
          <span className="text-[11px] font-bold text-slate-500">
            العيادة المفتوحة حالياً بالمعاينة: <strong className="text-indigo-600">{currentClinic.name}</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-100 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3">كود العيادة (Clinic Code)</th>
                <th className="p-3">اسم العيادة والفرع</th>
                <th className="p-3">المدير المسؤول والحساب</th>
                <th className="p-3">نوع الاشتراك والانتهاء</th>
                <th className="p-3">إحصائيات العيادة</th>
                <th className="p-3">حالة الاشتراك</th>
                <th className="p-3 text-center">إجراءات المالك (Super Admin)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              {filteredClinics.map(clinic => {
                const isCurrent = clinic.id === currentClinic.id;
                const clinicPatientsCount = allPatients.filter(p => p.clinicId === clinic.id).length;
                const clinicAptsCount = allAppointments.filter(a => a.clinicId === clinic.id).length;

                return (
                  <tr
                    key={clinic.id}
                    className={`hover:bg-indigo-50/30 transition ${isCurrent ? 'bg-indigo-50/50' : ''}`}
                  >
                    {/* Code */}
                    <td className="p-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-black text-indigo-700 bg-indigo-100 px-2.5 py-1 rounded-md text-xs tracking-wider border border-indigo-200">
                          {clinic.code}
                        </span>
                        <button
                          onClick={() => handleCopyCode(clinic.code)}
                          className="p-1 text-slate-400 hover:text-indigo-600 rounded transition cursor-pointer"
                          title="نسخ كود الترخيص"
                        >
                          {copiedCode === clinic.code ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>

                    {/* Clinic Name & Info */}
                    <td className="p-3">
                      <div>
                        <div className="font-extrabold text-slate-900 flex items-center gap-1.5">
                          <span>{clinic.name}</span>
                          {isCurrent && (
                            <span className="bg-indigo-600 text-white text-[9px] px-1.5 py-0.5 rounded font-bold">
                              المعروض حالياً
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 font-medium">
                          {clinic.branch} | هاتف: {clinic.phone}
                        </div>
                      </div>
                    </td>

                    {/* Admin User */}
                    <td className="p-3">
                      <div>
                        <div className="font-bold text-slate-900">{clinic.adminName}</div>
                        <div className="text-[11px] font-mono text-slate-500">
                          user: <span className="text-slate-800 font-bold">{clinic.adminUsername}</span>
                        </div>
                      </div>
                    </td>

                    {/* Plan & Expiry */}
                    <td className="p-3">
                      <div>
                        <span className="inline-block bg-slate-100 text-slate-800 px-2 py-0.5 rounded text-[11px] font-bold mb-0.5">
                          {clinic.subscriptionPlan === 'yearly' && 'سنوي (Yearly)'}
                          {clinic.subscriptionPlan === 'monthly' && 'شهري (Monthly)'}
                          {clinic.subscriptionPlan === 'lifetime' && 'مدى الحياة (Lifetime)'}
                          {clinic.subscriptionPlan === 'trial' && 'تجريبي (Trial)'}
                        </span>
                        <div className="text-[11px] text-slate-500 font-medium font-mono">
                          ينتهي: {formatDateDMY(clinic.subscriptionExpiry)}
                        </div>
                      </div>
                    </td>

                    {/* Stats */}
                    <td className="p-3">
                      <div className="flex items-center gap-2 text-[11px] font-bold text-slate-600">
                        <span>{clinicPatientsCount} مريض</span>
                        <span>•</span>
                        <span>{clinicAptsCount} موعد</span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="p-3">
                      {clinic.status === 'active' && (
                        <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full text-[11px] font-extrabold border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>نشط</span>
                        </span>
                      )}
                      {clinic.status === 'suspended' && (
                        <span className="inline-flex items-center gap-1 text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full text-[11px] font-extrabold border border-rose-200">
                          <XCircle className="w-3 h-3" />
                          <span>معطل</span>
                        </span>
                      )}
                      {clinic.status === 'expired' && (
                        <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full text-[11px] font-extrabold border border-amber-200">
                          <AlertCircle className="w-3 h-3" />
                          <span>منتهي</span>
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => switchClinic(clinic.id)}
                          className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold transition cursor-pointer ${
                            isCurrent
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                          }`}
                          title="دخول ومعاينة عيادة العميل"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>{isCurrent ? 'نشط الآن' : 'دخول'}</span>
                        </button>

                        <button
                          onClick={() => handleOpenEdit(clinic)}
                          className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition cursor-pointer"
                          title="تعديل بيانات العيادة والترخيص"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => setClinicToReset(clinic)}
                          className="p-1.5 text-slate-600 hover:text-amber-600 hover:bg-amber-50 rounded-md transition cursor-pointer"
                          title="تصفير بيانات العيادة ومسح السجلات"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => setClinicToDelete(clinic)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition cursor-pointer"
                          title="حذف العيادة"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredClinics.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-400 text-xs font-bold">
                    لا توجد عيادات مطابقة للبحث. اضغط "+ بيع ترخيص / إضافة عيادة جديدة" لإضافة أول عيادة جديدة.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add / Edit Clinic */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <span>{editingClinic ? 'تعديل بيانات العيادة والترخيص' : 'تسجيل عيادة جديدة وإصدار ترخيص (Sell Subscription)'}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveClinic} className="space-y-4 text-xs font-bold">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1">اسم العيادة (Clinic Name): *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="مثال: عيادات التاج الذهبي"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-indigo-600"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 mb-1">كود الترخيص / العيادة (Clinic Code): *</label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-indigo-600 absolute right-3 top-2.5" />
                    <input
                      type="text"
                      value={code}
                      onChange={e => setCode(e.target.value.toUpperCase())}
                      placeholder="OCTOBER-101"
                      className="w-full bg-indigo-50/50 border border-indigo-300 rounded-lg pr-9 pl-3 py-2 text-indigo-900 font-mono font-bold outline-none focus:bg-white focus:border-indigo-600"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1">التخصص / الوصف:</label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={e => setSubtitle(e.target.value)}
                    placeholder="مركز طب وجراحة الفم والأسنان"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-indigo-600"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 mb-1">الفرع / المدينة:</label>
                  <input
                    type="text"
                    value={branch}
                    onChange={e => setBranch(e.target.value)}
                    placeholder="فرع الشيخ زايد"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-indigo-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1">رقم الهاتف:</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="01012345678"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-indigo-600"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 mb-1">العنوان التفصيلي:</label>
                  <input
                    type="text"
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    placeholder="القاهرة - مصر"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-indigo-600"
                  />
                </div>
              </div>

              <div className="border-t border-slate-200 pt-3">
                <p className="text-slate-800 font-extrabold mb-2 text-xs">بيانات المدير المسؤول للعيادة (Clinic Admin Account):</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 mb-1">اسم مدير العيادة:</label>
                    <input
                      type="text"
                      value={adminName}
                      onChange={e => setAdminName(e.target.value)}
                      placeholder="د. أحمد خليل"
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 mb-1">اسم المستخدم للعيادة (Username):</label>
                    <input
                      type="text"
                      value={adminUsername}
                      onChange={e => setAdminUsername(e.target.value)}
                      placeholder="admin"
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-indigo-600"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-3">
                <p className="text-slate-800 font-extrabold mb-2 text-xs">تفاصيل خطة الاشتراك والترخيص:</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-700 mb-1">نوع الخطة:</label>
                    <select
                      value={plan}
                      onChange={e => setPlan(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-indigo-600 cursor-pointer"
                    >
                      <option value="yearly">سنوي (Yearly)</option>
                      <option value="monthly">شهري (Monthly)</option>
                      <option value="lifetime">مدى الحياة (Lifetime)</option>
                      <option value="trial">تجريبي (Trial)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 mb-1">تاريخ الانتهاء:</label>
                    <input
                      type="date"
                      value={expiry}
                      onChange={e => setExpiry(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 mb-1">حالة الترخيص:</label>
                    <select
                      value={status}
                      onChange={e => setStatus(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none focus:bg-white focus:border-indigo-600 cursor-pointer"
                    >
                      <option value="active">نشطة ومفعلة (Active)</option>
                      <option value="suspended">معطلة (Suspended)</option>
                      <option value="expired">منتهية (Expired)</option>
                    </select>
                  </div>
                </div>

                {/* Working Hours Configuration */}
                <div className="bg-indigo-50/70 p-3 rounded-xl border border-indigo-100 space-y-2 text-xs">
                  <div className="font-bold text-indigo-900 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-indigo-600" />
                    <span>ساعات العمل الرسمية للعيادة:</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-slate-600 mb-1 text-[11px]">بدء العمل:</label>
                      <input
                        type="time"
                        value={startHour}
                        onChange={e => setStartHour(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 font-mono font-bold text-slate-900 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1 text-[11px]">نهاية العمل:</label>
                      <input
                        type="time"
                        value={endHour}
                        onChange={e => setEndHour(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 font-mono font-bold text-slate-900 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1 text-[11px]">مدة السلوت:</label>
                      <select
                        value={slotDuration}
                        onChange={e => setSlotDuration(Number(e.target.value))}
                        className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 font-bold text-slate-900 outline-none"
                      >
                        <option value={15}>15 دقيقة</option>
                        <option value={20}>20 دقيقة</option>
                        <option value={30}>30 دقيقة</option>
                        <option value={45}>45 دقيقة</option>
                        <option value={60}>60 دقيقة</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-extrabold cursor-pointer shadow-md"
                >
                  {editingClinic ? 'حفظ التعديلات' : 'إصدار الترخيص وتفعيل العيادة'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Clinic Confirmation Modal */}
      {clinicToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 font-cairo">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-2">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-base font-extrabold text-slate-900">
                تأكيد حذف عيادة وترخيص العميل
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                هل أنت متأكد من رغبتك في حذف عيادة{' '}
                <span className="font-black text-rose-700">({clinicToDelete.name})</span>{' '}
                بكود ترخيص <span className="font-mono font-bold text-slate-900">({clinicToDelete.code})</span> نهائياً؟
              </p>
              <p className="text-[11px] text-rose-600 font-bold bg-rose-50 p-2 rounded-lg border border-rose-200">
                ⚠️ تنبيه: سيتم حذف كافة الحسابات والمواعيد والملفات المرتبطة بهذه العيادة نهائياً ولا يمكن التراجع.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setClinicToDelete(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteClinic(clinicToDelete.id);
                  showToast(`تم حذف عيادة (${clinicToDelete.name}) بنجاح`);
                  setClinicToDelete(null);
                }}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-extrabold text-xs transition shadow-md shadow-rose-600/20 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>نعم، حذف نهائياً</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Clinic Data Confirmation Modal */}
      {clinicToReset && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 font-cairo">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-2">
              <RotateCcw className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-base font-extrabold text-slate-900">
                تأكيد تصفير وسحب سجلات العيادة
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                هل أنت متأكد من تصفير وسحب كافة السجلات لعيادة{' '}
                <span className="font-black text-amber-700">({clinicToReset.name})</span>؟
              </p>
              <p className="text-[11px] text-amber-800 font-bold bg-amber-50 p-2 rounded-lg border border-amber-200">
                ⚠️ سيتم مسح المواعيد والمعاملات المالية والمخزن وإعادة العيادة إلى حالة البداية النظيفة مع الاحتفاظ بملفات المرضى الأساسية.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setClinicToReset(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => {
                  resetClinicData(clinicToReset.id);
                  showToast(`تم تصفير سجلات عيادة (${clinicToReset.name}) بنجاح`);
                  setClinicToReset(null);
                }}
                className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-extrabold text-xs transition shadow-md shadow-amber-600/20 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>تأكيد التصفير</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
