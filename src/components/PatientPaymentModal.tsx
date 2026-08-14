import React, { useState, useEffect } from 'react';
import { Patient } from '../types';
import { useClinic } from '../context/ClinicContext';
import { DollarSign, Receipt, X, Check, ShieldCheck, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';

interface PatientPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Patient;
  initialCategory?: string;
  initialAmount?: number;
}

export const PatientPaymentModal: React.FC<PatientPaymentModalProps> = ({
  isOpen,
  onClose,
  patient,
  initialCategory,
  initialAmount
}) => {
  const { addTransaction, users, selectedDate, treatmentPlans, transactions } = useClinic();
  const doctors = users.filter(u => u.role === 'doctor' || u.role === 'admin');

  // Calculate live financial status for this patient
  const patientTreatmentPlans = treatmentPlans.filter(tp => tp.patientId === patient.id);
  const totalEstimated = patientTreatmentPlans.reduce((sum, tp) => sum + (Number(tp.totalEstimatedCost) || 0), 0) + 
    (patient.balanceDue && patientTreatmentPlans.length === 0 ? patient.balanceDue : 0);
  const totalPaid = transactions
    .filter(t => t.patientId === patient.id && t.type === 'income')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const remainingBalance = Math.max(0, totalEstimated - totalPaid);

  const [amount, setAmount] = useState(
    initialAmount ? String(initialAmount) : (remainingBalance > 0 ? String(remainingBalance) : '500')
  );
  const [category, setCategory] = useState(initialCategory || (remainingBalance > 0 ? 'سداد باقي حساب' : 'كشف'));
  const [doctorId, setDoctorId] = useState(doctors[0]?.id || '');
  const [paymentMethod, setPaymentMethod] = useState<'نقدي' | 'بطاقة' | 'تأمين' | 'تحويل'>('نقدي');
  const [description, setDescription] = useState(
    remainingBalance > 0 
      ? `سداد باقي حساب خطة العلاج للمريض ${patient.name}`
      : `سداد دفعة / خدمات علاجية للمريض ${patient.name}`
  );

  useEffect(() => {
    if (initialAmount !== undefined) {
      setAmount(String(initialAmount));
    } else if (remainingBalance > 0) {
      setAmount(String(remainingBalance));
    }
    if (initialCategory) {
      setCategory(initialCategory);
    }
  }, [initialAmount, initialCategory, remainingBalance, isOpen]);

  if (!isOpen) return null;

  const handleApplySettlement = (fillVal: number) => {
    setAmount(String(fillVal));
    setCategory('سداد باقي حساب');
    setDescription(`سداد باقي حساب خطة العلاج للمريض ${patient.name}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const docObj = doctors.find(d => d.id === doctorId);

    addTransaction({
      date: selectedDate,
      time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
      type: 'income',
      category,
      amount: parseFloat(amount) || 0,
      patientId: patient.id,
      patientName: patient.name,
      doctorId,
      doctorName: docObj?.name,
      description,
      paymentMethod
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 overflow-hidden space-y-4 animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 border border-emerald-200 text-emerald-700 flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900">
                تسجيل حركة مالية / سداد باقي الحساب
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

        {/* Patient Financial Summary Card */}
        <div className={`p-3 rounded-xl border ${
          remainingBalance > 0 
            ? 'bg-amber-50/90 border-amber-200 text-amber-950' 
            : 'bg-emerald-50 border-emerald-200 text-emerald-950'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-slate-600 block">المتبقي المستحق على المريض:</span>
              <span className="text-lg font-black text-amber-800 font-mono">
                {remainingBalance.toLocaleString()} <span className="text-xs font-bold">ج.م</span>
              </span>
            </div>
            <div className="text-left text-[11px] text-slate-500 font-semibold space-y-0.5">
              <div>إجمالي العلاج: <span className="font-bold text-slate-700">{totalEstimated.toLocaleString()} ج.م</span></div>
              <div>المسدد حتى الآن: <span className="font-bold text-emerald-700">{totalPaid.toLocaleString()} ج.م</span></div>
            </div>
          </div>

          {remainingBalance > 0 && (
            <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-amber-200/60 flex-wrap">
              <span className="text-[10px] font-bold text-amber-900">سداد سريع:</span>
              <button
                type="button"
                onClick={() => handleApplySettlement(remainingBalance)}
                className="px-2 py-0.5 bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-[10px] rounded transition shadow-2xs cursor-pointer flex items-center gap-1"
              >
                <Sparkles className="w-2.5 h-2.5" />
                <span>سداد كامل الباقي ({remainingBalance.toLocaleString()} ج.م)</span>
              </button>
              {remainingBalance >= 400 && (
                <button
                  type="button"
                  onClick={() => handleApplySettlement(Math.round(remainingBalance / 2))}
                  className="px-2 py-0.5 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-[10px] rounded transition cursor-pointer"
                >
                  سداد النصف ({(Math.round(remainingBalance / 2)).toLocaleString()} ج.م)
                </button>
              )}
            </div>
          )}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          
          {/* Amount & Method */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-slate-700 mb-1">المبلغ المراد سداده (ج.م):</label>
              <input
                type="number"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                className="w-full p-2.5 border-2 border-emerald-400 rounded-xl font-black text-emerald-800 text-base outline-none focus:ring-2 focus:ring-emerald-200"
                min={1}
                required
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">طريقة الدفع:</label>
              <select
                value={paymentMethod}
                onChange={e => setPaymentMethod(e.target.value as any)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900 outline-none"
              >
                <option value="نقدي">نقدي (Cash)</option>
                <option value="بطاقة">بطاقة (Visa/Mastercard)</option>
                <option value="تأمين">تأمين طبي (Insurance)</option>
                <option value="تحويل">تحويل بنكي / محفظة</option>
              </select>
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">بند وتصنيف الحركة:</label>
            <select
              value={category}
              onChange={e => {
                setCategory(e.target.value);
                setDescription(`سداد ${e.target.value} - للمريض ${patient.name}`);
              }}
              className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold text-slate-900 outline-none"
            >
              <option value="سداد باقي حساب">سداد باقي حساب مريض (تسوية متبقيات)</option>
              <option value="دفعة خطة علاج">دفعة من خطة علاج شاملة</option>
              <option value="كشف">كشف واستشارة طبية</option>
              <option value="علاج أسنان">جلسات علاج وتثبيت</option>
              <option value="حشو عصب">علاج عصب وجذور (Endo)</option>
              <option value="تركيبات وزراعة">تركيبات وزراعة أسنان (Prosthodontics)</option>
              <option value="تقويم أسنان">قسط شهري / تقويم (Ortho)</option>
              <option value="تنظيف وتبييض">تنظيف جير وتبييض (Scaling & Bleaching)</option>
            </select>
          </div>

          {/* Doctor */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">الطبيب المعالج / المحصل لصالحه:</label>
            <select
              value={doctorId}
              onChange={e => setDoctorId(e.target.value)}
              className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold text-slate-900 outline-none"
            >
              {doctors.map(d => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.role === 'admin' ? 'مدير/طبيب' : 'طبيب'})
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">بيان ووصف الحركة:</label>
            <input
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold text-slate-800 outline-none"
              required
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
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-lg transition shadow-md cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>تسجيل وسداد المبلغ</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
