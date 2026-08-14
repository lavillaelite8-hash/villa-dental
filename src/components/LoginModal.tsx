import React, { useState } from 'react';
import { useClinic } from '../context/ClinicContext';
import { Lock, User, KeyRound, ShieldCheck } from 'lucide-react';

export const LoginModal: React.FC = () => {
  const { login } = useClinic();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [clinicCode, setClinicCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const success = login(username.trim(), password, clinicCode.trim());
    if (!success) {
      setErrorMsg('اسم المستخدم، كود العيادة أو كلمة المرور غير صحيحة.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0c3150]/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 bg-indigo-600 rounded-2xl mx-auto flex items-center justify-center text-white text-2xl font-black shadow-lg">
            D
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">Dentolize Multi-Clinic OS</h2>
          <p className="text-xs text-slate-500 font-semibold">
            نظام إدارة العيادات والتراخيص - تسجيل دخول مشفر وآمن
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold rounded-xl text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs font-bold">
          <div>
            <label className="block text-slate-700 mb-1">كود الترخيص / العيادة (Clinic License Code):</label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-indigo-600 absolute right-3 top-2.5" />
              <input
                type="text"
                value={clinicCode}
                onChange={e => setClinicCode(e.target.value.toUpperCase())}
                className="w-full bg-indigo-50/50 border border-indigo-200 focus:bg-white focus:border-indigo-500 rounded-xl pr-9 pl-3 py-2 text-indigo-950 font-mono font-black outline-none"
                placeholder="أدخل كود ترخيص عيادتك..."
              />
            </div>
            <p className="text-[10px] text-slate-500 mt-0.5">اكتب كود الترخيص المخصص لعيادتك للدخول المباشر</p>
          </div>

          <div>
            <label className="block text-slate-700 mb-1">اسم المستخدم (Username):</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 focus:bg-white focus:border-indigo-500 rounded-xl pr-9 pl-3 py-2 text-slate-900 outline-none"
                placeholder="ادخل اسم المستخدم..."
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 mb-1">كلمة المرور (Password):</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 focus:bg-white focus:border-indigo-500 rounded-xl pr-9 pl-3 py-2 text-slate-900 outline-none"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-sm rounded-xl shadow-md transition cursor-pointer flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>تسجيل الدخول الآمن للنظام</span>
          </button>
        </form>

        <div className="pt-2 border-t border-slate-100 text-center text-[11px] text-slate-400 font-medium">
          🔒 جميع الاتصالات والمعاملات مشفرة وفق أعلى معايير أمان البيانات الطبية
        </div>
      </div>
    </div>
  );
};

