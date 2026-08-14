import React, { useState, useEffect } from 'react';
import { useClinic } from '../context/ClinicContext';
import { Receipt, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';
import { PatientSearchSelect } from './PatientSearchSelect';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPatientId?: string;
  initialType?: 'income' | 'expense';
  initialCategory?: string;
  initialAmount?: number;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  initialPatientId,
  initialType = 'income',
  initialCategory,
  initialAmount
}) => {
  const { addTransaction, patients, users, selectedDate, treatmentPlans, transactions } = useClinic();

  const doctors = users.filter(u => u.role === 'doctor' || u.role === 'admin');

  const [type, setType] = useState<'income' | 'expense'>(initialType);
  const [category, setCategory] = useState(initialCategory || 'كشف');
  const [amount, setAmount] = useState(initialAmount ? String(initialAmount) : '350');
  const [patientId, setPatientId] = useState(initialPatientId || patients[0]?.id || '');
  const [doctorId, setDoctorId] = useState(doctors[0]?.id || '');
  const [description, setDescription] = useState('تحصيل رسوم كشف وطب أسنان');
  const [paymentMethod, setPaymentMethod] = useState<'نقدي' | 'بطاقة' | 'تأمين' | 'تحويل'>('نقدي');

  // Calculate remaining balance for selected patient
  const selectedPatient = patients.find(p => p.id === patientId);
  const patientTreatmentPlans = patientId ? treatmentPlans.filter(tp => tp.patientId === patientId) : [];
  const patientEstimated = patientTreatmentPlans.reduce((sum, tp) => sum + (Number(tp.totalEstimatedCost) || 0), 0) + 
    (selectedPatient?.balanceDue && patientTreatmentPlans.length === 0 ? selectedPatient.balanceDue : 0);
  const patientPaid = patientId 
    ? transactions.filter(t => t.patientId === patientId && t.type === 'income').reduce((sum, t) => sum + (Number(t.amount) || 0), 0)
    : 0;
  const patientRemainingBalance = Math.max(0, patientEstimated - patientPaid);

  useEffect(() => {
    if (initialPatientId) {
      setPatientId(initialPatientId);
    }
    if (initialType) {
      setType(initialType);
    }
    if (initialCategory) {
      setCategory(initialCategory);
    }
    if (initialAmount !== undefined) {
      setAmount(String(initialAmount));
    }
  }, [initialPatientId, initialType, initialCategory, initialAmount, isOpen]);

  if (!isOpen) return null;

  const handleApplyRemainingSettlement = (fillAmount: number) => {
    setAmount(String(fillAmount));
    setCategory('سداد باقي حساب');
    if (selectedPatient) {
      setDescription(`سداد باقي حساب خطة العلاج - المريض ${selectedPatient.name}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const patientObj = patients.find(p => p.id === patientId);
    const doctorObj = doctors.find(d => d.id === doctorId);

    addTransaction({
      date: selectedDate,
      time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
      type,
      category,
      amount: parseFloat(amount) || 0,
      patientId: type === 'income' ? patientId : undefined,
      patientName: type === 'income' ? patientObj?.name : undefined,
      doctorId: type === 'income' ? doctorId : undefined,
      doctorName: type === 'income' ? doctorObj?.name : undefined,
      description,
      paymentMethod
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 overflow-hidden space-y-4 animate-in fade-in zoom-in-95">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-indigo-600" />
            <h3 className="font-extrabold text-base text-slate-900">تسجيل حركة نقدية / مالية</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 font-bold">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          {/* Type Switcher */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">نوع الحركة:</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setType('income');
                  setCategory('كشف');
                  setDescription('تحصيل رسوم خدمات طبية');
                }}
                className={`py-2 rounded-lg font-extrabold transition ${
                  type === 'income'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                إيراد / تحصيل (+ المقبوضات)
              </button>
              <button
                type="button"
                onClick={() => {
                  setType('expense');
                  setCategory('مستلزمات طبية');
                  setDescription('مشتريات قفازات ومستلزمات معقمة');
                }}
                className={`py-2 rounded-lg font-extrabold transition ${
                  type === 'expense'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                مصروف / تشغيل (- الخزينة)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-slate-700 mb-1">المبلغ (ج.م):</label>
              <input
                type="number"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                className={`w-full p-2 border rounded-lg font-black text-sm ${
                  type === 'income' ? 'text-emerald-700 border-emerald-300' : 'text-rose-700 border-rose-300'
                }`}
                required
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">طريقة الدفع:</label>
              <select
                value={paymentMethod}
                onChange={e => setPaymentMethod(e.target.value as any)}
                className="w-full p-2 border border-slate-300 rounded-lg font-bold"
              >
                <option value="نقدي">نقدي (Cash)</option>
                <option value="بطاقة">بطاقة (Visa/Mastercard)</option>
                <option value="تأمين">تأمين طبي</option>
                <option value="تحويل">تحويل بنكي / محفظة</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">التصنيف الرئيسي:</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full p-2 border border-slate-300 rounded-lg font-bold"
            >
              {type === 'income' ? (
                <>
                  <option value="سداد باقي حساب">سداد باقي حساب مريض (تسوية مستحقات)</option>
                  <option value="دفعة خطة علاج">دفعة من خطة علاج</option>
                  <option value="كشف">كشف واستشارة</option>
                  <option value="علاج أسنان">جلسات علاج وتثبيت</option>
                  <option value="حشو عصب">علاج عصب وجذور</option>
                  <option value="تركيبات">تركيبات وزيركون</option>
                  <option value="تقويم">قسط تقويم شهري</option>
                </>
              ) : (
                <>
                  <option value="مستلزمات طبية">مستلزمات ومواد طبية</option>
                  <option value="معمل">حساب المعمل والتركيبات</option>
                  <option value="إيجار">إيجار المقر</option>
                  <option value="مرتبات">مرتبات وحوافز موظفين</option>
                  <option value="مرافق">كهرباء ومياه وصيانة</option>
                  <option value="مصاريف نثرية">نثريات وضيافة</option>
                </>
              )}
            </select>
          </div>

          {type === 'income' && (
            <div className="space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <PatientSearchSelect
                    patients={patients}
                    selectedPatientId={patientId}
                    onSelectPatient={setPatientId}
                    label="المريض المصدر له الحركة:"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">الطبيب المعالج:</label>
                  <select
                    value={doctorId}
                    onChange={e => setDoctorId(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg font-bold"
                  >
                    {doctors.map(d => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Dynamic Patient Remaining Balance / Debt Notification & Quick Settlement Buttons */}
              {selectedPatient && (
                <div className={`p-3 rounded-xl border transition ${
                  patientRemainingBalance > 0 
                    ? 'bg-amber-50/90 border-amber-200 text-amber-950' 
                    : 'bg-emerald-50 border-emerald-200 text-emerald-950'
                }`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-extrabold text-xs">
                      {patientRemainingBalance > 0 ? (
                        <>
                          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>المتبقي المستحق على المريض:</span>
                          <span className="font-mono font-black text-amber-800 text-sm">
                            {patientRemainingBalance.toLocaleString()} ج.م
                          </span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="text-emerald-800 font-bold">الحساب مستوفى بالكامل (لا توجد متبقيات)</span>
                        </>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 font-bold hidden sm:inline">
                      المسدد سابقاً: {patientPaid.toLocaleString()} ج.م
                    </span>
                  </div>

                  {patientRemainingBalance > 0 && (
                    <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-amber-200/60 flex-wrap">
                      <span className="text-[11px] font-bold text-amber-900">سداد فوري للباقي:</span>
                      <button
                        type="button"
                        onClick={() => handleApplyRemainingSettlement(patientRemainingBalance)}
                        className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-[11px] rounded-lg transition shadow-2xs cursor-pointer flex items-center gap-1"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>تسديد كامل المتبقي ({patientRemainingBalance.toLocaleString()} ج.م)</span>
                      </button>
                      {patientRemainingBalance >= 500 && (
                        <button
                          type="button"
                          onClick={() => handleApplyRemainingSettlement(Math.round(patientRemainingBalance / 2))}
                          className="px-2 py-1 bg-white hover:bg-amber-100 text-amber-800 border border-amber-300 font-bold text-[11px] rounded-lg transition cursor-pointer"
                        >
                          سداد النصف ({(Math.round(patientRemainingBalance / 2)).toLocaleString()} ج.م)
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 mb-1">بيان الحركة / الوصف:</label>
            <input
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full p-2 border border-slate-300 rounded-lg font-bold"
              required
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
              className={`px-5 py-2 font-extrabold text-white rounded-lg transition ${
                type === 'income' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              تسديد الحركة
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
