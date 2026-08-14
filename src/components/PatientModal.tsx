import React, { useState } from 'react';
import { useClinic } from '../context/ClinicContext';
import { UserPlus } from 'lucide-react';

interface PatientModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PatientModal: React.FC<PatientModalProps> = ({ isOpen, onClose }) => {
  const { addPatient } = useClinic();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<'ذكر' | 'أنثى'>('ذكر');
  const [age, setAge] = useState('30');
  const [bloodType, setBloodType] = useState('O+');
  const [chronicInput, setChronicInput] = useState('');
  const [allergiesInput, setAllergiesInput] = useState('');
  const [medicalHistoryNotes, setMedicalHistoryNotes] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;

    const chronicDiseases = chronicInput
      ? chronicInput.split(',').map(s => s.trim()).filter(Boolean)
      : [];
    const allergies = allergiesInput
      ? allergiesInput.split(',').map(s => s.trim()).filter(Boolean)
      : [];

    addPatient({
      name,
      phone,
      gender,
      age: parseInt(age) || 25,
      bloodType,
      chronicDiseases,
      allergies,
      medicalHistoryNotes
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 overflow-hidden space-y-4 animate-in fade-in zoom-in-95">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-indigo-600" />
            <h3 className="font-extrabold text-base text-slate-900">تسجيل مريض جديد</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 font-bold">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">اسم المريض الرباعي:</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="مثال: أحمد محمود السيد"
              className="w-full p-2 border border-slate-300 rounded-lg font-bold"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-slate-700 mb-1">رقم الهاتف / الواتساب:</label>
              <input
                type="text"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="01012345678"
                className="w-full p-2 border border-slate-300 rounded-lg font-bold"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">السن (العمر):</label>
              <input
                type="number"
                value={age}
                onChange={e => setAge(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-lg font-bold"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-slate-700 mb-1">النوع:</label>
              <select
                value={gender}
                onChange={e => setGender(e.target.value as 'ذكر' | 'أنثى')}
                className="w-full p-2 border border-slate-300 rounded-lg font-bold"
              >
                <option value="ذكر">ذكر</option>
                <option value="أنثى">أنثى</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">فصيلة الدم:</label>
              <select
                value={bloodType}
                onChange={e => setBloodType(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-lg font-bold"
              >
                <option value="A+">A+</option>
                <option value="B+">B+</option>
                <option value="O+">O+</option>
                <option value="AB+">AB+</option>
                <option value="A-">A-</option>
                <option value="O-">O-</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">أمراض مزمنة (مفصولة بفاصلة):</label>
            <input
              type="text"
              value={chronicInput}
              onChange={e => setChronicInput(e.target.value)}
              placeholder="مثال: ضغط, سكري"
              className="w-full p-2 border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">حساسية من أدوية:</label>
            <input
              type="text"
              value={allergiesInput}
              onChange={e => setAllergiesInput(e.target.value)}
              placeholder="مثال: حساسية من البنسلين"
              className="w-full p-2 border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">ملاحظات والتاريخ الطبي:</label>
            <textarea
              value={medicalHistoryNotes}
              onChange={e => setMedicalHistoryNotes(e.target.value)}
              className="w-full p-2 border border-slate-300 rounded-lg h-16"
              placeholder="ملاحظات العيادة السابقة..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-200 text-slate-800 font-bold rounded-lg hover:bg-slate-300 transition"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-md transition shadow-2xs"
            >
              تسجيل المريض
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
