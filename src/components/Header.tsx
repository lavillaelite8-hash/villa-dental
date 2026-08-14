import React, { useState, useRef } from 'react';
import { useClinic } from '../context/ClinicContext';
import { formatDateDMY } from '../utils/dateFormatter';
import { TODAY_DATE } from '../mockData';
import {
  Menu,
  Search,
  Plus,
  Calendar as CalendarIcon,
  UserPlus,
  Receipt,
  Bell,
  User as UserIcon,
  X,
  LogOut,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
  Database,
  Clock,
  SlidersHorizontal,
  ListFilter,
  Layers
} from 'lucide-react';

interface HeaderProps {
  onOpenMobileMenu: () => void;
  onOpenNewAppointment: () => void;
  onOpenNewPatient: () => void;
  onOpenNewTransaction: () => void;
  onSelectPatient: (patientId: string) => void;
  onOpenDatabaseManager?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMobileMenu,
  onOpenNewAppointment,
  onOpenNewPatient,
  onOpenNewTransaction,
  onSelectPatient,
  onOpenDatabaseManager,
}) => {
  const {
    currentUser,
    logout,
    selectedDate,
    setSelectedDate,
    patients,
    activeTab,
    setActiveTab,
    clinicInfo,
    toastMessage
  } = useClinic();

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);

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

  const filteredPatients = searchQuery.trim()
    ? patients.filter(
        p =>
          p.name.includes(searchQuery.trim()) ||
          p.phone.includes(searchQuery.trim()) ||
          p.code.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
    : [];

  const handlePatientClick = (patientId: string) => {
    onSelectPatient(patientId);
    setActiveTab('patients');
    setSearchQuery('');
    setShowSearchResults(false);
  };

  return (
    <header className="h-14 bg-[#00486b] text-white flex items-center justify-between px-3 sm:px-5 shrink-0 relative z-30 shadow-md">
      {/* Right side (RTL Start): Mobile Menu Toggle & Dentolize Clinic Header / Brand */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="h-8 w-8 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 rounded-lg lg:hidden shrink-0 transition cursor-pointer"
          title="القائمة"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Dentolize Logo Brand Block */}
        <div className="hidden sm:flex items-center gap-2 border-l border-white/20 pl-3">
          <div className="w-8 h-8 rounded-lg bg-[#0088cc] flex items-center justify-center text-white font-black text-sm shadow-inner">
            <span className="font-mono">D</span>
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-sm tracking-tight leading-tight text-white font-numeric">Dentolize</span>
            <span className="text-[8px] font-semibold text-sky-200 tracking-wider uppercase leading-none font-numeric">DENTAL MANAGEMENT</span>
          </div>
        </div>

        {/* Clinic Name display */}
        <div className="flex items-center gap-1.5 text-xs font-bold text-sky-100 bg-white/10 hover:bg-white/15 px-3 py-1.5 rounded-lg border border-white/15 transition cursor-pointer">
          <span className="truncate max-w-[140px] sm:max-w-[200px]">{clinicInfo.name || 'El Villa - Ahmed Khalil'}</span>
        </div>
      </div>

      {/* Center: Dentolize Search Bar */}
      <div className="relative flex-1 max-w-xs sm:max-w-md md:max-w-lg mx-2 sm:mx-4">
        <div className="relative flex items-center h-8">
          <Search className="w-3.5 h-3.5 text-sky-300 absolute right-2.5 pointer-events-none" />
          <input
            type="text"
            placeholder="البحث عن المرضى..."
            value={searchQuery}
            onChange={e => {
              setSearchQuery(e.target.value);
              setShowSearchResults(true);
            }}
            onFocus={() => setShowSearchResults(true)}
            className="w-full h-8 bg-[#003652] hover:bg-[#002f47] focus:bg-[#002a40] border border-sky-400/30 focus:border-sky-300 rounded-lg pr-8 pl-8 text-xs font-medium text-white placeholder-sky-300/60 transition outline-none"
          />
          {searchQuery ? (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute left-2 text-sky-300 hover:text-white p-0.5 rounded-full cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          ) : (
            <div className="hidden sm:flex absolute left-2 items-center text-[10px] text-sky-300/70 font-numeric font-bold">
              <ListFilter className="w-3 h-3" />
            </div>
          )}
        </div>

        {/* Live Search Dropdown Results */}
        {showSearchResults && searchQuery.trim() !== '' && (
          <div className="absolute top-full right-0 left-0 mt-1 bg-white text-slate-900 border border-slate-200 rounded-xl shadow-2xl max-h-80 overflow-y-auto z-50 p-2">
            {filteredPatients.length > 0 ? (
              <div className="space-y-1">
                <div className="px-3 py-1 text-[11px] font-bold text-slate-400 border-b border-slate-100 mb-1">
                  نتائج البحث ({filteredPatients.length})
                </div>
                {filteredPatients.map(p => (
                  <button
                    key={p.id}
                    onClick={() => handlePatientClick(p.id)}
                    className="w-full text-right px-3 py-2 hover:bg-sky-50 rounded-lg flex items-center justify-between transition cursor-pointer group"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-800 group-hover:text-[#0088cc] transition">{p.name}</div>
                      <div className="text-[11px] text-slate-500 font-numeric mt-0.5">
                        {p.code} • {p.phone}
                      </div>
                    </div>
                    <span className="text-[11px] font-bold bg-sky-50 text-[#0088cc] px-2 py-1 rounded-md border border-sky-100">
                      فتح الملف
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-xs text-slate-500 font-medium">
                لا يوجد مريض يطابق "{searchQuery}"
              </div>
            )}
          </div>
        )}
      </div>

      {/* Left side (RTL End): Dentolize Quick Icons Bar */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Quick New Appointment Button (+) */}
        <button
          onClick={onOpenNewAppointment}
          className="h-8 w-8 sm:w-auto sm:px-3 bg-[#0092c8] hover:bg-[#0081b2] text-white text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
          title="حجز موعد جديد"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden md:inline">موعد جديد</span>
        </button>

        {/* Top bar icons from Dentolize screenshot: List, Bell, Clock, Profile */}
        <button
          onClick={onOpenNewPatient}
          className="h-8 w-8 flex items-center justify-center text-sky-100 hover:text-white hover:bg-white/10 rounded-lg transition cursor-pointer"
          title="إضافة مريض"
        >
          <UserPlus className="w-4 h-4" />
        </button>

        {/* Interactive Date Selector */}
        <div className="hidden lg:flex items-center gap-1 bg-[#003652] px-2 py-1 rounded-lg border border-sky-400/30 text-xs">
          <button
            type="button"
            onClick={() => navigateDate(1)}
            className="p-0.5 text-sky-300 hover:text-white transition cursor-pointer"
            title="اليوم التالي"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <div className="relative flex items-center gap-1 cursor-pointer">
            <CalendarIcon className="w-3 h-3 text-sky-300" />
            <span className="font-numeric font-bold text-white text-[11px]">
              {formatDateDMY(selectedDate)}
            </span>
            <input
              type="date"
              value={selectedDate}
              onChange={e => {
                if (e.target.value) setSelectedDate(e.target.value);
              }}
              className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10"
            />
          </div>
          <button
            type="button"
            onClick={() => navigateDate(-1)}
            className="p-0.5 text-sky-300 hover:text-white transition cursor-pointer"
            title="اليوم السابق"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Super Admin Database Link */}
        {onOpenDatabaseManager && currentUser?.role === 'super_admin' && (
          <button
            type="button"
            onClick={onOpenDatabaseManager}
            className="h-8 px-2 bg-emerald-700/80 hover:bg-emerald-600 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 transition cursor-pointer"
            title="إدارة قاعدة البيانات والنسخ الاحتياطي (سوبر آدمن)"
          >
            <Database className="w-3 h-3" />
            <span className="hidden xl:inline">النسخ الاحتياطي</span>
          </button>
        )}

        {/* User Profile & Logout */}
        <div className="flex items-center gap-1.5 pr-1 border-r border-white/20">
          <button
            onClick={() => setActiveTab('users')}
            className="h-8 w-8 rounded-lg bg-sky-950/60 hover:bg-white/15 flex items-center justify-center text-sky-100 hover:text-white transition cursor-pointer border border-sky-400/30"
            title={currentUser?.name}
          >
            <UserIcon className="w-4 h-4" />
          </button>

          <button
            onClick={logout}
            className="h-8 w-8 flex items-center justify-center text-sky-200 hover:text-rose-300 hover:bg-rose-900/30 rounded-lg transition cursor-pointer"
            title="تسجيل الخروج"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
