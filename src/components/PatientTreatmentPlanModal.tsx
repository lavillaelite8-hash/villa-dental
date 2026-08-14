import React, { useState } from 'react';
import { Patient, TreatmentPlan, TreatmentPlanStep } from '../types';
import { useClinic } from '../context/ClinicContext';
import { Sparkles, Calendar, Plus, Trash2, CheckCircle2, DollarSign, X, Edit2 } from 'lucide-react';

interface PatientTreatmentPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Patient;
  existingPlan?: TreatmentPlan | null;
}

export const PatientTreatmentPlanModal: React.FC<PatientTreatmentPlanModalProps> = ({
  isOpen,
  onClose,
  patient,
  existingPlan
}) => {
  const { addTreatmentPlan, updateTreatmentPlan, users, selectedDate } = useClinic();
  const doctors = users.filter(u => u.role === 'doctor' || u.role === 'admin');

  const [title, setTitle] = useState(existingPlan?.title || 'خطة علاج شاملة');
  const [doctorId, setDoctorId] = useState(existingPlan?.doctorId || doctors[0]?.id || '');
  const [notes, setNotes] = useState(existingPlan?.notes || '');
  const [status, setStatus] = useState<TreatmentPlan['status']>(existingPlan?.status || 'active');

  // Initial step input for new plan
  const [steps, setSteps] = useState<TreatmentPlanStep[]>(existingPlan?.steps || [
    {
      id: `step-${Date.now()}-1`,
      stepNumber: 1,
      procedure: 'تنظيف جير وتلميع أسنان',
      toothNumber: undefined,
      estimatedCost: 400,
      paidCost: 0,
      status: 'planned',
      notes: 'جلسة أولى لتهيئة اللثة'
    },
    {
      id: `step-${Date.now()}-2`,
      stepNumber: 2,
      procedure: 'حشو ضرس تجميلي',
      toothNumber: 16,
      estimatedCost: 650,
      paidCost: 0,
      status: 'planned',
      notes: 'علاج تسوس السن رقم 16'
    }
  ]);

  // Step adding form states
  const [newStepProcedure, setNewStepProcedure] = useState('');
  const [newStepTooth, setNewStepTooth] = useState('');
  const [newStepEstCost, setNewStepEstCost] = useState('500');
  const [newStepNotes, setNewStepNotes] = useState('');

  if (!isOpen) return null;

  const handleAddStepToState = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStepProcedure.trim()) return;

    const newStepItem: TreatmentPlanStep = {
      id: `step-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      stepNumber: steps.length + 1,
      procedure: newStepProcedure.trim(),
      toothNumber: newStepTooth ? parseInt(newStepTooth) : undefined,
      estimatedCost: parseFloat(newStepEstCost) || 0,
      paidCost: 0,
      status: 'planned',
      notes: newStepNotes.trim()
    };

    setSteps(prev => [...prev, newStepItem]);
    setNewStepProcedure('');
    setNewStepTooth('');
    setNewStepEstCost('500');
    setNewStepNotes('');
  };

  const handleRemoveStep = (stepId: string) => {
    setSteps(prev => prev.filter(s => s.id !== stepId).map((s, idx) => ({ ...s, stepNumber: idx + 1 })));
  };

  const handleStepStatusChange = (stepId: string, newStatus: TreatmentPlanStep['status']) => {
    setSteps(prev =>
      prev.map(s => (s.id === stepId ? { ...s, status: newStatus } : s))
    );
  };

  const totalEstCost = steps.reduce((sum, s) => sum + (Number(s.estimatedCost) || 0), 0);
  const totalPaidCost = steps.reduce((sum, s) => sum + (Number(s.paidCost) || 0), 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const doctorObj = doctors.find(d => d.id === doctorId);

    if (existingPlan) {
      updateTreatmentPlan(existingPlan.id, {
        title: title.trim(),
        doctorId,
        doctorName: doctorObj?.name,
        notes: notes.trim(),
        status,
        steps,
        totalEstimatedCost: totalEstCost,
        totalPaid: totalPaidCost
      });
    } else {
      addTreatmentPlan({
        patientId: patient.id,
        patientName: patient.name,
        patientCode: patient.code,
        doctorId,
        doctorName: doctorObj?.name,
        title: title.trim(),
        status,
        totalEstimatedCost: totalEstCost,
        totalPaid: totalPaidCost,
        steps,
        notes: notes.trim()
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-5 shadow-2xl border border-slate-200 overflow-hidden space-y-4 max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 border border-indigo-200 text-indigo-700 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900">
                {existingPlan ? 'تعديل خطة العلاج' : 'إنشاء خطة علاج جديدة للمريض'}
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
          
          {/* Plan Meta Information */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">عنوان أو مسمى خطة العلاج:</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="مثال: خطة تجميل وزراعة أسنان..."
                className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold text-slate-900 outline-none"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">الطبيب المشرف:</label>
              <select
                value={doctorId}
                onChange={e => setDoctorId(e.target.value)}
                className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold text-slate-900 outline-none"
              >
                {doctors.map(d => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Financial Summary Preview */}
          <div className="grid grid-cols-3 gap-2 text-center bg-indigo-50/60 p-3 rounded-xl border border-indigo-100">
            <div>
              <span className="text-[11px] text-slate-600 block font-bold">عدد المراحل والجلسات</span>
              <span className="text-sm font-black text-indigo-900">{steps.length} مرحلة</span>
            </div>
            <div>
              <span className="text-[11px] text-slate-600 block font-bold">إجمالي التكلفة التقديرية</span>
              <span className="text-sm font-black text-emerald-700">{totalEstCost.toLocaleString()} ج.م</span>
            </div>
            <div>
              <span className="text-[11px] text-slate-600 block font-bold">حالة الخطة</span>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as any)}
                className="p-1 bg-white border border-indigo-200 rounded text-xs font-bold text-indigo-950 mt-0.5"
              >
                <option value="active">نشطة (قيد التنفيذ)</option>
                <option value="completed">مكتملة بالكامل</option>
                <option value="archived">مؤرشفة</option>
              </select>
            </div>
          </div>

          {/* Steps & Procedures Roadmap */}
          <div className="space-y-2">
            <label className="font-extrabold text-slate-900 block text-xs">
              مراحل وجلسات خطة العلاج ({steps.length}):
            </label>

            {steps.length === 0 ? (
              <div className="p-4 bg-slate-50 border border-dashed border-slate-300 rounded-xl text-center text-slate-500 font-semibold">
                لم تتم إضافة أي مراحل بعد. أضف المرحلة الأولى أدناه.
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {steps.map((st, index) => (
                  <div
                    key={st.id}
                    className="p-2.5 bg-white border border-slate-200 rounded-xl flex items-center justify-between gap-2 shadow-2xs hover:border-slate-300 transition"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-800 text-[11px] font-black flex items-center justify-center shrink-0">
                        {index + 1}
                      </span>
                      <div>
                        <div className="font-bold text-slate-900 flex items-center gap-1.5">
                          <span>{st.procedure}</span>
                          {st.toothNumber && (
                            <span className="bg-sky-100 text-sky-800 text-[10px] px-1.5 py-0.5 rounded font-black">
                              سن #{st.toothNumber}
                            </span>
                          )}
                        </div>
                        {st.notes && <p className="text-[11px] text-slate-500 font-medium">{st.notes}</p>}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-black text-slate-800 text-xs">
                        {st.estimatedCost ? `${st.estimatedCost} ج.م` : 'غير محدد'}
                      </span>

                      <select
                        value={st.status}
                        onChange={e => handleStepStatusChange(st.id, e.target.value as any)}
                        className={`text-[11px] font-extrabold px-2 py-1 rounded-lg border outline-none ${
                          st.status === 'completed'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                            : st.status === 'in_progress'
                            ? 'bg-amber-50 text-amber-700 border-amber-300'
                            : st.status === 'cancelled'
                            ? 'bg-rose-50 text-rose-700 border-rose-300'
                            : 'bg-slate-50 text-slate-700 border-slate-300'
                        }`}
                      >
                        <option value="planned">مخططة</option>
                        <option value="in_progress">قيد التنفيذ</option>
                        <option value="completed">اكتملت ✅</option>
                        <option value="cancelled">ملغاة</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => handleRemoveStep(st.id)}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                        title="حذف المرحلة"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Add Step Box */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
            <span className="font-bold text-slate-800 block text-[11px]">
              + إضافة مرحلة أو إجراء جديد للخطة:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <div className="sm:col-span-5">
                <input
                  type="text"
                  placeholder="اسم الإجراء (مثال: حشو عصب، طربوش زيركون)..."
                  value={newStepProcedure}
                  onChange={e => setNewStepProcedure(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <input
                  type="number"
                  placeholder="رقم السن (1-32)"
                  value={newStepTooth}
                  onChange={e => setNewStepTooth(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold outline-none"
                  min={1}
                  max={32}
                />
              </div>
              <div className="sm:col-span-2">
                <input
                  type="number"
                  placeholder="التكلفة (ج.م)"
                  value={newStepEstCost}
                  onChange={e => setNewStepEstCost(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold outline-none"
                />
              </div>
              <div className="sm:col-span-3">
                <button
                  type="button"
                  onClick={handleAddStepToState}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition text-xs flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة المرحلة</span>
                </button>
              </div>
            </div>
            <input
              type="text"
              placeholder="ملاحظات حول هذه المرحلة (اختياري)..."
              value={newStepNotes}
              onChange={e => setNewStepNotes(e.target.value)}
              className="w-full p-1.5 bg-white border border-slate-300 rounded-lg text-xs font-normal outline-none"
            />
          </div>

          {/* Plan General Notes */}
          <div className="space-y-1">
            <label className="font-bold text-slate-700 block text-xs">ملاحظات عامة على خطة العلاج:</label>
            <textarea
              rows={2}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="سجل أي اتفاق مالي، مواعيد مقترحة، أو تعليمات للمريض..."
              className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold outline-none"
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
              <CheckCircle2 className="w-4 h-4" />
              <span>{existingPlan ? 'حفظ التعديلات' : 'اعتماد خطة العلاج'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
