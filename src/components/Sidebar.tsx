import React, { useState } from 'react';
import { useClinic } from '../context/ClinicContext';
import {
  Home,
  Calendar,
  Users,
  FlaskConical,
  CircleDollarSign,
  Boxes,
  FileText,
  UserCog,
  Settings,
  HelpCircle,
  LogOut,
  ChevronDown,
  Building2,
  Crown,
  Database,
  Bell,
  BarChart3,
  Receipt,
  Wallet,
  ArrowDownRight,
  CreditCard,
  Building,
  History,
  FileCheck2,
  ArrowUpDown
} from 'lucide-react';

interface SidebarProps {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  onOpenDatabaseManager?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, setMobileOpen, onOpenDatabaseManager }) => {
  const {
    activeTab,
    setActiveTab,
    currentUser,
    logout,
    inventory,
    labOrders,
    clinicInfo,
    clinics,
    currentClinic,
    switchClinic
  } = useClinic();

  const [financeSubmenuOpen, setFinanceSubmenuOpen] = useState(true);

  const lowStockCount = inventory.filter(i => i.quantity <= i.minQuantity).length;
  const pendingLabCount = labOrders.filter(l => l.status === 'requested' || l.status === 'sent').length;

  const isSuperAdmin = currentUser?.role === 'super_admin';

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-[#001724]/70 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        id="sidebar"
        className={`fixed top-0 bottom-0 right-0 z-50 w-60 bg-[#002235] text-white flex flex-col transition-transform duration-300 ease-in-out shrink-0 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Dentolize Top Header / Clinic Switcher in Sidebar */}
        <div className="p-3 bg-[#001b2a] border-b border-[#003652] flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <button
              onClick={() => {
                if (isSuperAdmin && clinics.length > 1) {
                  const nextIndex = (clinics.findIndex(c => c.id === currentClinic.id) + 1) % clinics.length;
                  switchClinic(clinics[nextIndex].id);
                }
              }}
              className="flex items-center justify-between w-full text-xs font-bold text-sky-100 hover:text-white px-2 py-1.5 rounded-lg bg-[#002f47]/70 hover:bg-[#003b5a] transition cursor-pointer border border-sky-400/20"
              title="تبديل الفرع أو العيادة"
            >
              <span className="truncate font-numeric">{currentClinic.name || '...Lavilla october'}</span>
              <ArrowUpDown className="w-3.5 h-3.5 text-sky-300 shrink-0 ml-1" />
            </button>
          </div>
        </div>

        {/* Super Admin Status Badge */}
        {isSuperAdmin && (
          <div className="px-3 pt-2">
            <button
              onClick={() => {
                setActiveTab('super_admin');
                setMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-black transition cursor-pointer border ${
                activeTab === 'super_admin'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-400/50'
                  : 'bg-amber-500/10 text-amber-300/90 border-amber-500/20 hover:bg-amber-500/15'
              }`}
            >
              <div className="flex items-center gap-2">
                <Crown className="w-3.5 h-3.5 text-amber-400" />
                <span>إدارة السحابة (Super)</span>
              </div>
              <span className="text-[10px] bg-amber-500/30 text-amber-200 px-1.5 py-0.2 rounded font-numeric">
                {clinics.length}
              </span>
            </button>
          </div>
        )}

        {/* Navigation Links (Matching Dentolize Screenshots) */}
        <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-0.5 text-xs">
          {/* اللوحة الرئيسية */}
          <button
            onClick={() => {
              setActiveTab('dashboard');
              setMobileOpen(false);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-[#005077] text-white font-bold'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Home className="w-4 h-4 text-sky-300 shrink-0" />
            <span>اللوحة الرئيسية</span>
          </button>

          {/* المواعيد */}
          <button
            onClick={() => {
              setActiveTab('calendar');
              setMobileOpen(false);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition cursor-pointer ${
              activeTab === 'calendar'
                ? 'bg-[#005077] text-white font-bold'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Calendar className="w-4 h-4 text-sky-300 shrink-0" />
            <span>المواعيد</span>
          </button>

          {/* المرضى (Active State in Screenshot 2) */}
          <button
            onClick={() => {
              setActiveTab('patients');
              setMobileOpen(false);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition cursor-pointer ${
              activeTab === 'patients'
                ? 'bg-[#005077] text-white font-bold shadow-xs'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4 text-sky-300 shrink-0" />
            <span>المرضى</span>
          </button>

          {/* تنبيهات المريض */}
          <button
            onClick={() => {
              setActiveTab('prescriptions');
              setMobileOpen(false);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition cursor-pointer ${
              activeTab === 'prescriptions'
                ? 'bg-[#005077] text-white font-bold'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Bell className="w-4 h-4 text-sky-300 shrink-0" />
            <span>تنبيهات المريض</span>
          </button>

          {/* طلبات المعمل */}
          <button
            onClick={() => {
              setActiveTab('lab');
              setMobileOpen(false);
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg font-medium transition cursor-pointer ${
              activeTab === 'lab'
                ? 'bg-[#005077] text-white font-bold'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <FlaskConical className="w-4 h-4 text-sky-300 shrink-0" />
              <span>طلبات المعمل</span>
            </div>
            <span className="w-5 h-5 rounded-full bg-[#e11d48] text-white text-[10px] font-black flex items-center justify-center font-numeric">
              {pendingLabCount > 0 ? pendingLabCount : 1}
            </span>
          </button>

          {/* الحسابات (Expandable Menu with Invoices, Payments, Expenses) */}
          <div>
            <button
              onClick={() => {
                setActiveTab('finance');
                setFinanceSubmenuOpen(!financeSubmenuOpen);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg font-medium transition cursor-pointer ${
                activeTab === 'finance'
                  ? 'bg-[#005077] text-white font-bold'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <CircleDollarSign className="w-4 h-4 text-sky-300 shrink-0" />
                <span>الحسابات</span>
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-sky-300 transition-transform duration-200 ${
                  financeSubmenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Submenu for Finance / Invoices */}
            {financeSubmenuOpen && (
              <div className="pr-7 pl-2 py-1 space-y-0.5 border-r border-[#00486b] mr-4 my-1">
                <button
                  onClick={() => {
                    setActiveTab('finance');
                    setMobileOpen(false);
                  }}
                  className="w-full text-right py-1.5 px-2.5 rounded text-[11px] font-semibold text-sky-200 hover:text-white hover:bg-white/5 transition"
                >
                  الفواتير
                </button>
                <button
                  onClick={() => {
                    setActiveTab('finance');
                    setMobileOpen(false);
                  }}
                  className="w-full text-right py-1.5 px-2.5 rounded text-[11px] font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition"
                >
                  المدفوعات
                </button>
                <button
                  onClick={() => {
                    setActiveTab('finance');
                    setMobileOpen(false);
                  }}
                  className="w-full text-right py-1.5 px-2.5 rounded text-[11px] font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition"
                >
                  المصروفات
                </button>
                <button
                  onClick={() => {
                    setActiveTab('finance');
                    setMobileOpen(false);
                  }}
                  className="w-full text-right py-1.5 px-2.5 rounded text-[11px] font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition"
                >
                  مدفوعات المصروفات
                </button>
                <button
                  onClick={() => {
                    setActiveTab('finance');
                    setMobileOpen(false);
                  }}
                  className="w-full text-right py-1.5 px-2.5 rounded text-[11px] font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition"
                >
                  الدخل
                </button>
                <button
                  onClick={() => {
                    setActiveTab('finance');
                    setMobileOpen(false);
                  }}
                  className="w-full text-right py-1.5 px-2.5 rounded text-[11px] font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition"
                >
                  الخزانة
                </button>
              </div>
            )}
          </div>

          {/* المخزن (with 99+ badge) */}
          <button
            onClick={() => {
              setActiveTab('inventory');
              setMobileOpen(false);
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg font-medium transition cursor-pointer ${
              activeTab === 'inventory'
                ? 'bg-[#005077] text-white font-bold'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Boxes className="w-4 h-4 text-sky-300 shrink-0" />
              <span>المخزن</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="px-1.5 py-0.2 rounded-full bg-[#e11d48] text-white text-[10px] font-black font-numeric">
                99+
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-sky-300/70" />
            </div>
          </button>

          {/* الشركاء والتأمين الطبي */}
          <button
            onClick={() => {
              setActiveTab('partners');
              setMobileOpen(false);
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg font-medium transition cursor-pointer ${
              activeTab === 'partners'
                ? 'bg-[#005077] text-white font-bold'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Building className="w-4 h-4 text-sky-300 shrink-0" />
              <span>الشركاء والتأمين الطبي</span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-sky-300/70" />
          </button>

          {/* الموظفين والصلاحيات */}
          <button
            onClick={() => {
              setActiveTab('users');
              setMobileOpen(false);
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg font-medium transition cursor-pointer ${
              activeTab === 'users'
                ? 'bg-[#005077] text-white font-bold'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <UserCog className="w-4 h-4 text-sky-300 shrink-0" />
              <span>الموظفين والصلاحيات</span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-sky-300/70" />
          </button>

          {/* إعدادات */}
          <button
            onClick={() => {
              setActiveTab('settings');
              setMobileOpen(false);
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg font-medium transition cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-[#005077] text-white font-bold'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Settings className="w-4 h-4 text-sky-300 shrink-0" />
              <span>إعدادات</span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-sky-300/70" />
          </button>

          {/* السجلات */}
          <button
            onClick={() => {
              setActiveTab('prescriptions');
              setMobileOpen(false);
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg font-medium text-slate-300 hover:bg-white/5 hover:text-white transition cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <History className="w-4 h-4 text-sky-300 shrink-0" />
              <span>السجلات</span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-sky-300/70" />
          </button>

          {/* التحليلات */}
          <button
            onClick={() => {
              setActiveTab('dashboard');
              setMobileOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium text-slate-300 hover:bg-white/5 hover:text-white transition cursor-pointer"
          >
            <BarChart3 className="w-4 h-4 text-sky-300 shrink-0" />
            <span>التحليلات</span>
          </button>
        </nav>

        {/* Dentolize Sidebar Footer */}
        <div className="p-3 border-t border-[#003652] space-y-1.5 bg-[#001b2a]">
          {/* Database modal for Super admin */}
          {onOpenDatabaseManager && isSuperAdmin && (
            <button
              onClick={() => {
                onOpenDatabaseManager();
                setMobileOpen(false);
              }}
              className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-950/40 rounded-lg transition border border-emerald-800/40 cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-emerald-400" />
                <span>قاعدة البيانات والنسخ</span>
              </div>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-numeric font-bold">
                سوبر
              </span>
            </button>
          )}

          {/* الدعم الفني (Support with 10 badge) */}
          <button
            onClick={() => alert('خدمة الدعم الفني المباشر متوفرة على مدار الساعة')}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white transition cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <HelpCircle className="w-4 h-4 text-sky-300 shrink-0" />
              <span>الدعم الفني</span>
            </div>
            <span className="px-1.5 py-0.2 rounded-full bg-[#e11d48] text-white text-[10px] font-black font-numeric">
              10
            </span>
          </button>

          {/* تسجيل الخروج */}
          <button
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-rose-950/40 hover:text-rose-300 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-rose-400 shrink-0" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>
    </>
  );
};

