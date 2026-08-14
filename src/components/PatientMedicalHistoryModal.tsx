import React, { useState } from 'react';
import { Patient } from '../types';
import { HeartPulse, AlertTriangle, Check, X, ShieldAlert, FileText, Plus } from 'lucide-react';

interface PatientMedicalHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Patient;
  onSave: (updated: Partial<Patient>) => void;
}

const COMMON_CHRONIC_DISEASES = [
  'ارتفاع ضغط الدم (Hypertension)',
  'مرض السكري (Diabetes Mellitus)',
  'أمراض القلب والشرايين (Heart Diseases)',
  'سيولة الدم / أدوية تجلط (Anticoagulants)',
  'الربو وحساسية الصدر (Asthma)',
  'أمراض الكلى (Renal Diseases)',
  'التهاب الكبد الوبائي (Hepatitis)',
  'قرحة المعدة (Gastric Ulcer)',
  'أمراض الغدة الدرقية (Thyroid Disorder)',
  'الحمل / الرضاعة (Pregnancy/Lactation)',
  'أمراض نقص المناعة (Immunodeficiency)',
  'جراحات سابقة بالفك أو الرقبة'
];

const COMMON_ALLERGIES = [
  'حساسية البنسلين (Penicillin)',
  'حساسية بنج الأسنان الموضعي (Local Anesthetics)',
  'حساسية الأسبرين ومسكنات NSAIDs',
  'حساسية السلفا (Sulfa)',
  'حساسية اللاتكس / القفازات (Latex)',
  'حساسية أدوية الكودايين (Codeine)',
  'حساسية المضادات الحيوية واسعة المجال'
];

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'غير محدد'];

