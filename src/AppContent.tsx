import React, { useState } from 'react';
import { useClinic } from './context/ClinicContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { CalendarView } from './components/CalendarView';
import { PatientsView } from './components/PatientsView';
import { FinanceView } from './components/FinanceView';
import { LabOrdersView } from './components/LabOrdersView';
import { InventoryView } from './components/InventoryView';
import { PrescriptionsView } from './components/PrescriptionsView';
import { UsersView } from './components/UsersView';
import { PartnersView } from './components/PartnersView';
import { SuperAdminView } from './components/SuperAdminView';
import { AppointmentModal } from './components/AppointmentModal';
import { PatientModal } from './components/PatientModal';
import { TransactionModal } from './components/TransactionModal';
import { DatabaseManagerModal } from './components/DatabaseManagerModal';
import { LoginModal } from './components/LoginModal';
import { Patient } from './types';
import { Settings, ShieldCheck, KeyRound, Building, Phone, Database, HardDrive, ShieldAlert, Download } from 'lucide-react';

export const AppContent: React.FC = () => {
  const { currentUser, activeTab, setActiveTab, showToast, clearAllData, currentClinic, updateClinicInfo } = useClinic();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modals state
  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
  const [slotTime, setSlotTime] = useState<string>('09:00 ص');
  const [slotRoom, setSlotRoom] = useState<string>('clinic A');
  const [bookingProcedureType, setBookingProcedureType] = useState<string>('كشف جديد');

  const [isPatientModalOpen, setIsPatientModalOpen] = useState(false);
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [isDatabaseModalOpen, setIsDatabaseModalOpen] = useState(false);

  const [selectedPatientForView, setSelectedPatientForView] = useState<string | undefined>();

  if (!currentUser) {
    return <LoginModal />;
  }

  const handleOpenBookingForSlot = (timeSlot: string, room: string) => {
    setSlotTime(timeSlot);
    setSlotRoom(room);
    setBookingProcedureType('كشف جديد');
    setIsAppointmentModalOpen(true);
  };

  const handleOpenBookingForPatient = (patient: Patient, procedureType?: string) => {
    setSelectedPatientForView(patient.id);
    setBookingProcedureType(procedureType || 'كشف جديد');
    setIsAppointmentModalOpen(true);
  };

  const handleOpenPrescriptionForPatient = (patient: Patient) => {
    setSelectedPatientForView(patient.id);
    setActiveTab('prescriptions');
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case 'super_admin':
        return <SuperAdminView onOpenDatabaseManager={() => setIsDatabaseModalOpen(true)} />;
      case 'calendar':
        return <CalendarView onOpenBookingForSlot={handleOpenBookingForSlot} />;
      case 'patients':
        return (
          <PatientsView
            onOpenNewPatient={() => setIsPatientModalOpen(true)}
            onOpenBookingForPatient={handleOpenBookingForPatient}
            onOpenPrescriptionForPatient={handleOpenPrescriptionForPatient}
            selectedPatientId={selectedPatientForView}
          />
        );
      case 'finance':
        if (currentUser?.role !== 'admin' && currentUser?.role !== 'accountant' && currentUser?.role !== 'super_admin') {
          return (
            <div className="bg-white p-8 rounded-2xl border border-rose-200 shadow-sm max-w-lg mx-auto my-12 text-center space-y-4 font-cairo">
              <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 mx-auto flex items-center justify-center">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-extrabold text-lg text-slate-900">غير مصرح بالوصول للشاشة المالية</h3>
                <p className="text-xs text-slate-600 font-medium mt-1">
                  عذراً، قسم الحسابات والدخل متاح فقط لمدير النظام (Admin) والمحاسب المالي.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('calendar')}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg transition cursor-pointer"
              >
                العودة لجدول المواعيد
              </button>
            </div>
          );
        }
        return (
          <FinanceView
            onOpenNewTransaction={() => setIsTransactionModalOpen(true)}
            onNavigateToPatient={(id) => {
              setSelectedPatientForView(id);
              setActiveTab('patients');
            }}
          />
        );
      case 'lab':
        return <LabOrdersView />;
      case 'inventory':
        return <InventoryView />;
      case 'prescriptions':
        return <PrescriptionsView preselectedPatientId={selectedPatientForView} />;
      case 'users':
        if (currentUser?.role !== 'admin' && currentUser?.role !== 'super_admin') {
          return (
            <div className="bg-white p-8 rounded-2xl border border-rose-200 shadow-sm max-w-lg mx-auto my-12 text-center space-y-4 font-cairo">
              <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 mx-auto flex items-center justify-center">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-extrabold text-lg text-slate-900">غير مصرح بالوصول لشاشة الموظفين</h3>
                <p className="text-xs text-slate-600 font-medium mt-1">
                  عذراً، صلاحية إدارة الحسابات والوحدات والصلاحيات خاصة بمدير النظام (Admin) فقط.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('calendar')}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg transition cursor-pointer"
              >
                العودة لجدول المواعيد
              </button>
            </div>
          );
        }
        return <UsersView />;
      case 'partners':
        return <PartnersView />;
      case 'settings':
        if (currentUser?.role !== 'admin' && currentUser?.role !== 'super_admin') {
          return (
            <div className="bg-white p-8 rounded-2xl border border-rose-200 shadow-sm max-w-lg mx-auto my-12 text-center space-y-4 font-cairo">
              <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 mx-auto flex items-center justify-center">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-extrabold text-lg text-slate-900">غير مصرح بالوصول للإعدادات</h3>
                <p className="text-xs text-slate-600 font-medium mt-1">
                  عذراً، إعدادات النظام والفرع متاحة فقط لمدير النظام (Admin).
                </p>
              </div>
              <button
                onClick={() => setActiveTab('calendar')}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg transition cursor-pointer"
              >
                العودة لجدول المواعيد
              </button>
            </div>
          );
        }
        return (
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4 max-w-2xl text-xs">
            <div className="flex items-center gap-3 border-b pb-3">
              <Settings className="w-6 h-6 text-sky-600" />
              <div>
                <h3 className="font-extrabold text-base text-slate-800">إعدادات العيادة والترخيص</h3>
                <p className="text-slate-500">تخصيص بيانات المركز، الفرع، وكود الترخيص المخصص للعيادة</p>
              </div>
            </div>

            <div className="space-y-3 font-bold">
              <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-100 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-indigo-700 block font-bold">كود الترخيص الخاص بهذه العيادة:</span>
                  <span className="text-lg font-mono font-black text-indigo-900">{currentClinic.code}</span>
                </div>
                <div className="text-left">
                  <span className="text-[11px] text-slate-600 block">تاريخ الانتهاء:</span>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                    {currentClinic.subscriptionExpiry}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 mb-1">اسم العيادة / المركز الطبي:</label>
                <input
                  type="text"
                  defaultValue={currentClinic.name}
                  id="clinicNameInput"
                  className="w-full p-2 border rounded-lg bg-slate-50 font-bold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1">اسم الفرع / المدينة:</label>
                  <input
                    type="text"
                    defaultValue={currentClinic.branch}
                    id="clinicBranchInput"
                    className="w-full p-2 border rounded-lg bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 mb-1">رقم هاتف العيادة:</label>
                  <input
                    type="text"
                    defaultValue={currentClinic.phone}
                    id="clinicPhoneInput"
                    className="w-full p-2 border rounded-lg bg-slate-50"
                  />
                </div>
              </div>

              <div className="pt-3 border-t flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    const nameEl = document.getElementById('clinicNameInput') as HTMLInputElement;
                    const branchEl = document.getElementById('clinicBranchInput') as HTMLInputElement;
                    const phoneEl = document.getElementById('clinicPhoneInput') as HTMLInputElement;
                    updateClinicInfo({
                      name: nameEl?.value,
                      branch: branchEl?.value,
                      phone: phoneEl?.value
                    });
                  }}
                  className="px-4 py-2 bg-indigo-600 text-white font-extrabold rounded-md hover:bg-indigo-500 shadow-2xs transition cursor-pointer"
                >
                  حفظ الإعدادات
                </button>
                <button
                  onClick={clearAllData}
                  className="px-4 py-2 bg-rose-600 text-white font-bold rounded-md hover:bg-rose-500 shadow-2xs transition cursor-pointer"
                >
                  تصفير بيانات العيادة (Reset Data)
                </button>
              </div>
            </div>

            {/* Database & Data Integrity Card - Restricted to Super Admin */}
            {currentUser?.role === 'super_admin' ? (
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100">
                      <Database className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-black text-slate-900 text-base">محرك قاعدة البيانات والنسخ الاحتياطي (Zero Data Loss)</h3>
                        <span className="bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          خاص بالسوبر آدمن
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">تخزين دائم في ملفات المتصفح وقاعدة البيانات IndexedDB مع سعة غير محدودة وتصدير/استيراد فوري</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsDatabaseModalOpen(true)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-lg shadow-2xs transition flex items-center gap-2 cursor-pointer"
                  >
                    <HardDrive className="w-4 h-4" />
                    <span>فتح مركز النسخ الاحتياطي وقاعدة البيانات</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/70">
                    <div className="text-[11px] font-bold text-slate-500">حالة التخزين الفوري</div>
                    <div className="text-sm font-black text-emerald-700 mt-1 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span>IndexedDB نشط ومؤمّن</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/70">
                    <div className="text-[11px] font-bold text-slate-500">سعة استيعاب المرضى</div>
                    <div className="text-sm font-black text-indigo-700 mt-1">
                      أكثر من مليار سجل مريض
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/70">
                    <div className="text-[11px] font-bold text-slate-500">النسخ الاحتياطي اليدوي</div>
                    <div className="text-sm font-black text-slate-800 mt-1">
                      تصدير واسترجاع .JSON & .CSV
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-slate-600 flex items-center justify-between text-xs font-medium">
                <div className="flex items-center gap-2.5">
                  <Database className="w-4 h-4 text-slate-400" />
                  <span>النسخ الاحتياطي وقاعدة البيانات مدارة مركزياً عبر مالك النظام (Super Admin).</span>
                </div>
                <span className="text-[11px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-bold">
                  محمي ومؤمّن
                </span>
              </div>
            )}
          </div>
        );
      default:
        return <CalendarView onOpenBookingForSlot={handleOpenBookingForSlot} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex flex-col font-cairo">
      {/* Sidebar Navigation */}
      <Sidebar
        mobileOpen={mobileMenuOpen}
        setMobileOpen={setMobileMenuOpen}
        onOpenDatabaseManager={() => setIsDatabaseModalOpen(true)}
      />

      {/* Main Content Area */}
      <div className="lg:pr-64 flex-1 flex flex-col min-w-0 transition-all">
        {/* Header Bar */}
        <Header
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenNewAppointment={() => setIsAppointmentModalOpen(true)}
          onOpenNewPatient={() => setIsPatientModalOpen(true)}
          onOpenNewTransaction={() => setIsTransactionModalOpen(true)}
          onOpenDatabaseManager={() => setIsDatabaseModalOpen(true)}
          onSelectPatient={id => {
            setSelectedPatientForView(id);
            setActiveTab('patients');
          }}
        />

        {/* Dynamic View Route */}
        <main className="p-3 md:p-4 flex-1 overflow-y-auto">{renderActiveView()}</main>
      </div>

      {/* Modals Popups */}
      <AppointmentModal
        isOpen={isAppointmentModalOpen}
        onClose={() => setIsAppointmentModalOpen(false)}
        initialTimeSlot={slotTime}
        initialRoom={slotRoom}
        initialPatientId={selectedPatientForView}
        initialProcedureType={bookingProcedureType}
      />

      <PatientModal
        isOpen={isPatientModalOpen}
        onClose={() => setIsPatientModalOpen(false)}
      />

      <TransactionModal
        isOpen={isTransactionModalOpen}
        onClose={() => setIsTransactionModalOpen(false)}
      />

      <DatabaseManagerModal
        isOpen={isDatabaseModalOpen}
        onClose={() => setIsDatabaseModalOpen(false)}
      />
    </div>
  );
};
