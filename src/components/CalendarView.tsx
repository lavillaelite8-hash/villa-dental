import React, { useState } from 'react';
import { useClinic } from '../context/ClinicContext';
import { Appointment, AppointmentStatus } from '../types';
import { formatDateDMY, formatDateArabic } from '../utils/dateFormatter';
import { generateTimeSlots, isSlotMatching } from '../utils/timeSlots';
import {
  Calendar as CalendarIcon,
  ChevronRight,
  ChevronLeft,
  Filter,
  Plus,
  RefreshCw,
  Clock,
  User,
  Stethoscope,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Eye
} from 'lucide-react';

interface CalendarViewProps {
  onOpenBookingForSlot: (timeSlot: string, room: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ onOpenBookingForSlot }) => {
  const {
    appointments,
    rooms,
    selectedDate,
    setSelectedDate,
    selectedRoom,
    setSelectedRoom,
    updateAppointmentStatus,
    deleteAppointment,
    users,
    clinicInfo,
    currentUser
  } = useClinic();

  const [selectedDoctorFilter, setSelectedDoctorFilter] = useState<string>('ALL');
  const [appointmentTypeFilter, setAppointmentTypeFilter] = useState<'ALL' | 'NEW' | 'RETURNING'>('ALL');
  const [activeAppointmentDetail, setActiveAppointmentDetail] = useState<Appointment | null>(null);

  // Dynamic Time Slots generated from clinic's configured working hours (default 09:00 to 22:00)
  const timeSlots = generateTimeSlots(
    clinicInfo.startHour || '09:00',
    clinicInfo.endHour || '22:00',
    clinicInfo.slotDuration || 30
  );

  // Doctors list
  const doctors = users.filter(u => u.role === 'doctor' || u.role === 'admin');

  // Filter appointments for the selected date and type
  const dateAppointments = appointments.filter(a => {
    if (a.date !== selectedDate) return false;
    if (appointmentTypeFilter === 'NEW') {
      return a.procedureType.includes('كشف جديد');
    }
    if (appointmentTypeFilter === 'RETURNING') {
      return a.procedureType.includes('إعادة') || a.procedureType.includes('متابعة') || a.procedureType.includes('متابعه') || a.procedureType.includes('استشارة');
    }
    return true;
  });

  // Filter rooms if selectedRoom !== 'ALL'
  const visibleRooms = selectedRoom === 'ALL'
    ? rooms
    : rooms.filter(r => r.name === selectedRoom);

  // Change date helper
  const navigateDate = (daysDelta: number) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + daysDelta);
    setSelectedDate(current.toISOString().split('T')[0]);
  };

  const setToday = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    setSelectedDate(todayStr);
  };

  // Format date display in Arabic (e.g. الأربعاء, 12 أغسطس 2026)
  const formatArabicDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('ar-EG', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  // Get badge color styling
  const getBadgeStyle = (procedure: string) => {
    if (procedure.includes('إعادة') || procedure.includes('استشارة')) {
      return 'bg-emerald-600 text-white font-bold';
    }
    if (procedure.includes('متابعه') || procedure.includes('متابعة')) {
      return 'bg-teal-600 text-white font-bold';
    }
    if (procedure.includes('عصب') || procedure.includes('حشو')) {
      return 'bg-pink-600 text-white';
    }
    if (procedure.includes('كشف')) {
      return 'bg-sky-600 text-white';
    }
    return 'bg-purple-600 text-white';
  };

  const getStatusBadge = (status: AppointmentStatus) => {
    switch (status) {
      case 'booked':
        return <span className="bg-sky-100 text-sky-800 text-[10px] font-bold px-1.5 py-0.5 rounded">مؤكد</span>;
      case 'waiting':
        return <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-1.5 py-0.5 rounded animate-pulse">في الانتظار</span>;
      case 'in_progress':
        return <span className="bg-purple-100 text-purple-800 text-[10px] font-bold px-1.5 py-0.5 rounded">بالعيادة</span>;
      case 'completed':
        return <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-1.5 py-0.5 rounded">مكتمل</span>;
      case 'cancelled':
        return <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-1.5 py-0.5 rounded">ملغي</span>;
    }
  };

  return (
    <div className="space-y-3">
      {/* Top Toolbar matching Dentolize layout */}
      <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Right side: Doctor & Refresh Filter Controls */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Doctor Filter Dropdown */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-lg">
              <Stethoscope className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={selectedDoctorFilter}
                onChange={e => setSelectedDoctorFilter(e.target.value)}
                className="bg-transparent font-bold text-slate-700 outline-none cursor-pointer"
              >
                <option value="ALL">جميع الأطباء</option>
                {doctors.map(d => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={setToday}
              className="flex items-center gap-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-3 py-1.5 rounded-lg font-bold border border-indigo-200 transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>اليوم</span>
            </button>
          </div>

          {/* Center: Current Date Controls with Interactive Date Picker */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigateDate(1)}
              className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700 transition cursor-pointer"
              title="اليوم التالي"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <div className="relative group flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-indigo-950 bg-indigo-50/80 hover:bg-indigo-100 border border-indigo-200 px-3 sm:px-4 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition">
              <CalendarIcon className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>{formatArabicDate(selectedDate)}</span>
              <span className="text-[11px] font-mono text-indigo-600 bg-white/80 px-1.5 py-0.5 rounded border border-indigo-100">
                ({formatDateDMY(selectedDate)})
              </span>
              <input
                type="date"
                value={selectedDate}
                onChange={e => {
                  if (e.target.value) setSelectedDate(e.target.value);
                }}
                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10"
                title="اضغط لاختيار اليوم في التقويم"
              />
            </div>
            <button
              onClick={() => navigateDate(-1)}
              className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700 transition cursor-pointer"
              title="اليوم السابق"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Room Switcher Pills Bar (Mobile & Desktop) - Fixes clinic B visibility on Mobile */}
        <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold text-slate-500 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-indigo-600" />
              <span>غرفة العيادة:</span>
            </span>

            {/* Appointment Type Filters */}
            <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-[11px] font-bold">
              <button
                onClick={() => setAppointmentTypeFilter('ALL')}
                className={`px-2 py-1 rounded-md transition cursor-pointer ${
                  appointmentTypeFilter === 'ALL'
                    ? 'bg-white text-indigo-950 shadow-2xs font-extrabold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                الكل
              </button>
              <button
                onClick={() => setAppointmentTypeFilter('NEW')}
                className={`px-2 py-1 rounded-md transition cursor-pointer ${
                  appointmentTypeFilter === 'NEW'
                    ? 'bg-sky-600 text-white font-extrabold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🆕 كشوفات جديدة
              </button>
              <button
                onClick={() => setAppointmentTypeFilter('RETURNING')}
                className={`px-2 py-1 rounded-md transition cursor-pointer ${
                  appointmentTypeFilter === 'RETURNING'
                    ? 'bg-emerald-600 text-white font-extrabold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🔄 المواعيد العائدة والمتابعات
              </button>

              <div className="hidden md:flex items-center gap-1 text-[11px] text-indigo-700 bg-indigo-50/90 px-2 py-1 rounded-md border border-indigo-200/70 font-bold mr-auto">
                <Clock className="w-3.5 h-3.5 text-indigo-600" />
                <span>ساعات العمل: {clinicInfo.startHour || '09:00'} - {clinicInfo.endHour || '22:00'}</span>
              </div>
            </div>
          </div>

          {/* Quick Rooms Scrollable Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            <button
              onClick={() => setSelectedRoom('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer shrink-0 border ${
                selectedRoom === 'ALL'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs font-extrabold'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              جميع الغرف ({rooms.length})
            </button>
            {rooms.map(r => {
              const isSelected = selectedRoom === r.name;
              return (
                <button
                  key={r.id}
                  onClick={() => setSelectedRoom(r.name)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer shrink-0 border flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-indigo-900 text-white border-indigo-900 shadow-2xs font-black ring-2 ring-indigo-400'
                      : r.name.toLowerCase().includes('clinic b')
                      ? 'bg-indigo-50 text-indigo-900 border-indigo-300 hover:bg-indigo-100 font-extrabold'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${r.color || 'bg-indigo-500'}`} />
                  <span>{r.name}</span>
                  {r.doctorAssigned && r.doctorAssigned.trim() && r.doctorAssigned !== 'بدون طبيب محدد' && (
                    <span className="text-[10px] opacity-75 font-normal">({r.doctorAssigned})</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Grid Calendar Layout matching High Density Theme */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className={`w-full border-collapse text-right ${selectedRoom === 'ALL' ? 'min-w-[850px]' : 'min-w-full'}`}>
          <thead>
            <tr className="bg-slate-100 text-slate-700 text-xs font-extrabold border-b border-slate-200">
              <th className="p-3 w-20 text-center border-l border-slate-200 bg-slate-200/60">
                الوقت
              </th>
              {visibleRooms.map(room => (
                <th key={room.id} className="p-3 border-l border-slate-200 text-center">
                  <div className="font-extrabold text-slate-800 text-sm">{room.name}</div>
                  {room.doctorAssigned && room.doctorAssigned.trim() && room.doctorAssigned !== 'بدون طبيب محدد' && (
                    <div className="text-[11px] font-semibold text-indigo-600 mt-0.5">
                      {room.doctorAssigned}
                    </div>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {timeSlots.map(slot => (
              <tr key={slot} className="border-b border-slate-200/80 min-h-[70px] hover:bg-slate-50/50">
                {/* Time Label Column */}
                <td className="p-2 border-l border-slate-200 bg-slate-50 text-slate-600 font-extrabold text-xs text-center align-top select-none">
                  {slot}
                </td>

                {/* Rooms Columns */}
                {visibleRooms.map(room => {
                  // Find appointments matching date, slot, room
                  const matchingAppointments = dateAppointments.filter(a => {
                    const roomMatch = a.clinicRoom === room.name;
                    const slotMatch = isSlotMatching(a.timeSlot, slot);
                    const doctorMatch =
                      selectedDoctorFilter === 'ALL' ||
                      a.doctorId === selectedDoctorFilter ||
                      a.doctorName.includes(selectedDoctorFilter) ||
                      selectedDoctorFilter.includes(a.doctorName);
                    return roomMatch && slotMatch && doctorMatch;
                  });

                  return (
                    <td
                      key={room.id}
                      className="p-1.5 border-l border-slate-200 align-top relative min-h-[75px] group hover:bg-indigo-50/30 transition cursor-pointer"
                      onClick={(e) => {
                        // Only open booking modal if clicking empty space
                        if (e.target === e.currentTarget && matchingAppointments.length === 0) {
                          onOpenBookingForSlot(slot, room.name);
                        }
                      }}
                    >
                      {matchingAppointments.length > 0 ? (
                        <div className="space-y-1.5">
                          {matchingAppointments.map(apt => (
                            <div
                              key={apt.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveAppointmentDetail(apt);
                              }}
                              className={`p-2 rounded-lg border text-right transition-all transform hover:-translate-y-0.5 shadow-2xs cursor-pointer ${
                                apt.badgeColor === 'pink' || apt.procedureType.includes('عصب')
                                  ? 'bg-rose-50 border-rose-200 hover:bg-rose-100/80'
                                  : apt.procedureType.includes('كشف')
                                  ? 'bg-indigo-50 border-indigo-200 hover:bg-indigo-100/80'
                                  : 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100/80'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1 mb-1">
                                <span className="font-extrabold text-slate-800 text-xs truncate">
                                  {apt.patientName}
                                </span>
                                {getStatusBadge(apt.status)}
                              </div>

                              <div className="flex items-center justify-between gap-1">
                                <span className="text-[10px] font-semibold text-slate-600 truncate">
                                  {apt.doctorName}
                                </span>

                                <span
                                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${getBadgeStyle(
                                    apt.procedureType
                                  )}`}
                                >
                                  {apt.procedureType}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        /* Empty Slot plus button on hover */
                        <div
                          onClick={() => onOpenBookingForSlot(slot, room.name)}
                          className="h-12 w-full rounded flex items-center justify-center opacity-0 group-hover:opacity-100 border border-dashed border-indigo-300 text-indigo-600 text-xs font-bold transition"
                        >
                          <Plus className="w-3.5 h-3.5 ml-1" />
                          <span>حجز موعد</span>
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Appointment Details & Status Action Modal */}
      {activeAppointmentDetail && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-indigo-600 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-indigo-200" />
                <h3 className="font-bold text-base">تفاصيل الموعد</h3>
              </div>
              <button
                onClick={() => setActiveAppointmentDetail(null)}
                className="text-indigo-200 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs text-slate-700">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                <div className="flex justify-between items-center border-b pb-2 border-slate-200">
                  <span className="text-slate-500 font-bold">اسم المريض:</span>
                  <span className="font-extrabold text-sm text-slate-900">
                    {activeAppointmentDetail.patientName}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-bold">رقم الهاتف:</span>
                  <span className="font-bold text-slate-800">{activeAppointmentDetail.patientPhone}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-bold">الطبيب المعالج:</span>
                  <span className="font-bold text-sky-800">{activeAppointmentDetail.doctorName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-bold">الغرفة / العيادة:</span>
                  <span className="font-bold text-slate-800">{activeAppointmentDetail.clinicRoom}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-bold">الوقت والتاريخ:</span>
                  <span className="font-bold text-slate-800 font-mono">
                    {formatDateDMY(activeAppointmentDetail.date)} - {activeAppointmentDetail.timeSlot}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-bold">الإجراء الطبي:</span>
                  <span className="font-extrabold text-purple-700">
                    {activeAppointmentDetail.procedureType}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-bold">الحالة الحالية:</span>
                  {getStatusBadge(activeAppointmentDetail.status)}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-bold">التكلفة والمدفوع:</span>
                  <span className="font-extrabold text-emerald-700">
                    {activeAppointmentDetail.paidAmount} / {activeAppointmentDetail.price} ج.م
                  </span>
                </div>
              </div>

              {/* Quick Status Update Actions */}
              <div className="space-y-2">
                <div className="font-extrabold text-slate-800">تغيير حالة الموعد:</div>
                <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                  <button
                    onClick={() => {
                      updateAppointmentStatus(activeAppointmentDetail.id, 'waiting');
                      setActiveAppointmentDetail(null);
                    }}
                    className="p-2 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 flex items-center justify-center gap-1.5 transition"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>وصل العيادة (في الانتظار)</span>
                  </button>

                  <button
                    onClick={() => {
                      updateAppointmentStatus(activeAppointmentDetail.id, 'in_progress');
                      setActiveAppointmentDetail(null);
                    }}
                    className="p-2 rounded-lg bg-purple-50 text-purple-800 border border-purple-200 hover:bg-purple-100 flex items-center justify-center gap-1.5 transition"
                  >
                    <Stethoscope className="w-3.5 h-3.5" />
                    <span>دخول للطبيب</span>
                  </button>

                  <button
                    onClick={() => {
                      updateAppointmentStatus(activeAppointmentDetail.id, 'completed');
                      setActiveAppointmentDetail(null);
                    }}
                    className="p-2 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 flex items-center justify-center gap-1.5 transition"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>اكتملت الجلسة</span>
                  </button>

                  {(currentUser?.role === 'admin' || currentUser?.role === 'super_admin') && (
                    <button
                      onClick={() => {
                        deleteAppointment(activeAppointmentDetail.id);
                        setActiveAppointmentDetail(null);
                      }}
                      className="p-2 rounded-lg bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100 flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>إلغاء وحذف الموعد (أدمن)</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-slate-100 p-3 flex justify-end">
              <button
                onClick={() => setActiveAppointmentDetail(null)}
                className="px-4 py-1.5 bg-slate-700 text-white text-xs font-bold rounded-lg hover:bg-slate-800 transition"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
