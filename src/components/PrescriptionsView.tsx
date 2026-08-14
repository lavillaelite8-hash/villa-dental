import React, { useState } from 'react';
import { useClinic } from '../context/ClinicContext';
import { Prescription, PrescriptionMedication } from '../types';
import { formatDateDMY } from '../utils/dateFormatter';
import { FileText, Printer, Download, Plus, Trash2, Search, CheckCircle2, Calendar, User, Eye, ArrowRight, AlertTriangle } from 'lucide-react';
import { downloadPrescriptionPDF } from '../utils/pdfGenerator';
import { PatientSearchSelect } from './PatientSearchSelect';

interface PrescriptionsViewProps {
  preselectedPatientId?: string;
}

export const PrescriptionsView: React.FC<PrescriptionsViewProps> = ({ preselectedPatientId }) => {
  const { prescriptions, addPrescription, deletePrescription, patients, currentUser, users, clinicInfo, showToast } = useClinic();

  const doctors = users.filter(u => u.role === 'doctor' || u.role === 'admin');

  const [activeTab, setActiveTab] = useState<'create' | 'history'>('create');
  const [patientId, setPatientId] = useState(preselectedPatientId || patients[0]?.id || '');
  const [selectedDoctorName, setSelectedDoctorName] = useState(
    currentUser?.name || doctors[0]?.name || 'د. إبراهيم عبد السلام'
  );
  const [diagnosis, setDiagnosis] = useState('');
  const [medications, setMedications] = useState<PrescriptionMedication[]>([
    { name: '', dose: '', frequency: '', duration: '', notes: '' }
  ]);
  const [notes, setNotes] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Prescription object selected for viewing/printing
  const [selectedRx, setSelectedRx] = useState<Prescription | null>(null);
  const [rxToDelete, setRxToDelete] = useState<Prescription | null>(null);

  const handleAddMedication = () => {
    setMedications([
      ...medications,
      { name: '', dose: '', frequency: '', duration: '', notes: '' }
    ]);
  };

  const handleRemoveMedication = (index: number) => {
    setMedications(medications.filter((_, i) => i !== index));
  };

  const handleMedChange = (index: number, field: keyof PrescriptionMedication, value: string) => {
    const updated = [...medications];
    updated[index] = { ...updated[index], [field]: value };
    setMedications(updated);
  };

  const triggerPDFPrint = () => {
    showToast('جاري تحضير فتح شاشة طباعة الروشتة...');
    setTimeout(() => {
      window.print();
    }, 250);
  };

  const handleDownloadPDF = () => {
    showToast('جاري توليد وتحميل ملف الروشتة PDF...');
    const filename = `روشتة_${previewData.patientName.replace(/\s+/g, '_')}_${previewData.date}`;
    setTimeout(() => {
      const success = downloadPrescriptionPDF('prescription-letterhead', filename);
      if (success) {
        showToast('تم تحميل الروشتة بصيغة PDF بنجاح 📄');
      } else {
        showToast('جاري استخدام خيار الطباعة المباشرة...');
        window.print();
      }
    }, 150);
  };

  const handleSaveAndPrint = (e: React.FormEvent) => {
    e.preventDefault();
    const patientObj = patients.find(p => p.id === patientId);
    if (!patientObj) return;

    const filteredMeds = medications.filter(m => m.name.trim() !== '');
    if (filteredMeds.length === 0) {
      alert('يرجى إضافة دواء واحد على الأقل للروشتة');
      return;
    }

    const newRx = addPrescription({
      patientId,
      patientName: patientObj.name,
      doctorName: selectedDoctorName,
      diagnosis,
      medications: filteredMeds,
      notes
    });

    setSelectedRx(newRx);
    
    // Automatically trigger PDF download
    setTimeout(() => {
      handleDownloadPDF();
    }, 150);
  };

  const handlePrintExistingRx = (rx: Prescription) => {
    setSelectedRx(rx);
    setActiveTab('create');
    setTimeout(() => {
      handleDownloadPDF();
    }, 150);
  };

  // Filtered prescriptions history
  const filteredPrescriptions = prescriptions.filter(
    p =>
      p.patientName.includes(searchTerm.trim()) ||
      p.doctorName.includes(searchTerm.trim()) ||
      p.diagnosis.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  // Selected or form prescription for letterhead preview
  const currentPatientObj = patients.find(p => p.id === patientId);

  const previewData = selectedRx || {
    id: 'preview',
    patientId,
    patientName: currentPatientObj?.name || 'مريض افتراضي',
    doctorName: selectedDoctorName,
    date: new Date().toISOString().split('T')[0],
    diagnosis,
    medications,
    notes
  };

  return (
    <div className="space-y-4 font-cairo">
      {/* Header Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 shrink-0">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-black text-slate-800">إصدار وتجهيز الروشتات الطبية الرقمية (PDF)</h2>
            <p className="text-xs text-slate-500 font-semibold">
              طباعة وتصدير PDF محترف للروشتات والوصفات الطبية بالترويسة المعتمدة
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => {
              setActiveTab('create');
              setSelectedRx(null);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'create'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>كتابة روشتة جديدة</span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'history'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span>سجل الروشتات ({prescriptions.length})</span>
          </button>
          <button
            onClick={handleDownloadPDF}
            className="px-3 sm:px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-lg shadow-xs transition flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>تنزيل PDF مباشر</span>
          </button>
          <button
            onClick={triggerPDFPrint}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg shadow-xs transition flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4 shrink-0" />
            <span>طباعة</span>
          </button>
        </div>
      </div>

      {activeTab === 'history' ? (
        /* Prescriptions History View */
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 space-y-4 no-print">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
            <h3 className="font-extrabold text-sm text-slate-800 flex items-center gap-2">
              <span>سجل الروشتات الطبية الصادرة</span>
              <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-0.5 rounded-full">
                {filteredPrescriptions.length}
              </span>
            </h3>

            <div className="relative w-72">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
              <input
                type="text"
                placeholder="بحث باسم المريض، التشخيص، أو الطبيب..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-3 pr-9 py-1.5 text-xs border border-slate-300 rounded-lg bg-slate-50 font-medium focus:bg-white focus:border-indigo-500 outline-none"
              />
            </div>
          </div>

          {/* Mobile Cards History View (< 640px) */}
          <div className="block sm:hidden space-y-3">
            {filteredPrescriptions.length > 0 ? (
              filteredPrescriptions.map(rx => (
                <div key={rx.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-slate-900 text-sm">{rx.patientName}</span>
                    <span className="text-slate-500 font-mono font-bold text-[11px]">{formatDateDMY(rx.date)}</span>
                  </div>

                  <div className="text-slate-600 bg-white p-2 rounded-lg border border-slate-200 space-y-1">
                    <div className="text-indigo-800 font-bold">🩺 {rx.doctorName}</div>
                    <div className="text-slate-800 font-semibold">📋 {rx.diagnosis}</div>
                    <div className="text-slate-500 text-[10px]">💊 الأدوية ({rx.medications.length}): {rx.medications.map(m => m.name).join(', ')}</div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-200">
                    <button
                      onClick={() => handlePrintExistingRx(rx)}
                      className="bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>
                    <button
                      onClick={() => {
                        setSelectedRx(rx);
                        setActiveTab('create');
                        triggerPDFPrint();
                      }}
                      className="bg-slate-800 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>طباعة</span>
                    </button>
                    <button
                      onClick={() => setRxToDelete(rx)}
                      className="bg-rose-50 border border-rose-200 text-rose-600 p-1.5 rounded-lg transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-slate-400 font-semibold bg-slate-50 rounded-xl">
                لا توجد روشتات سابقة مطابقة للبحث
              </div>
            )}
          </div>

          {/* Tablet & Desktop Table View (>= 640px) */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-right border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <th className="p-3">التاريخ</th>
                  <th className="p-3">اسم المريض</th>
                  <th className="p-3">الطبيب المعالج</th>
                  <th className="p-3">التشخيص</th>
                  <th className="p-3">عدد الأدوية</th>
                  <th className="p-3 text-center">إجراء (معاينة / طباعة PDF)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredPrescriptions.length > 0 ? (
                  filteredPrescriptions.map(rx => (
                    <tr key={rx.id} className="hover:bg-slate-50 transition">
                      <td className="p-3 text-slate-600 font-mono font-bold">{formatDateDMY(rx.date)}</td>
                      <td className="p-3 font-extrabold text-slate-900">{rx.patientName}</td>
                      <td className="p-3 text-indigo-800 font-bold">{rx.doctorName}</td>
                      <td className="p-3 text-slate-700">{rx.diagnosis}</td>
                      <td className="p-3">
                        <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded font-bold">
                          {rx.medications.length} أدوية
                        </span>
                      </td>
                      <td className="p-3 text-center space-x-2 space-x-reverse">
                        <button
                          onClick={() => handlePrintExistingRx(rx)}
                          className="bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white px-3 py-1 rounded-md text-xs font-bold transition inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>تنزيل PDF</span>
                        </button>
                        <button
                          onClick={() => {
                            setSelectedRx(rx);
                            setActiveTab('create');
                            triggerPDFPrint();
                          }}
                          className="bg-slate-100 hover:bg-slate-800 text-slate-700 hover:text-white px-3 py-1 rounded-md text-xs font-bold transition inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>طباعة</span>
                        </button>
                        <button
                          onClick={() => setRxToDelete(rx)}
                          className="bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white px-2.5 py-1 rounded-md text-xs font-bold transition inline-flex items-center gap-1 cursor-pointer"
                          title="حذف الروشتة"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>حذف</span>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400 font-bold">
                      لا يوجد روشتات مسجلة مطابقة للبحث
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Create & Preview Prescription Split View */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Prescription Form (7 Columns) */}
          <div className="lg:col-span-7 bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-4 no-print">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-extrabold text-sm text-slate-800">نموذج كتابة روشتة جديدة</h3>
              {selectedRx && (
                <button
                  type="button"
                  onClick={() => setSelectedRx(null)}
                  className="text-xs text-indigo-600 font-bold hover:underline flex items-center gap-1"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                  <span>العودة للتحرير المباشر</span>
                </button>
              )}
            </div>

            <form onSubmit={handleSaveAndPrint} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <PatientSearchSelect
                    patients={patients}
                    selectedPatientId={patientId}
                    onSelectPatient={id => {
                      setPatientId(id);
                      setSelectedRx(null);
                    }}
                    label="المريض المصدر له الروشتة:"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">الطبيب المعالج (المكتوب بالروشتة):</label>
                  <select
                    value={selectedDoctorName}
                    onChange={e => {
                      setSelectedDoctorName(e.target.value);
                      setSelectedRx(null);
                    }}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-indigo-900 outline-none"
                  >
                    {doctors.map(d => (
                      <option key={d.id} value={d.name}>
                        {d.name} ({d.roleTitle})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">التشخيص الطبي (Diagnosis):</label>
                <input
                  type="text"
                  value={diagnosis}
                  onChange={e => {
                    setDiagnosis(e.target.value);
                    setSelectedRx(null);
                  }}
                  className="w-full p-2 border border-slate-300 rounded-lg font-bold text-slate-900 outline-none focus:border-indigo-500"
                  required
                />
              </div>

              {/* Medications Table */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="font-bold text-slate-700">قائمة الأدوية والوصفات (Rx):</label>
                  <button
                    type="button"
                    onClick={handleAddMedication}
                    className="text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>إضافة دواء</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {medications.map((med, index) => (
                    <div key={index} className="p-2.5 border border-slate-200 rounded-xl bg-slate-50 flex flex-col md:flex-row items-stretch md:items-center gap-2">
                      <input
                        type="text"
                        placeholder="اسم الدواء (مثال: Augmentin 1g)"
                        value={med.name}
                        onChange={e => {
                          handleMedChange(index, 'name', e.target.value);
                          setSelectedRx(null);
                        }}
                        className="flex-1 min-w-0 p-2 border border-slate-300 rounded-lg bg-white font-bold text-xs outline-none focus:border-indigo-500"
                        required
                      />
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="التكرار (كل 12 ساعة)"
                          value={med.frequency}
                          onChange={e => {
                            handleMedChange(index, 'frequency', e.target.value);
                            setSelectedRx(null);
                          }}
                          className="flex-1 sm:w-32 p-2 border border-slate-300 rounded-lg bg-white text-xs outline-none focus:border-indigo-500"
                        />
                        <input
                          type="text"
                          placeholder="المدة (5 أيام)"
                          value={med.duration}
                          onChange={e => {
                            handleMedChange(index, 'duration', e.target.value);
                            setSelectedRx(null);
                          }}
                          className="w-24 sm:w-24 p-2 border border-slate-300 rounded-lg bg-white text-xs outline-none focus:border-indigo-500"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            handleRemoveMedication(index);
                            setSelectedRx(null);
                          }}
                          className="p-2 text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition cursor-pointer shrink-0"
                          title="حذف هذا الدواء"
                        >
                          <Trash2 className="w-4 h-4 text-rose-600" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">ملاحظات وتعليمات هامة للمريض:</label>
                <textarea
                  value={notes}
                  onChange={e => {
                    setNotes(e.target.value);
                    setSelectedRx(null);
                  }}
                  className="w-full p-2 border border-slate-300 rounded-lg h-16 outline-none font-medium"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>حفظ وتنزيل الروشتة PDF</span>
                </button>
                <button
                  type="button"
                  onClick={triggerPDFPrint}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>طباعة</span>
                </button>
              </div>
            </form>
          </div>

          {/* Prescription Letterhead Card (5 Columns + Printable Area) */}
          <div className="lg:col-span-5 flex flex-col gap-2">
            <div className="bg-slate-900 text-white p-2.5 rounded-xl flex items-center justify-between text-xs no-print">
              <span className="font-bold flex items-center gap-1.5 text-slate-200">
                <Eye className="w-4 h-4 text-emerald-400" /> معاينة الروشتة الرسمية
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleDownloadPDF}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1 rounded-lg text-xs font-black transition flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تحميل PDF</span>
                </button>
                <button
                  type="button"
                  onClick={triggerPDFPrint}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>طباعة</span>
                </button>
              </div>
            </div>

            <div
              id="prescription-letterhead"
              className="bg-white p-6 rounded-xl border border-slate-300 shadow-md printable-area font-cairo flex flex-col justify-between"
            >
            <div>
              {/* Official Letterhead Header */}
              <div className="border-b-2 border-indigo-900 pb-3 mb-4 flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-black text-indigo-950 leading-tight">
                    {clinicInfo.name}
                  </h2>
                  <p className="text-[11px] font-bold text-indigo-800 mt-0.5">
                    {previewData.doctorName} - {clinicInfo.subtitle}
                  </p>
                  <p className="text-[10px] text-slate-500 font-semibold">{clinicInfo.branch}</p>
                </div>
                <div className="text-left text-[10px] text-slate-600 font-bold space-y-0.5 shrink-0">
                  <div>{clinicInfo.address}</div>
                  <div>هاتف: {clinicInfo.phone}</div>
                  <div className="text-indigo-700 font-mono">Dentolize RX Card</div>
                </div>
              </div>

              {/* Patient Details & Date Row */}
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-xs mb-4 flex justify-between font-bold text-slate-800">
                <div>المريض: <span className="text-slate-900 font-extrabold">{previewData.patientName}</span></div>
                <div>التاريخ: <span className="text-slate-900 font-mono">{formatDateDMY(previewData.date)}</span></div>
              </div>

              {/* Diagnosis */}
              {previewData.diagnosis && (
                <div className="mb-3 text-xs bg-indigo-50/60 p-2 rounded-md border border-indigo-100">
                  <span className="font-bold text-indigo-900">التشخيص (Diagnosis): </span>
                  <span className="font-extrabold text-slate-900">{previewData.diagnosis}</span>
                </div>
              )}

              {/* Rx Icon */}
              <div className="text-3xl font-black text-sky-800 mb-2 italic tracking-widest">Rx</div>

              {/* Medications List */}
              <div className="space-y-3 min-h-[180px] text-xs">
                {previewData.medications.filter(m => m.name.trim() !== '' || m.dose?.trim() !== '').length > 0 ? (
                  previewData.medications
                    .filter(m => m.name.trim() !== '' || m.dose?.trim() !== '')
                    .map((m, i) => (
                      <div key={i} className="border-b border-slate-100 pb-2">
                        <div className="font-black text-sm text-slate-900 flex justify-between">
                          <span>{i + 1}. {m.name}</span>
                          {m.dose && <span className="text-slate-500 font-mono text-[11px]">{m.dose}</span>}
                        </div>
                        <div className="text-slate-600 font-bold mt-0.5 mr-3 flex justify-between text-[11px]">
                          <span>{m.frequency ? `• الجرعة: ${m.frequency}` : ''} {m.notes ? `(${m.notes})` : ''}</span>
                          {m.duration && <span className="text-slate-500 font-semibold">المدة: {m.duration}</span>}
                        </div>
                      </div>
                    ))
                ) : (
                  <div className="text-slate-400 font-bold p-6 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                    أدخل بيانات الأدوية والجرعات ليتم عرضها في المعاينة والطباعة...
                  </div>
                )}
              </div>

              {/* Doctor's Notes */}
              {previewData.notes && (
                <div className="mt-3 p-2 bg-slate-50 rounded border border-slate-200 text-[11px]">
                  <span className="font-bold text-slate-700">تعليمات وملاحظات: </span>
                  <span className="text-slate-900 font-medium">{previewData.notes}</span>
                </div>
              )}
            </div>

            {/* Footer Signature */}
            <div className="border-t-2 border-slate-200 pt-3 mt-6 text-[11px] text-slate-600 font-bold flex justify-between items-end">
              <div>
                <div>توقيع وختم الطبيب المعالج:</div>
                <div className="font-extrabold text-indigo-950 mt-4 text-xs">{previewData.doctorName}</div>
              </div>
              <div className="text-[9px] text-slate-400 font-mono">
                Dentolize Clinic System - Official Document
              </div>
            </div>
            </div>
          </div>
        </div>
      )}
      {/* Delete Prescription Modal */}
      {rxToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-rose-200 space-y-4 animate-in fade-in zoom-in-95 font-cairo">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-black text-lg text-slate-900">حذف روشتة طبية</h3>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">
                  هل أنت متأكد من حذف الروشتة الصادرة للمريض <span className="font-black text-rose-700">{rxToDelete.patientName}</span> بتاريخ <span className="font-mono bg-slate-100 px-1 rounded">{formatDateDMY(rxToDelete.date)}</span> (التشخيص: {rxToDelete.diagnosis})؟
                </p>
              </div>
            </div>

            <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-800 font-bold">
              ⚠️ تنبيه: سيتم إزالة هذه الروشتة نهائياً من سجل الروشتات الصادرة.
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setRxToDelete(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg transition cursor-pointer"
              >
                تراجع وإلغاء
              </button>
              <button
                onClick={() => {
                  deletePrescription(rxToDelete.id);
                  if (selectedRx?.id === rxToDelete.id) {
                    setSelectedRx(null);
                  }
                  setRxToDelete(null);
                }}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-black text-xs rounded-lg shadow-md transition flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>نعم، حذف الروشتة</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

