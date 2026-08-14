import React, { useState } from 'react';
import { useClinic } from '../context/ClinicContext';
import { LabOrder } from '../types';
import { formatDateDMY } from '../utils/dateFormatter';
import { FlaskConical, Plus, Search, CheckCircle2, Clock, Truck, ChevronLeft, Trash2, AlertTriangle } from 'lucide-react';
import { PatientSearchSelect } from './PatientSearchSelect';

export const LabOrdersView: React.FC = () => {
  const { labOrders, addLabOrder, updateLabOrderStatus, deleteLabOrder, patients } = useClinic();
  const [showAddModal, setShowAddModal] = useState(false);
  const [labToDelete, setLabToDelete] = useState<LabOrder | null>(null);

  // New Lab Form State
  const [patientId, setPatientId] = useState(patients[0]?.id || '');
  const [labName, setLabName] = useState('معمل النخبة للتركيبات');
  const [itemType, setItemType] = useState('طربوش زيركون');
  const [cost, setCost] = useState('850');
  const [dueDate, setDueDate] = useState('2026-08-18');
  const [notes, setNotes] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const patientObj = patients.find(p => p.id === patientId);
    if (!patientObj) return;

    addLabOrder({
      patientId,
      patientName: patientObj.name,
      labName,
      itemType,
      cost: parseFloat(cost) || 0,
      status: 'sent',
      requestDate: new Date().toISOString().split('T')[0],
      dueDate,
      notes
    });

    setShowAddModal(false);
  };

  const getStatusBadge = (status: LabOrder['status']) => {
    switch (status) {
      case 'requested':
        return <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-0.5 rounded">مطلوب</span>;
      case 'sent':
        return <span className="bg-sky-100 text-sky-800 text-xs font-bold px-2 py-0.5 rounded">أرسل للمعمل</span>;
      case 'received':
        return <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded">استلم بالعيادة</span>;
      case 'fitted':
        return <span className="bg-purple-100 text-purple-800 text-xs font-bold px-2 py-0.5 rounded">تم التركيب للمريض</span>;
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Banner Header - Responsive */}
      <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 shrink-0">
            <FlaskConical className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-800">إدارة طلبات المعمل والتركيبات</h2>
            <p className="text-[11px] sm:text-xs text-slate-500 font-semibold">
              متابعة الطرابيش، الأطقم، والجسور المرسلة للمعامل الطبية ومواعيد التسليم
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-3.5 py-2 rounded-lg shadow-2xs transition shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>+ طلب معمل جديد</span>
        </button>
      </div>

      {/* Lab Orders Section */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-3 border-b border-slate-100 font-bold text-xs sm:text-sm text-slate-800 flex items-center justify-between">
          <span>قائمة التركيبات المطلوبة من المعمل ({labOrders.length})</span>
        </div>

        {/* Mobile View (< 640px) */}
        <div className="block sm:hidden p-3 space-y-3">
          {labOrders.length > 0 ? (
            labOrders.map(lab => (
              <div key={lab.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-900 text-sm">{lab.patientName}</span>
                  <div>{getStatusBadge(lab.status)}</div>
                </div>

                <div className="grid grid-cols-2 gap-2 bg-white p-2 rounded-lg border border-slate-200">
                  <div>
                    <span className="text-slate-400 block text-[10px]">المعمل / النوع</span>
                    <span className="font-extrabold text-purple-800 block">{lab.labName}</span>
                    <span className="text-slate-700 block font-semibold">{lab.itemType}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">الموعد / التكلفة</span>
                    <span className="font-bold text-slate-600 block text-[11px]">تسليم: {formatDateDMY(lab.dueDate)}</span>
                    <span className="text-emerald-700 font-black block">{lab.cost} ج.م</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-slate-200">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-500">الحالة:</span>
                    <select
                      value={lab.status}
                      onChange={e => updateLabOrderStatus(lab.id, e.target.value as LabOrder['status'])}
                      className="bg-white border border-slate-300 rounded px-2 py-1 text-[11px] font-bold text-slate-800 outline-none"
                    >
                      <option value="sent">أرسل للمعمل</option>
                      <option value="received">استلم بالعيادة</option>
                      <option value="fitted">تم التركيب للمريض</option>
                    </select>
                  </div>

                  <button
                    onClick={() => setLabToDelete(lab)}
                    className="p-1.5 text-rose-600 hover:bg-rose-100 bg-rose-50 border border-rose-200 rounded-md transition"
                    title="حذف"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-slate-400 font-semibold bg-slate-50 rounded-xl">
              لا توجد طلبات معمل مسجلة
            </div>
          )}
        </div>

        {/* Tablet & Desktop Table View (>= 640px) */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                <th className="p-3">اسم المريض</th>
                <th className="p-3">اسم المعمل</th>
                <th className="p-3">نوع التركيبة</th>
                <th className="p-3">تاريخ الطلب / التسليم</th>
                <th className="p-3">التكلفة</th>
                <th className="p-3">الحالة</th>
                <th className="p-3">تحديث الحالة</th>
                <th className="p-3 text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-semibold">
              {labOrders.map(lab => (
                <tr key={lab.id} className="hover:bg-slate-50">
                  <td className="p-3 font-bold text-slate-900">{lab.patientName}</td>
                  <td className="p-3 text-purple-800 font-bold">{lab.labName}</td>
                  <td className="p-3 text-slate-800">{lab.itemType}</td>
                  <td className="p-3 text-slate-600 font-mono text-xs">
                    {formatDateDMY(lab.requestDate)} ⬅ <span className="text-sky-700 font-bold">{formatDateDMY(lab.dueDate)}</span>
                  </td>
                  <td className="p-3 text-emerald-700 font-bold">{lab.cost} ج.م</td>
                  <td className="p-3">{getStatusBadge(lab.status)}</td>
                  <td className="p-3">
                    <select
                      value={lab.status}
                      onChange={e => updateLabOrderStatus(lab.id, e.target.value as LabOrder['status'])}
                      className="bg-slate-100 border border-slate-200 rounded px-2 py-1 text-[11px] font-bold text-slate-800 outline-none cursor-pointer"
                    >
                      <option value="sent">أرسل للمعمل</option>
                      <option value="received">استلم بالعيادة</option>
                      <option value="fitted">تم التركيب للمريض</option>
                    </select>
                  </td>
                  <td className="p-3 text-center">
                    <button
                      onClick={() => setLabToDelete(lab)}
                      className="p-1.5 text-rose-600 hover:bg-rose-100 hover:text-rose-800 bg-rose-50 border border-rose-200 rounded-md transition cursor-pointer"
                      title="حذف طلب المعمل"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {labToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-rose-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-black text-lg text-slate-900">تأكيد حذف طلب المعمل</h3>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">
                  هل أنت متأكد من رغبتك في حذف طلب المعمل الخاص بالمريض <span className="font-black text-rose-700">{labToDelete.patientName}</span> ({labToDelete.itemType} - {labToDelete.labName})؟
                </p>
              </div>
            </div>

            <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-800 font-bold">
              ⚠️ تنبيه: سيتم إزالة هذا السجل نهائياً من قائمة طلبات المعامل.
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setLabToDelete(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg transition cursor-pointer"
              >
                تراجع وإلغاء
              </button>
              <button
                onClick={() => {
                  deleteLabOrder(labToDelete.id);
                  setLabToDelete(null);
                }}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-black text-xs rounded-lg shadow-md transition flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>نعم، حذف الطلب</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-extrabold text-base text-slate-900">إنشاء طلب معمل جديد</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 font-bold">✕</button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <PatientSearchSelect
                  patients={patients}
                  selectedPatientId={patientId}
                  onSelectPatient={setPatientId}
                  label="المريض:"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">اسم المعمل:</label>
                <input
                  type="text"
                  value={labName}
                  onChange={e => setLabName(e.target.value)}
                  className="w-full p-2 border rounded-lg"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">نوع التركيبة / الشغل المطلوبة:</label>
                <input
                  type="text"
                  value={itemType}
                  onChange={e => setItemType(e.target.value)}
                  className="w-full p-2 border rounded-lg"
                  placeholder="مثال: طربوش زيركون / جسري إيماكس"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">التكلفة (ج.م):</label>
                  <input
                    type="number"
                    value={cost}
                    onChange={e => setCost(e.target.value)}
                    className="w-full p-2 border rounded-lg font-bold text-emerald-700"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">تاريخ التسليم المتوقع:</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    className="w-full p-2 border rounded-lg"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">ملاحظات ودرجة اللون (Shade):</label>
                <textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="w-full p-2 border rounded-lg h-16"
                  placeholder="مثال: لون A2 حافة شفافة"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-200 text-slate-800 font-bold rounded-lg"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg"
                >
                  حفظ الطلب
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
