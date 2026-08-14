import React from 'react';
import { Transaction, Patient, ClinicInfo } from '../types';
import { useClinic } from '../context/ClinicContext';
import { Printer, X, Receipt, CheckCircle, ShieldCheck } from 'lucide-react';
import { formatDateDMY } from '../utils/dateFormatter';

interface TransactionReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: Transaction | null;
  patient?: Patient | null;
}

export const TransactionReceiptModal: React.FC<TransactionReceiptModalProps> = ({
  isOpen,
  onClose,
  transaction,
  patient
}) => {
  const { currentClinic, clinicInfo } = useClinic();

  if (!isOpen || !transaction) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 overflow-hidden space-y-4 animate-in fade-in zoom-in-95 print:p-0 print:border-none print:shadow-none">
        
        {/* Modal Controls (Hidden in Print) */}
        <div className="flex justify-between items-center border-b border-slate-100 pb-3 print:hidden">
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-emerald-600" />
            <h3 className="font-extrabold text-base text-slate-900">سند قبض وإيصال سداد مالي</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs transition"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة الإيصال</span>
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-700 font-bold p-1 rounded-lg hover:bg-slate-100 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Receipt Paper Container */}
        <div className="p-6 bg-slate-50/50 rounded-2xl border border-slate-200 space-y-4 print:border-none print:p-0 print:bg-white text-xs">
          
          {/* Clinic Header */}
          <div className="border-b-2 border-slate-800 pb-3 text-center space-y-1">
            <h2 className="text-base font-black text-slate-900">{clinicInfo.name || currentClinic.name}</h2>
            <p className="text-[11px] text-slate-600 font-semibold">{clinicInfo.address} | هاتف: {clinicInfo.phone}</p>
            <div className="inline-block bg-slate-900 text-white px-3 py-0.5 rounded-full text-[10px] font-black tracking-wide">
              سند قبض نقدية رسمي / OFFICIAL RECEIPT
            </div>
          </div>

          {/* Receipt Meta Details */}
          <div className="grid grid-cols-2 gap-2 bg-white p-3 rounded-xl border border-slate-200">
            <div>
              <span className="text-slate-500 font-bold block text-[10px]">رقم السند:</span>
              <span className="font-mono font-black text-slate-800">{transaction.id}</span>
            </div>
            <div>
              <span className="text-slate-500 font-bold block text-[10px]">التاريخ والوقت:</span>
              <span className="font-bold text-slate-800">{formatDateDMY(transaction.date)} - {transaction.time || ''}</span>
            </div>
            <div>
              <span className="text-slate-500 font-bold block text-[10px]">اسم المريض:</span>
              <span className="font-black text-indigo-900 text-sm">{transaction.patientName || patient?.name || 'غير محدد'}</span>
            </div>
            <div>
              <span className="text-slate-500 font-bold block text-[10px]">كود المريض:</span>
              <span className="font-mono font-bold text-slate-700">{patient?.code || '-'}</span>
            </div>
          </div>

          {/* Amount Box */}
          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between">
            <div>
              <span className="text-emerald-800 font-bold text-[11px] block">المبلغ المستلم والمحصل:</span>
              <span className="text-xl font-black text-emerald-700">{transaction.amount.toLocaleString()} ج.م</span>
            </div>
            <div className="text-right">
              <span className="text-slate-600 font-bold text-[10px] block">طريقة الدفع:</span>
              <span className="font-black text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200">
                {transaction.paymentMethod || 'نقدي'}
              </span>
            </div>
          </div>

          {/* Description & Doctor */}
          <div className="space-y-1.5 bg-white p-3 rounded-xl border border-slate-200">
            <div className="flex justify-between">
              <span className="text-slate-500 font-bold">بند التحصيل:</span>
              <span className="font-bold text-slate-900">{transaction.category}</span>
            </div>
            {transaction.doctorName && (
              <div className="flex justify-between">
                <span className="text-slate-500 font-bold">الطبيب المعالج:</span>
                <span className="font-bold text-slate-800">{transaction.doctorName}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-100 pt-1">
              <span className="text-slate-500 font-bold">البيان:</span>
              <span className="font-medium text-slate-800">{transaction.description}</span>
            </div>
          </div>

          {/* Footer & Signatures */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200 text-center">
            <div>
              <span className="text-[10px] text-slate-500 block font-bold">المستلم / الخزينة:</span>
              <span className="font-bold text-slate-800 mt-1 block">{transaction.createdBy || 'مسؤول الاستقبال'}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block font-bold">توقيع المستلم والختم:</span>
              <div className="h-8 border-b border-dashed border-slate-400 mt-1"></div>
            </div>
          </div>
        </div>

        {/* Modal Bottom Close Button (Hidden in Print) */}
        <div className="flex justify-end pt-2 border-t border-slate-100 print:hidden">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg transition cursor-pointer"
          >
            إغلاق النافذة
          </button>
        </div>
      </div>
    </div>
  );
};