export const PatientMedicalHistoryModal: React.FC<PatientMedicalHistoryModalProps> = ({
  isOpen,
  onClose,
  patient,
  onSave
}) => {
  const [chronicDiseases, setChronicDiseases] = useState<string[]>(patient.chronicDiseases || []);
  const [allergies, setAllergies] = useState<string[]>(patient.allergies || []);
  const [bloodType, setBloodType] = useState<string>(patient.bloodType || 'غير محدد');
  const [nationalId, setNationalId] = useState<string>(patient.nationalId || '');
  const [medicalHistoryNotes, setMedicalHistoryNotes] = useState<string>(patient.medicalHistoryNotes || '');
  
  const [customChronicInput, setCustomChronicInput] = useState('');
  const [customAllergyInput, setCustomAllergyInput] = useState('');

  if (!isOpen) return null;

  const toggleChronicDisease = (item: string) => {
    setChronicDiseases(prev =>
      prev.includes(item) ? prev.filter(d => d !== item) : [...prev, item]
    );
  };

  const toggleAllergy = (item: string) => {
    setAllergies(prev =>
      prev.includes(item) ? prev.filter(a => a !== item) : [...prev, item]
    );
  };

  const handleAddCustomChronic = (e: React.FormEvent) => {
    e.preventDefault();
    if (customChronicInput.trim() && !chronicDiseases.includes(customChronicInput.trim())) {
      setChronicDiseases(prev => [...prev, customChronicInput.trim()]);
      setCustomChronicInput('');
    }
  };

  const handleAddCustomAllergy = (e: React.FormEvent) => {
    e.preventDefault();
    if (customAllergyInput.trim() && !allergies.includes(customAllergyInput.trim())) {
      setAllergies(prev => [...prev, customAllergyInput.trim()]);
      setCustomAllergyInput('');
    }
  };

  const handleRemoveDisease = (item: string) => {
    setChronicDiseases(prev => prev.filter(d => d !== item));
  };

  const handleRemoveAllergy = (item: string) => {
    setAllergies(prev => prev.filter(a => a !== item));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      chronicDiseases,
      allergies,
      bloodType,
      nationalId: nationalId.trim(),
      medicalHistoryNotes: medicalHistoryNotes.trim()
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-5 shadow-2xl border border-slate-200 overflow-hidden space-y-4 max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-200 text-amber-700 flex items-center justify-center">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900">
                السجل الطبي والأمراض والتاريخ المرضي
              </h3>
              <p className="text-xs text-slate-500 font-semibold">
                المريض: <span className="text-indigo-700 font-bold">{patient.name}</span> ({patient.code})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 font-bold p-1 rounded-lg hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto pr-1 flex-1 text-xs">
          
          {/* Basic Health Meta (Blood Type & National ID) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div>
              <label className="block font-bold text-slate-700 mb-1">فصيلة الدم (Blood Type):</label>
              <select
                value={bloodType}
                onChange={e => setBloodType(e.target.value)}
                className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold text-slate-900 outline-none"
              >
                {BLOOD_TYPES.map(bt => (
                  <option key={bt} value={bt}>
                    {bt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">الرقم القومي / الهوية (National ID):</label>
              <input
                type="text"
                placeholder="الرقم القومي للمريض (اختياري)..."
                value={nationalId}
                onChange={e => setNationalId(e.target.value)}
                className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold text-slate-900 outline-none"
              />
            </div>
          </div>

          {/* Chronic Diseases Section */}
          <div className="bg-amber-50/70 p-3.5 rounded-xl border border-amber-200/80 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="font-extrabold text-amber-950 flex items-center gap-1.5 text-xs">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>الأمراض المزمنة والحالات الصحية الخاصة:</span>
              </label>
              <span className="text-[11px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                محدد ({chronicDiseases.length})
              </span>
            </div>

            {/* Quick Checkbox Chips */}
            <div className="flex flex-wrap gap-1.5">
              {COMMON_CHRONIC_DISEASES.map(disease => {
                const isSelected = chronicDiseases.includes(disease);
                return (
                  <button
                    type="button"
                    key={disease}
                    onClick={() => toggleChronicDisease(disease)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition flex items-center gap-1 cursor-pointer ${
                      isSelected
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:border-amber-400'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3" />}
                    <span>{disease}</span>
                  </button>
                );
              })}
            </div>

            {/* Custom Chronic Input */}
            <div className="flex gap-2 pt-1">
              <input
                type="text"
                placeholder="إضافة مرض أو حالة صحية أخرى..."
                value={customChronicInput}
                onChange={e => setCustomChronicInput(e.target.value)}
                className="flex-1 p-2 bg-white border border-amber-300 rounded-lg text-xs font-semibold outline-none"
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (customChronicInput.trim()) {
                      setChronicDiseases(prev => [...prev, customChronicInput.trim()]);
                      setCustomChronicInput('');
                    }
                  }
                }}
              />
              <button
                type="button"
                onClick={handleAddCustomChronic}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg transition cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة</span>
              </button>
            </div>

            {/* Active Chronic Tags with Delete */}
            {chronicDiseases.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1 border-t border-amber-200/60">
                {chronicDiseases.map(d => (
                  <span
                    key={d}
                    className="inline-flex items-center gap-1 bg-amber-200/90 text-amber-950 font-bold px-2 py-0.5 rounded text-[11px]"
                  >
                    <span>{d}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveDisease(d)}
                      className="text-amber-800 hover:text-rose-700 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Allergies Section */}
          <div className="bg-rose-50/70 p-3.5 rounded-xl border border-rose-200/80 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="font-extrabold text-rose-950 flex items-center gap-1.5 text-xs">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                <span>الحساسية تجاه الأدوية والمواد (Allergies):</span>
              </label>
              <span className="text-[11px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded">
                محدد ({allergies.length})
              </span>
            </div>

            {/* Quick Allergies Chips */}
            <div className="flex flex-wrap gap-1.5">
              {COMMON_ALLERGIES.map(allergy => {
                const isSelected = allergies.includes(allergy);
                return (
                  <button
                    type="button"
                    key={allergy}
                    onClick={() => toggleAllergy(allergy)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition flex items-center gap-1 cursor-pointer ${
                      isSelected
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:border-rose-400'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3" />}
                    <span>{allergy}</span>
                  </button>
                );
              })}
            </div>

            {/* Custom Allergy Input */}
            <div className="flex gap-2 pt-1">
              <input
                type="text"
                placeholder="إضافة نوع حساسية دوائية أخرى..."
                value={customAllergyInput}
                onChange={e => setCustomAllergyInput(e.target.value)}
                className="flex-1 p-2 bg-white border border-rose-300 rounded-lg text-xs font-semibold outline-none"
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (customAllergyInput.trim()) {
                      setAllergies(prev => [...prev, customAllergyInput.trim()]);
                      setCustomAllergyInput('');
                    }
                  }
                }}
              />
              <button
                type="button"
                onClick={handleAddCustomAllergy}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg transition cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة</span>
              </button>
            </div>

            {/* Active Allergies Tags with Delete */}
            {allergies.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1 border-t border-rose-200/60">
                {allergies.map(a => (
                  <span
                    key={a}
                    className="inline-flex items-center gap-1 bg-rose-200 text-rose-950 font-bold px-2 py-0.5 rounded text-[11px]"
                  >
                    <span>{a}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveAllergy(a)}
                      className="text-rose-800 hover:text-rose-950 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Medical Notes & History */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
            <label className="font-extrabold text-slate-800 flex items-center gap-1 text-xs">
              <FileText className="w-4 h-4 text-sky-600" />
              <span>ملاحظات وتاريخ طبي شامل / تحذيرات جراحية:</span>
            </label>
            <textarea
              rows={3}
              value={medicalHistoryNotes}
              onChange={e => setMedicalHistoryNotes(e.target.value)}
              placeholder="سجل أي تفاصيل جراحية سابقة، أدوية منتظمة يتناولها المريض، أو توصيات خاصة أثناء الجلسات..."
              className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold outline-none focus:border-indigo-500"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-lg transition shadow-md cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>حفظ السجل المرضي</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
