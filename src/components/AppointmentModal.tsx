import React, { useState, useEffect, useRef } from 'react';
import { useClinic } from '../context/ClinicContext';
import {
  Calendar as CalendarIcon,
  Search,
  UserPlus,
  Check,
  User,
  Clock,
  Sliders,
  AlertCircle,
  Eye,
  Plus,
  X,
  Edit2,
  CalendarCheck2
} from 'lucide-react';
import { Patient } from '../types';
import { formatDateDMY } from '../utils/dateFormatter';
import { generateTimeSlots } from '../utils/timeSlots';

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTimeSlot?: string;
  initialRoom?: string;
  initialPatientId?: string;
  initialProcedureType?: string;
}

export const AppointmentModal: React.FC<AppointmentModalProps> = ({
  isOpen,
  onClose,
  initialTimeSlot = '11:00 ص',
  initialRoom = 'clinic B',
  initialPatientId,
  initialProcedureType = 'كشف'
}) => {
  const { patients, rooms, users, addAppointment, addPatient, selectedDate, clinicInfo, showToast } = useClinic();

  const doctors = users.filter(u => u.role === 'doctor' || u.role === 'admin');
  const assistants = users.filter(u => u.role === 'receptionist' || u.role === 'assistant');

  // Top toggles
  const [isNoteActive, setIsNoteActive] = useState(false);
  const [isAlertActive, setIsAlertActive] = useState(false);
  const [isUrgentActive, setIsUrgentActive] = useState(false);

  // Search & Selection states
  const initialPatient = patients.find(p => p.id === initialPatientId) || patients[0];
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(initialPatient || null);
  const [searchTerm, setSearchTerm] = useState(initialPatient ? initialPatient.name : '');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Quick Add Patient state
  const [isQuickAddMode, setIsQuickAddMode] = useState(false);
  const [newPatientName, setNewPatientName] = useState('');
  const [newPatientPhone, setNewPatientPhone] = useState('');
  const [newPatientGender, setNewPatientGender] = useState<'ذكر' | 'أنثى'>('ذكر');
  const [newPatientAge, setNewPatientAge] = useState('30');

  // Booking fields
  const [clinicRoom, setClinicRoom] = useState(initialRoom);
  const [doctorId, setDoctorId] = useState(doctors[0]?.id || '');
  const [status, setStatus] = useState<'محجوز' | 'مؤكد' | 'بالانتظار' | 'بالعيادة' | 'مكتمل'>('محجوز');
  const [date, setDate] = useState(selectedDate);
  const [startTime, setStartTime] = useState(initialTimeSlot);
  const [endTime, setEndTime] = useState('11:15 ص');
  const [procedureType, setProcedureType] = useState(initialProcedureType);
  const [subType, setSubType] = useState('كشف أولي');
  const [assistantId, setAssistantId] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('350');
  const [paidAmount, setPaidAmount] = useState('350');

  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialPatientId) {
      const found = patients.find(p => p.id === initialPatientId);
      if (found) {
        setSelectedPatient(found);
        setSearchTerm(found.name);
      }
    }
  }, [initialPatientId, patients]);

  useEffect(() => {
    if (initialProcedureType) {
      setProcedureType(initialProcedureType);
    }
  }, [initialProcedureType]);

  useEffect(() => {
    if (initialRoom) setClinicRoom(initialRoom);
    if (initialTimeSlot) setStartTime(initialTimeSlot);
  }, [initialRoom, initialTimeSlot]);

  // Click outside search dropdown listener
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!isOpen) return null;

  // Filter patients based on search term
  const filteredPatients = patients.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.phone.includes(searchTerm) ||
    p.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectPatient = (p: Patient) => {
    setSelectedPatient(p);
    setSearchTerm(p.name);
    setIsDropdownOpen(false);
    setIsQuickAddMode(false);
  };

  const handleCreate = (andCreateNew: boolean = false) => {
    let targetPatient = selectedPatient;

    if (isQuickAddMode) {
      if (!newPatientName.trim() || !newPatientPhone.trim()) {
        alert('يرجى إدخال اسم المريض ورقم الهاتف');
        return;
      }
      targetPatient = addPatient({
        name: newPatientName.trim(),
        phone: newPatientPhone.trim(),
        gender: newPatientGender,
        age: parseInt(newPatientAge) || 30,
        chronicDiseases: [],
        allergies: []
      });
    }

    if (!targetPatient) {
      alert('الرجاء اختيار مريض أو إضافة جديد');
      return;
    }

    const doctorObj = doctors.find(d => d.id === doctorId);

    addAppointment({
      patientId: targetPatient.id,
      patientName: targetPatient.name,
      patientPhone: targetPatient.phone,
      doctorId,
      doctorName: doctorObj ? doctorObj.name : 'طبيب العيادة',
      clinicRoom,
      date,
      timeSlot: startTime,
      procedureType: `${procedureType} ${subType ? `(${subType})` : ''}`,
      status: 'booked',
      price: parseFloat(price) || 0,
      paidAmount: parseFloat(paidAmount) || 0,
      notes: `${isUrgentActive ? '[عاجل] ' : ''}${isAlertActive ? '[إنذار] ' : ''}${description}`
    });

    showToast(`تم حجز موعد للمريض ${targetPatient.name} بنجاح`);

    if (andCreateNew) {
      setSelectedPatient(null);
      setSearchTerm('');
      setDescription('');
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#001724]/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden text-slate-900 my-auto animate-in fade-in zoom-in-95">
        
        {/* Dentolize Modal Header */}
        <div className="p-4 bg-white border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-extrabold text-base text-slate-900">إنشاء موعد جديد</h3>
          </div>

          <div className="flex items-center gap-4">
            {/* Customization link */}
            <button
              type="button"
              className="flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-[#0088cc] cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>تخصيص</span>
            </button>

            {/* Top 3 Dentolize Toggles: ملحوظة / إنذار / عاجل */}
            <div className="flex items-center gap-3 border-r border-slate-200 pr-3 text-xs font-bold">
              <label className="flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isNoteActive}
                  onChange={e => setIsNoteActive(e.target.checked)}
                  className="rounded text-[#0092c8] focus:ring-[#0092c8]"
                />
                <span className="text-slate-700">ملحوظة</span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isAlertActive}
                  onChange={e => setIsAlertActive(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500"
                />
                <span className="text-slate-700">إنذار</span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isUrgentActive}
                  onChange={e => setIsUrgentActive(e.target.checked)}
                  className="rounded text-rose-600 focus:ring-rose-500"
                />
                <span className="text-rose-600">عاجل</span>
              </label>
            </div>
          </div>
        </div>

        {/* Modal Form Body */}
        <div className="p-5 space-y-4 text-xs font-medium">
          
          {/* Patient Selection Row with Cyan + button */}
          <div className="space-y-1" ref={searchContainerRef}>
            <label className="block font-extrabold text-slate-800">
              <span className="text-rose-600">*</span> المريض
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={e => {
                    setSearchTerm(e.target.value);
                    setIsDropdownOpen(true);
                    setSelectedPatient(null);
                  }}
                  onFocus={() => setIsDropdownOpen(true)}
                  placeholder="الرجاء اختيار مريض أو إضافة جديد"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#0092c8] focus:bg-white rounded-lg px-3 py-2 text-xs font-bold text-slate-900 outline-none transition"
                />
                {selectedPatient && (
                  <span className="absolute left-3 top-2 text-[10px] font-bold bg-sky-100 text-[#0088cc] px-2 py-0.5 rounded font-numeric">
                    {selectedPatient.code}
                  </span>
                )}

                {/* Dropdown list */}
                {isDropdownOpen && (
                  <div className="absolute z-30 top-full mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-xl max-h-48 overflow-y-auto divide-y divide-slate-100">
                    {filteredPatients.length > 0 ? (
                      filteredPatients.map(p => (
                        <div
                          key={p.id}
                          onClick={() => handleSelectPatient(p)}
                          className="p-2.5 hover:bg-sky-50 cursor-pointer flex items-center justify-between transition"
                        >
                          <div>
                            <div className="font-bold text-slate-900">{p.name}</div>
                            <div className="text-[11px] text-[#0088cc] font-numeric">{p.phone}</div>
                          </div>
                          <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded font-numeric">
                            {p.code}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="p-3 text-center text-slate-500">
                        لا يوجد مريض يطابق "{searchTerm}"
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Cyan quick add patient button */}
              <button
                type="button"
                onClick={() => setIsQuickAddMode(!isQuickAddMode)}
                className="w-9 h-9 bg-[#0092c8] hover:bg-[#0081b2] text-white rounded-lg flex items-center justify-center font-bold transition cursor-pointer shrink-0"
                title="إضافة مريض جديد"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            {/* Quick add patient fields */}
            {isQuickAddMode && (
              <div className="mt-2 p-3 bg-sky-50/70 border border-sky-200 rounded-xl space-y-2">
                <div className="font-bold text-sky-900 text-xs">بيانات مريض جديد:</div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="اسم المريض ثلاثي *"
                    value={newPatientName}
                    onChange={e => setNewPatientName(e.target.value)}
                    className="p-1.5 bg-white border border-slate-300 rounded font-bold text-slate-900"
                  />
                  <input
                    type="text"
                    placeholder="رقم الهاتف *"
                    value={newPatientPhone}
                    onChange={e => setNewPatientPhone(e.target.value)}
                    className="p-1.5 bg-white border border-slate-300 rounded font-bold text-slate-900 font-numeric"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 3-Column Row: Doctor / Room / Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="block font-extrabold text-slate-800">
                <span className="text-rose-600">*</span> الدكتور
              </label>
              <select
                value={doctorId}
                onChange={e => setDoctorId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold text-slate-800 focus:bg-white outline-none"
              >
                {doctors.map(d => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block font-extrabold text-slate-800">
                <span className="text-rose-600">*</span> غرفة
              </label>
              <select
                value={clinicRoom}
                onChange={e => setClinicRoom(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold text-slate-800 focus:bg-white outline-none"
              >
                {rooms.map(r => (
                  <option key={r.id} value={r.name}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block font-extrabold text-slate-800">
                <span className="text-rose-600">*</span> الحالة
              </label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as any)}
                className="w-full bg-sky-50 text-[#0088cc] border border-sky-200 rounded-lg p-2 font-bold focus:bg-white outline-none"
              >
                <option value="محجوز">محجوز</option>
                <option value="مؤكد">مؤكد</option>
                <option value="بالانتظار">بالانتظار</option>
                <option value="بالعيادة">بالعيادة</option>
                <option value="مكتمل">مكتمل</option>
              </select>
            </div>
          </div>

          {/* Date & Time Row: يوم / بدأ / إنهاء */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="block font-extrabold text-slate-800">
                <span className="text-rose-600">*</span> يوم
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold text-slate-800 focus:bg-white outline-none font-numeric"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block font-extrabold text-slate-800">
                <span className="text-rose-600">*</span> بدأ
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  value={startTime}
                  onChange={e => setStartTime(e.target.value)}
                  placeholder="11:00 ص"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold text-slate-800 focus:bg-white outline-none font-numeric"
                />
                <button
                  type="button"
                  className="h-8 w-8 bg-sky-50 text-[#0088cc] hover:bg-sky-100 rounded-lg flex items-center justify-center shrink-0 border border-sky-200 cursor-pointer"
                >
                  <CalendarIcon className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block font-extrabold text-slate-800">
                <span className="text-rose-600">*</span> إنهاء
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  value={endTime}
                  onChange={e => setEndTime(e.target.value)}
                  placeholder="11:15 ص"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold text-slate-800 focus:bg-white outline-none font-numeric"
                />
                <button
                  type="button"
                  className="h-8 w-8 bg-sky-50 text-[#0088cc] hover:bg-sky-100 rounded-lg flex items-center justify-center shrink-0 border border-sky-200 cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Types Row: نوع / النوع الفرعي */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block font-extrabold text-slate-800">
                <span className="text-rose-600">*</span> نوع
              </label>
              <select
                value={procedureType}
                onChange={e => setProcedureType(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold text-slate-800 focus:bg-white outline-none"
              >
                <option value="كشف">كشف</option>
                <option value="علاج عصب">علاج عصب</option>
                <option value="حشو تجميلي">حشو تجميلي</option>
                <option value="تنظيف وتلميع">تنظيف وتلميع</option>
                <option value="خلع">خلع</option>
                <option value="تركيبات">تركيبات وزراعة</option>
                <option value="تقويم">تقويم</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block font-extrabold text-slate-800">
                النوع الفرعي
              </label>
              <select
                value={subType}
                onChange={e => setSubType(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold text-slate-800 focus:bg-white outline-none"
              >
                <option value="كشف أولي">كشف أولي</option>
                <option value="استشارة مجانية">استشارة مجانية</option>
                <option value="جلسة عادية">جلسة عادية</option>
                <option value="جلسة متابعة">جلسة متابعة</option>
              </select>
            </div>
          </div>

          {/* المساعدون */}
          <div className="space-y-1">
            <label className="block font-extrabold text-slate-800">
              المساعدون
            </label>
            <select
              value={assistantId}
              onChange={e => setAssistantId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-medium text-slate-700 focus:bg-white outline-none"
            >
              <option value="">الرجاء اختيار مساعد</option>
              {assistants.map(a => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          {/* وصف / تفاصيل إضافية */}
          <div className="space-y-1">
            <label className="block font-extrabold text-slate-800">
              وصف
            </label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={2}
              placeholder="أضف تفاصيل إضافية هنا"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:bg-white outline-none resize-none"
            />
          </div>
        </div>

        {/* Dentolize Modal Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Left button: إنشاء */}
          <button
            type="button"
            onClick={() => handleCreate(false)}
            className="w-full sm:w-auto px-6 py-2 bg-[#0092c8] hover:bg-[#0081b2] text-white font-extrabold text-xs rounded-lg transition cursor-pointer shadow-xs"
          >
            إنشاء
          </button>

          {/* Right buttons: + إنشاء وإضافة جديد / 👁️ إنشاء وعرض */}
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={() => handleCreate(true)}
              className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-lg border border-slate-200 transition cursor-pointer"
            >
              + إنشاء وإضافة جديد
            </button>

            <button
              type="button"
              onClick={() => handleCreate(false)}
              className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-lg border border-slate-200 transition cursor-pointer flex items-center gap-1"
            >
              <Eye className="w-3.5 h-3.5 text-slate-500" />
              <span>إنشاء وعرض</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
