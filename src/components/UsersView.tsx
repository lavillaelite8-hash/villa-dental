import React, { useState } from 'react';
import { useClinic } from '../context/ClinicContext';
import {
  UserCog,
  Building,
  Key,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  UserPlus,
  Save,
  Building2,
  AlertTriangle,
  DoorOpen,
  PlusCircle,
  Stethoscope,
  Palette,
  Clock
} from 'lucide-react';
import { User, Role, ClinicRoom } from '../types';

export const UsersView: React.FC = () => {
  const {
    users,
    currentUser,
    switchDemoRole,
    addUser,
    editUser,
    deleteUser,
    changeUserPassword,
    clinicInfo,
    updateClinicInfo,
    rooms,
    addRoom,
    editRoom,
    deleteRoom
  } = useClinic();

  // Active Sub-Tab: 'users' | 'rooms' | 'clinic'
  const [activeSubTab, setActiveSubTab] = useState<'users' | 'rooms' | 'clinic'>('users');

  // Clinic Info Form State
  const [clinicName, setClinicName] = useState(clinicInfo.name);
  const [clinicSubtitle, setClinicSubtitle] = useState(clinicInfo.subtitle);
  const [clinicBranch, setClinicBranch] = useState(clinicInfo.branch);
  const [clinicPhone, setClinicPhone] = useState(clinicInfo.phone);
  const [clinicAddress, setClinicAddress] = useState(clinicInfo.address);
  const [clinicStartHour, setClinicStartHour] = useState(clinicInfo.startHour || '09:00');
  const [clinicEndHour, setClinicEndHour] = useState(clinicInfo.endHour || '22:00');
  const [clinicSlotDuration, setClinicSlotDuration] = useState<number>(clinicInfo.slotDuration || 30);

  // User Modals & State
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [selfDeleteError, setSelfDeleteError] = useState(false);
  const [activeUser, setActiveUser] = useState<User | null>(null);

  // User Form State
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('doctor');
  const [roleTitle, setRoleTitle] = useState('طبيب أسنان');
  const [phone, setPhone] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Password Visibility Toggles
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const [newPasswordValue, setNewPasswordValue] = useState('');

  // Room Modals & State
  const [showAddRoomModal, setShowAddRoomModal] = useState(false);
  const [showEditRoomModal, setShowEditRoomModal] = useState(false);
  const [activeRoom, setActiveRoom] = useState<ClinicRoom | null>(null);
  const [roomToDelete, setRoomToDelete] = useState<ClinicRoom | null>(null);

  const [roomNameInput, setRoomNameInput] = useState('');
  const [roomDoctorInput, setRoomDoctorInput] = useState('');
  const [roomColorInput, setRoomColorInput] = useState('bg-indigo-500');
  const [roomError, setRoomError] = useState<string | null>(null);

  const doctors = users.filter(u => u.role === 'doctor' || u.role === 'admin');

  const COLOR_OPTIONS = [
    { label: 'أخضر زمردي', value: 'bg-emerald-500' },
    { label: 'أزرق نيلي', value: 'bg-indigo-500' },
    { label: 'بنفسجي', value: 'bg-purple-500' },
    { label: 'أزرق سماوي', value: 'bg-sky-500' },
    { label: 'ذهبي دافئ', value: 'bg-amber-500' },
    { label: 'وردي زاهي', value: 'bg-rose-500' },
    { label: 'تركواز', value: 'bg-teal-500' },
    { label: 'أزرق ملكي', value: 'bg-blue-600' },
  ];

  // Toggle Password Visibility for specific user
  const togglePasswordVisibility = (userId: string) => {
    setVisiblePasswords(prev => ({ ...prev, [userId]: !prev[userId] }));
  };

  // Save Clinic Info Updates
  const handleSaveClinicInfo = (e: React.FormEvent) => {
    e.preventDefault();
    updateClinicInfo({
      name: clinicName.trim(),
      subtitle: clinicSubtitle.trim(),
      branch: clinicBranch.trim(),
      phone: clinicPhone.trim(),
      address: clinicAddress.trim(),
      startHour: clinicStartHour,
      endHour: clinicEndHour,
      slotDuration: clinicSlotDuration
    });
  };

  // Open Add User Modal
  const handleOpenAdd = () => {
    setName('');
    setUsername('');
    setPassword('123456');
    setRole('doctor');
    setRoleTitle('طبيب أسنان وجراحة الفم');
    setPhone('');
    setFormError(null);
    setShowAddModal(true);
  };

  // Open Edit User Modal
  const handleOpenEdit = (user: User) => {
    setActiveUser(user);
    setName(user.name);
    setUsername(user.username);
    setRole(user.role);
    setRoleTitle(user.roleTitle);
    setPhone(user.phone || '');
    setFormError(null);
    setShowEditModal(true);
  };

  // Open Change Password Modal
  const handleOpenPassword = (user: User) => {
    setActiveUser(user);
    setNewPasswordValue('');
    setShowPasswordModal(true);
  };

  // Submit Add User
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim() || !username.trim() || !password.trim()) {
      setFormError('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    if (users.some(u => u.username.toLowerCase() === username.trim().toLowerCase())) {
      setFormError(`اسم المستخدم (${username.trim()}) مستخدم بالفعل، يرجى اختيار اسم آخري.`);
      return;
    }

    addUser({
      name: name.trim(),
      username: username.trim(),
      password: password.trim(),
      role,
      roleTitle: roleTitle.trim() || (role === 'admin' ? 'مدير النظام' : role === 'doctor' ? 'طبيب أسنان' : 'موظف عيادة'),
      phone: phone.trim(),
      avatar: role === 'doctor' || role === 'admin'
        ? 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=150&q=80'
        : 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80'
    });

    setShowAddModal(false);
  };

  // Submit Edit User
  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!activeUser || !name.trim() || !username.trim()) {
      setFormError('يرجى ملء كافة الحقول المطلوبة');
      return;
    }

    if (username.trim().toLowerCase() !== activeUser.username.toLowerCase()) {
      if (users.some(u => u.username.toLowerCase() === username.trim().toLowerCase())) {
        setFormError(`اسم المستخدم (${username.trim()}) مستخدم بالفعل بحساب آخر.`);
        return;
      }
    }

    editUser(activeUser.id, {
      name: name.trim(),
      username: username.trim(),
      role,
      roleTitle: roleTitle.trim(),
      phone: phone.trim()
    });

    setShowEditModal(false);
    setActiveUser(null);
  };

  // Submit Password Change
  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUser || !newPasswordValue.trim()) return;

    changeUserPassword(activeUser.id, newPasswordValue.trim());

    setShowPasswordModal(false);
    setActiveUser(null);
  };

  // Initiate Delete User
  const handleInitiateDelete = (user: User) => {
    if (user.id === currentUser?.id) {
      setSelfDeleteError(true);
      return;
    }
    setUserToDelete(user);
  };

  // Confirm Final User Deletion
  const handleConfirmDelete = () => {
    if (!userToDelete) return;
    deleteUser(userToDelete.id);
    setUserToDelete(null);
  };

  // ROOMS HANDLERS
  const handleOpenAddRoom = () => {
    setRoomNameInput('');
    setRoomDoctorInput(doctors[0]?.name || 'د. محمد مصطفى');
    setRoomColorInput('bg-indigo-500');
    setRoomError(null);
    setShowAddRoomModal(true);
  };

  const handleAddRoomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRoomError(null);

    if (!roomNameInput.trim()) {
      setRoomError('يرجى كتابة اسم العيادة أو الوحدة');
      return;
    }

    if (rooms.some(r => r.name.trim().toLowerCase() === roomNameInput.trim().toLowerCase())) {
      setRoomError(`العيادة أو الوحدة (${roomNameInput.trim()}) موجودة بالفعل.`);
      return;
    }

    addRoom({
      name: roomNameInput.trim(),
      doctorAssigned: roomDoctorInput.trim() || 'بدون طبيب محدد',
      color: roomColorInput
    });

    setShowAddRoomModal(false);
  };

  const handleOpenEditRoom = (room: ClinicRoom) => {
    setActiveRoom(room);
    setRoomNameInput(room.name);
    setRoomDoctorInput(room.doctorAssigned || '');
    setRoomColorInput(room.color || 'bg-indigo-500');
    setRoomError(null);
    setShowEditRoomModal(true);
  };

  const handleEditRoomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoom || !roomNameInput.trim()) return;

    editRoom(activeRoom.id, {
      name: roomNameInput.trim(),
      doctorAssigned: roomDoctorInput.trim() || 'بدون طبيب محدد',
      color: roomColorInput
    });

    setShowEditRoomModal(false);
    setActiveRoom(null);
  };

  const handleConfirmDeleteRoom = () => {
    if (!roomToDelete) return;
    deleteRoom(roomToDelete.id);
    setRoomToDelete(null);
  };

  return (
    <div className="space-y-4 font-cairo">
      {/* Top Banner Header */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
            <UserCog className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">إدارة العيادة والحسابات والوحدات والصلاحيات</h2>
            <p className="text-xs text-slate-500 font-semibold">
              إضافة وإزالة أماكن العيادات والأطباء، التحكم بالحسابات، وتغيير كلمات المرور والفرع
            </p>
          </div>
        </div>

        {/* Sub Navigation Tabs */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-bold">
          <button
            onClick={() => setActiveSubTab('users')}
            className={`px-3 py-1.5 rounded-md transition flex items-center gap-1.5 ${
              activeSubTab === 'users' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserCog className="w-4 h-4" />
            <span>حسابات الموظفين والأطباء ({users.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('rooms')}
            className={`px-3 py-1.5 rounded-md transition flex items-center gap-1.5 ${
              activeSubTab === 'rooms' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <DoorOpen className="w-4 h-4" />
            <span>أماكن ووحدات العيادات ({rooms.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('clinic')}
            className={`px-3 py-1.5 rounded-md transition flex items-center gap-1.5 ${
              activeSubTab === 'clinic' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building className="w-4 h-4" />
            <span>بيانات المسمى والفرع للعيادة</span>
          </button>
        </div>
      </div>

      {/* SUB TAB 1: USERS & DOCTORS MANAGEMENT */}
      {activeSubTab === 'users' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
            <div className="text-xs font-bold text-slate-700">
              الحساب الحالي النشط: <span className="text-indigo-800 font-black">{currentUser?.name} ({currentUser?.roleTitle})</span>
            </div>

            <button
              onClick={handleOpenAdd}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-md shadow-2xs transition cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>+ إضافة حساب موظف / طبيب جديد</span>
            </button>
          </div>

          {/* Users Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="p-3 border-b border-slate-100 font-extrabold text-xs text-slate-800 flex items-center justify-between">
              <span>قائمة حسابات الأطباء والموظفين المعتمدين بالنظام</span>
              <span className="text-[11px] text-slate-400 font-normal">اضغط على أيقونة العين 👁️ لكشف كلمة المرور</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                    <th className="p-3">اسم الموظف / الطبيب</th>
                    <th className="p-3">اسم المستخدم (Username)</th>
                    <th className="p-3">كلمة المرور</th>
                    <th className="p-3">الدور والصلاحية</th>
                    <th className="p-3">رقم الهاتف</th>
                    <th className="p-3 text-center">إجراءات الحساب (تعديل / كلمة السر / حذف)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-semibold">
                  {users.map(u => {
                    const isPassVisible = visiblePasswords[u.id];
                    const userPass = u.password || (u.role === 'admin' ? 'admin123' : u.role === 'doctor' ? 'doc123' : 'rec123');

                    return (
                      <tr key={u.id} className="hover:bg-slate-50 transition">
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <img
                              src={u.avatar || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=150&q=80'}
                              alt={u.name}
                              className="w-8 h-8 rounded-full border border-slate-200 object-cover"
                            />
                            <div>
                              <div className="font-extrabold text-slate-900 text-sm">{u.name}</div>
                              <div className="text-[10px] text-indigo-600 font-bold">{u.roleTitle}</div>
                            </div>
                          </div>
                        </td>

                        <td className="p-3 font-mono font-bold text-indigo-900">{u.username}</td>

                        {/* Password with Reveal Toggle */}
                        <td className="p-3 font-mono">
                          <div className="inline-flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200 text-slate-700">
                            <Key className="w-3.5 h-3.5 text-amber-600" />
                            <span className="font-extrabold">{isPassVisible ? userPass : '••••••••'}</span>
                            <button
                              onClick={() => togglePasswordVisibility(u.id)}
                              className="text-slate-400 hover:text-indigo-600 mr-1 cursor-pointer"
                              title={isPassVisible ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                            >
                              {isPassVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </td>

                        <td className="p-3">
                          <span
                            className={`text-[11px] font-extrabold px-2.5 py-1 rounded-md border ${
                              u.role === 'admin'
                                ? 'bg-rose-50 text-rose-800 border-rose-200'
                                : u.role === 'doctor'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : u.role === 'accountant'
                                ? 'bg-purple-50 text-purple-800 border-purple-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                          >
                            {u.role === 'admin' ? 'مدير نظام (Admin)' : u.role === 'doctor' ? 'طبيب معالج' : u.role === 'accountant' ? 'محاسب مالي' : 'استقبال / مواعيد'}
                          </span>
                        </td>

                        <td className="p-3 text-slate-700 font-bold">{u.phone || 'غير مسجل'}</td>

                        {/* User Actions */}
                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => handleOpenEdit(u)}
                              className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition cursor-pointer"
                              title="تعديل بيانات الحساب"
                            >
                              <Edit className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => handleOpenPassword(u)}
                              className="p-1.5 text-slate-600 hover:text-amber-600 hover:bg-amber-50 rounded-md transition cursor-pointer"
                              title="تغيير كلمة المرور"
                            >
                              <Key className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => handleInitiateDelete(u)}
                              className="p-1.5 text-rose-600 hover:bg-rose-100 hover:text-rose-800 bg-rose-50 border border-rose-200 rounded-md transition cursor-pointer"
                              title="حذف هذا الحساب نهائياً"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB TAB 2: CLINIC ROOMS / LOCATIONS MANAGEMENT */}
      {activeSubTab === 'rooms' && (
        <div className="space-y-4">
          <div className="flex flex-wrap justify-between items-center bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs gap-3">
            <div>
              <div className="text-xs font-extrabold text-slate-900">إدارة أماكن العيادات والوحدات بالنظام</div>
              <p className="text-[11px] text-slate-500 font-semibold">
                يمكنك إضافة عيادات جديدة أو تعديل اسمها والدكتور المسؤول عنها أو حذف أي عيادة نهائياً بحرية تامة
              </p>
            </div>

            <button
              onClick={handleOpenAddRoom}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-md shadow-2xs transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>+ إضافة عيادة / وحدة جديدة</span>
            </button>
          </div>

          {/* Rooms Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {rooms.map(room => (
              <div
                key={room.id}
                className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between space-y-3 hover:border-indigo-300 transition"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-3.5 h-3.5 rounded-full ${room.color || 'bg-indigo-500'} shrink-0 shadow-xs`} />
                    <div>
                      <h3 className="font-black text-sm text-slate-900">{room.name}</h3>
                      <div className="flex items-center gap-1 text-[11px] text-indigo-700 font-bold mt-0.5">
                        <Stethoscope className="w-3.5 h-3.5 text-indigo-500" />
                        <span>الطبيب المسؤول: {room.doctorAssigned || 'غير محدد'}</span>
                      </div>
                    </div>
                  </div>

                  <span className="text-[10px] font-mono font-extrabold bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200">
                    {room.id}
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] text-emerald-700 font-extrabold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    نشطة بجدول المواعيد
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEditRoom(room)}
                      className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition cursor-pointer"
                      title="تعديل العيادة / الطبيب"
                    >
                      <Edit className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => setRoomToDelete(room)}
                      className="p-1.5 text-rose-600 hover:bg-rose-100 hover:text-rose-800 bg-rose-50 border border-rose-200 rounded-md transition cursor-pointer"
                      title="حذف هذه العيادة نهائياً"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB TAB 3: CLINIC BRANDING & SETTINGS */}
      {activeSubTab === 'clinic' && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs max-w-2xl space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-indigo-600" />
            <h3 className="font-extrabold text-base text-slate-900">إعدادات مسميات وبيانات العيادة والفرع</h3>
          </div>

          <form onSubmit={handleSaveClinicInfo} className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">اسم المركز / العيادة الرئيسي:</label>
              <input
                type="text"
                value={clinicName}
                onChange={e => setClinicName(e.target.value)}
                placeholder="مثال: مركز Dentolize لطب وتجميل الأسنان"
                className="w-full p-2.5 border border-slate-300 rounded-lg bg-slate-50 font-extrabold text-slate-900 focus:bg-white focus:border-indigo-500 outline-none"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">الوصف والدرجة العلمية الطبية:</label>
              <input
                type="text"
                value={clinicSubtitle}
                onChange={e => setClinicSubtitle(e.target.value)}
                placeholder="مثال: استشاري جراحة الفم وزراعة والتركيبات المتقدمة"
                className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">اسم الفرع الحالي:</label>
                <input
                  type="text"
                  value={clinicBranch}
                  onChange={e => setClinicBranch(e.target.value)}
                  placeholder="مثال: فرع أكتوبر - El Villa"
                  className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">رقم هاتف التواصل للعيادة:</label>
                <input
                  type="text"
                  value={clinicPhone}
                  onChange={e => setClinicPhone(e.target.value)}
                  placeholder="01001234567"
                  className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">عنوان العيادة التفصيلي:</label>
              <input
                type="text"
                value={clinicAddress}
                onChange={e => setClinicAddress(e.target.value)}
                placeholder="مثال: مجمع العيادات الطبية والمتخصصة - السادس من أكتوبر"
                className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 outline-none"
              />
            </div>

            {/* Operating & Working Hours Configuration */}
            <div className="bg-indigo-50/60 p-3.5 rounded-xl border border-indigo-100 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-indigo-950 text-xs flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-indigo-600" />
                  <span>مواعيد وساعات العمل الرسمية للعيادة (جدول الأجندة والمواعيد):</span>
                </span>
                <span className="text-[11px] font-bold text-indigo-600 bg-white px-2 py-0.5 rounded border border-indigo-200">
                  يبدأ الحجز من {clinicStartHour} حتى {clinicEndHour}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1 text-[11px]">
                    وقت بدء العمل اليومي:
                  </label>
                  <input
                    type="time"
                    value={clinicStartHour}
                    onChange={e => setClinicStartHour(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-white font-mono font-bold text-slate-900 outline-none"
                    required
                  />
                  <span className="text-[10px] text-slate-500 mt-0.5 block">الافتراضي: 09:00 صباحاً</span>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1 text-[11px]">
                    وقت نهاية العمل اليومي:
                  </label>
                  <input
                    type="time"
                    value={clinicEndHour}
                    onChange={e => setClinicEndHour(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-white font-mono font-bold text-slate-900 outline-none"
                    required
                  />
                  <span className="text-[10px] text-slate-500 mt-0.5 block">الافتراضي: 22:00 (10:00 مساءً)</span>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1 text-[11px]">
                    مدة السلوت / الكشف:
                  </label>
                  <select
                    value={clinicSlotDuration}
                    onChange={e => setClinicSlotDuration(Number(e.target.value))}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-white font-bold text-slate-900 outline-none"
                  >
                    <option value={15}>15 دقيقة</option>
                    <option value={20}>20 دقيقة</option>
                    <option value={30}>30 دقيقة (موصى به)</option>
                    <option value={45}>45 دقيقة</option>
                    <option value={60}>60 دقيقة (ساعة كاملة)</option>
                  </select>
                  <span className="text-[10px] text-slate-500 mt-0.5 block">تقسيم فترات جدول المواعيد</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-1.5 px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-md shadow-2xs transition cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>حفظ التعديلات للعيادة</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: Delete User Confirmation */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-rose-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-black text-lg text-slate-900">تأكيد حذف الحساب نهائياً</h3>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">
                  هل أنت متأكد من رغبتك في حذف حساب <span className="font-black text-rose-700">{userToDelete.name}</span> (اسم المستخدم: <code className="font-mono bg-slate-100 px-1 rounded">{userToDelete.username}</code>)؟
                </p>
              </div>
            </div>

            <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-800 font-bold">
              ⚠️ تنبيه: سيتم حذف بيانات هذا الموظف/الطبيب من قائمة الحسابات المعتمدة ولن يستطيع الدخول بالنظام بعد ذلك.
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setUserToDelete(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg transition cursor-pointer"
              >
                تراجع وإلغاء
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-black text-xs rounded-lg shadow-md transition flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>نعم، حذف الحساب نهائياً</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Delete Room Confirmation */}
      {roomToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-rose-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-black text-lg text-slate-900">تأكيد حذف العيادة / الوحدة</h3>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">
                  هل أنت متأكد من رغبتك في حذف <span className="font-black text-rose-700">({roomToDelete.name})</span> المسندة للدكتور ({roomToDelete.doctorAssigned})؟
                </p>
              </div>
            </div>

            <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-800 font-bold">
              ⚠️ تنبيه: سيتم إزالة هذه العيادة من جدول المواعيد وخيارات الحجز في النظام.
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setRoomToDelete(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg transition cursor-pointer"
              >
                تراجع وإلغاء
              </button>
              <button
                onClick={handleConfirmDeleteRoom}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-black text-xs rounded-lg shadow-md transition flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>نعم، حذف العيادة نهائياً</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Add New Clinic Room */}
      {showAddRoomModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <DoorOpen className="w-5 h-5 text-indigo-600" />
                <h3 className="font-extrabold text-base text-slate-900">إضافة مكان عيادة / وحدة جديدة</h3>
              </div>
              <button onClick={() => setShowAddRoomModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg cursor-pointer">
                ✕
              </button>
            </div>

            {roomError && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 font-bold text-xs rounded-lg flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{roomError}</span>
              </div>
            )}

            <form onSubmit={handleAddRoomSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">اسم العيادة / الوحدة:</label>
                <input
                  type="text"
                  value={roomNameInput}
                  onChange={e => setRoomNameInput(e.target.value)}
                  placeholder="مثال: clinic E، عيادة التركيبات، عيادة الجراحة..."
                  className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 outline-none focus:bg-white focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">اسم الطبيب المسؤول عن هذه العيادة:</label>
                <input
                  type="text"
                  value={roomDoctorInput}
                  onChange={e => setRoomDoctorInput(e.target.value)}
                  placeholder="مثال: د. إبراهيم عبد السلام أو اختر من قائمة الأطباء..."
                  className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 outline-none mb-1.5"
                />
                <div className="flex flex-wrap gap-1">
                  {doctors.map(doc => (
                    <button
                      type="button"
                      key={doc.id}
                      onClick={() => setRoomDoctorInput(doc.name)}
                      className="px-2 py-0.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded text-[10px] font-bold border border-indigo-200 transition cursor-pointer"
                    >
                      + {doc.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">لون التمييز بالجدول:</label>
                <div className="grid grid-cols-4 gap-2">
                  {COLOR_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setRoomColorInput(opt.value)}
                      className={`p-1.5 rounded-lg border text-center transition flex items-center justify-center gap-1 cursor-pointer ${
                        roomColorInput === opt.value ? 'border-indigo-600 bg-indigo-50 font-bold' : 'border-slate-200 bg-slate-50'
                      }`}
                    >
                      <div className={`w-3 h-3 rounded-full ${opt.value}`} />
                      <span className="text-[10px] text-slate-800">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddRoomModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-md transition cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-md shadow-2xs transition cursor-pointer"
                >
                  حفظ العيادة الجديدة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Edit Clinic Room */}
      {showEditRoomModal && activeRoom && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Edit className="w-5 h-5 text-indigo-600" />
                <h3 className="font-extrabold text-base text-slate-900">تعديل عيادة: {activeRoom.name}</h3>
              </div>
              <button onClick={() => setShowEditRoomModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handleEditRoomSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">اسم العيادة / الوحدة:</label>
                <input
                  type="text"
                  value={roomNameInput}
                  onChange={e => setRoomNameInput(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">اسم الطبيب المسؤول:</label>
                <input
                  type="text"
                  value={roomDoctorInput}
                  onChange={e => setRoomDoctorInput(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 outline-none mb-1.5"
                />
                <div className="flex flex-wrap gap-1">
                  {doctors.map(doc => (
                    <button
                      type="button"
                      key={doc.id}
                      onClick={() => setRoomDoctorInput(doc.name)}
                      className="px-2 py-0.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded text-[10px] font-bold border border-indigo-200 transition cursor-pointer"
                    >
                      + {doc.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">لون التمييز بالجدول:</label>
                <div className="grid grid-cols-4 gap-2">
                  {COLOR_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setRoomColorInput(opt.value)}
                      className={`p-1.5 rounded-lg border text-center transition flex items-center justify-center gap-1 cursor-pointer ${
                        roomColorInput === opt.value ? 'border-indigo-600 bg-indigo-50 font-bold' : 'border-slate-200 bg-slate-50'
                      }`}
                    >
                      <div className={`w-3 h-3 rounded-full ${opt.value}`} />
                      <span className="text-[10px] text-slate-800">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowEditRoomModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-md transition cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-md shadow-2xs transition cursor-pointer"
                >
                  حفظ التعديلات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Self Delete Blocked Error */}
      {selfDeleteError && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-amber-200 space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 mx-auto flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="font-black text-base text-slate-900">لا يمكنك حذف حسابك الحالي</h3>
              <p className="text-xs text-slate-600 font-semibold leading-relaxed">
                أنت تستخدم هذا الحساب حالياً للتحكم بالنظام. لحذفه، يرجى الدخول بحساب أدمن آخر أولاً.
              </p>
            </div>
            <button
              onClick={() => setSelfDeleteError(false)}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg transition cursor-pointer"
            >
              حسناً، فهمت
            </button>
          </div>
        </div>
      )}

      {/* MODAL: Add New User */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-indigo-600" />
                <h3 className="font-extrabold text-base text-slate-900">إضافة حساب طبيب / موظف جديد</h3>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg cursor-pointer">
                ✕
              </button>
            </div>

            {formError && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 font-bold text-xs rounded-lg flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">اسم الطبيب أو الموظف بالكامل:</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="د. محمد مصطفى أو م. هبة محمود..."
                  className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 outline-none focus:bg-white focus:border-indigo-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">اسم المستخدم (Username):</label>
                  <input
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder="مثال: dr_mostafa"
                    className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 font-mono outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">كلمة المرور:</label>
                  <input
                    type="text"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="123456"
                    className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 font-mono outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">الدور والصلاحية:</label>
                  <select
                    value={role}
                    onChange={e => {
                      const r = e.target.value as Role;
                      setRole(r);
                      setRoleTitle(
                        r === 'admin'
                          ? 'مدير العيادة / طبيب استشاري'
                          : r === 'doctor'
                          ? 'طبيب أسنان وجراحة الفم'
                          : r === 'accountant'
                          ? 'المحاسب المالي'
                          : 'مسؤول الاستقبال والمواعيد'
                      );
                    }}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 outline-none"
                  >
                    <option value="doctor">طبيب معالج (Doctor)</option>
                    <option value="admin">مدير نظام (Admin)</option>
                    <option value="receptionist">استقبال ومواعيد (Receptionist)</option>
                    <option value="accountant">محاسب ماليات (Accountant)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">المسمى الوظيفي والدرجة:</label>
                  <input
                    type="text"
                    value={roleTitle}
                    onChange={e => setRoleTitle(e.target.value)}
                    placeholder="أخصائي جراحة وتجميل الأسنان"
                    className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">رقم المحمول:</label>
                <input
                  type="text"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="010xxxxxxx"
                  className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-md transition cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-md shadow-2xs transition cursor-pointer"
                >
                  حفظ إضافة الحساب
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Edit Existing User */}
      {showEditModal && activeUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Edit className="w-5 h-5 text-indigo-600" />
                <h3 className="font-extrabold text-base text-slate-900">تعديل حساب: {activeUser.name}</h3>
              </div>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg cursor-pointer">
                ✕
              </button>
            </div>

            {formError && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 font-bold text-xs rounded-lg flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">اسم الطبيب أو الموظف بالكامل:</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">اسم المستخدم (Username):</label>
                  <input
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 font-mono outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">الدور والصلاحية:</label>
                  <select
                    value={role}
                    onChange={e => setRole(e.target.value as Role)}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 outline-none"
                  >
                    <option value="doctor">طبيب معالج (Doctor)</option>
                    <option value="admin">مدير نظام (Admin)</option>
                    <option value="receptionist">استقبال ومواعيد (Receptionist)</option>
                    <option value="accountant">محاسب ماليات (Accountant)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">المسمى الوظيفي والدرجة العلمية:</label>
                <input
                  type="text"
                  value={roleTitle}
                  onChange={e => setRoleTitle(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">رقم المحمول:</label>
                <input
                  type="text"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-md transition cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-md shadow-2xs transition cursor-pointer"
                >
                  حفظ التعديلات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Change Password */}
      {showPasswordModal && activeUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Key className="w-5 h-5 text-amber-600" />
                <h3 className="font-extrabold text-base text-slate-900">تغيير كلمة المرور للحساب</h3>
              </div>
              <button onClick={() => setShowPasswordModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <div className="font-extrabold text-slate-900">{activeUser.name}</div>
                <div className="text-[11px] text-indigo-700 font-bold">اسم المستخدم: {activeUser.username}</div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">كلمة المرور الجديدة:</label>
                <input
                  type="text"
                  value={newPasswordValue}
                  onChange={e => setNewPasswordValue(e.target.value)}
                  placeholder="أدخل كلمة المرور الجديدة..."
                  className="w-full p-2.5 border border-slate-300 rounded-lg bg-white font-mono font-bold text-slate-900 text-base outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-md transition cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white font-extrabold rounded-md shadow-2xs transition cursor-pointer"
                >
                  حفظ كلمة المرور
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
