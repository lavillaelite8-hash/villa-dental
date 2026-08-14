import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  Clinic,
  Patient,
  Appointment,
  Transaction,
  LabOrder,
  InventoryItem,
  Prescription,
  ClinicRoom,
  AppointmentStatus,
  Role,
  TeethStatus,
  ClinicInfo,
  TreatmentPlan,
  TreatmentPlanStep,
  Partner,
  PriceList,
  InsuranceClaim,
  InsuranceContract,
  ServicePriceItem
} from '../types';
import {
  INITIAL_CLINICS,
  INITIAL_USERS,
  INITIAL_ROOMS,
  INITIAL_PATIENTS,
  INITIAL_APPOINTMENTS,
  INITIAL_TRANSACTIONS,
  INITIAL_LAB_ORDERS,
  INITIAL_INVENTORY,
  INITIAL_PRESCRIPTIONS,
  INITIAL_PARTNERS,
  INITIAL_PRICE_LISTS,
  INITIAL_CLAIMS,
  TODAY_DATE
} from '../mockData';
import {
  saveStoreToIndexedDB,
  loadStoreFromIndexedDB,
  saveLocalSnapshot,
  FullDatabaseDump
} from '../lib/storageEngine';

interface ClinicContextType {
  currentUser: User | null;
  users: User[];
  login: (username: string, pass: string, clinicCode?: string) => boolean;
  logout: () => void;
  switchDemoRole: (role: Role) => void;

  // Multi-Clinic SaaS Management
  clinics: Clinic[];
  currentClinic: Clinic;
  addClinic: (clinic: Omit<Clinic, 'id' | 'createdAt'>) => Clinic;
  editClinic: (id: string, updated: Partial<Clinic>) => void;
  deleteClinic: (id: string) => void;
  resetClinicData: (clinicId: string) => void;
  switchClinic: (clinicId: string) => void;

  // Clinic Info Settings
  clinicInfo: ClinicInfo;
  updateClinicInfo: (info: Partial<ClinicInfo>) => void;

  // Users & Staff CRUD
  addUser: (user: Omit<User, 'id'>) => void;
  editUser: (id: string, updated: Partial<User>) => void;
  deleteUser: (id: string) => void;
  changeUserPassword: (id: string, newPass: string) => void;

  // Active Navigation Tab
  activeTab: string;
  setActiveTab: (tab: string) => void;

  // Selected Date Filter
  selectedDate: string;
  setSelectedDate: (date: string) => void;

  // Selected Clinic Room / Doctor Filter
  selectedRoom: string; // 'ALL' or room name
  setSelectedRoom: (room: string) => void;

  // Patients
  patients: Patient[];
  allPatients: Patient[]; // All clinics for super_admin
  addPatient: (patient: Omit<Patient, 'id' | 'code' | 'createdAt' | 'totalVisits' | 'totalSpent' | 'balanceDue'>) => Patient;
  editPatient: (id: string, updated: Partial<Patient>) => void;
  updatePatientTeeth: (patientId: string, teethMap: Record<number, TeethStatus>) => void;
  getPatientById: (id: string) => Patient | undefined;
  deletePatient: (id: string) => void;

  // Treatment Plans & Medical Roadmaps
  treatmentPlans: TreatmentPlan[];
  allTreatmentPlans: TreatmentPlan[];
  addTreatmentPlan: (plan: Omit<TreatmentPlan, 'id' | 'createdDate'>) => TreatmentPlan;
  updateTreatmentPlan: (id: string, updated: Partial<TreatmentPlan>) => void;
  deleteTreatmentPlan: (id: string) => void;
  addTreatmentPlanStep: (planId: string, step: Omit<TreatmentPlanStep, 'id'>) => void;
  updateTreatmentPlanStep: (planId: string, stepId: string, updated: Partial<TreatmentPlanStep>) => void;
  deleteTreatmentPlanStep: (planId: string, stepId: string) => void;

  // Appointments
  appointments: Appointment[];
  allAppointments: Appointment[];
  addAppointment: (apt: Omit<Appointment, 'id'>) => void;
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  deleteAppointment: (id: string) => void;

  // Transactions (Financial)
  transactions: Transaction[];
  allTransactions: Transaction[];
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdBy'>) => void;
  deleteTransaction: (id: string) => void;
  clearTransactions: () => void;

  // Lab Orders
  labOrders: LabOrder[];
  allLabOrders: LabOrder[];
  addLabOrder: (lab: Omit<LabOrder, 'id'>) => void;
  updateLabOrderStatus: (id: string, status: LabOrder['status']) => void;
  deleteLabOrder: (id: string) => void;

  // Inventory
  inventory: InventoryItem[];
  allInventory: InventoryItem[];
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => void;
  updateInventoryQuantity: (id: string, delta: number) => void;
  deleteInventoryItem: (id: string) => void;
  editInventoryItem: (id: string, updated: Partial<InventoryItem>) => void;

  // Prescriptions
  prescriptions: Prescription[];
  allPrescriptions: Prescription[];
  addPrescription: (rx: Omit<Prescription, 'id' | 'date'>) => Prescription;
  deletePrescription: (id: string) => void;

  // Rooms
  rooms: ClinicRoom[];
  allRooms: ClinicRoom[];
  addRoom: (room: Omit<ClinicRoom, 'id'>) => void;
  editRoom: (id: string, updated: Partial<ClinicRoom>) => void;
  deleteRoom: (id: string) => void;

  // Partners & Insurance Management
  partners: Partner[];
  allPartners: Partner[];
  addPartner: (partner: Omit<Partner, 'id'>) => Partner;
  editPartner: (id: string, updated: Partial<Partner>) => void;
  deletePartner: (id: string) => void;
  addInsuranceContract: (partnerId: string, contract: Omit<InsuranceContract, 'id' | 'partnerId'>) => void;
  editInsuranceContract: (partnerId: string, contractId: string, updated: Partial<InsuranceContract>) => void;
  deleteInsuranceContract: (partnerId: string, contractId: string) => void;

  // Price Lists & Tariffs
  priceLists: PriceList[];
  allPriceLists: PriceList[];
  addPriceList: (pl: Omit<PriceList, 'id'>) => PriceList;
  editPriceList: (id: string, updated: Partial<PriceList>) => void;
  deletePriceList: (id: string) => void;
  addPriceListItem: (priceListId: string, item: Omit<ServicePriceItem, 'id'>) => void;
  editPriceListItem: (priceListId: string, itemId: string, updated: Partial<ServicePriceItem>) => void;
  deletePriceListItem: (priceListId: string, itemId: string) => void;

  // Insurance Claims
  claims: InsuranceClaim[];
  allClaims: InsuranceClaim[];
  addClaim: (claim: Omit<InsuranceClaim, 'id' | 'claimNumber' | 'submissionDate'>) => InsuranceClaim;
  updateClaimStatus: (id: string, status: InsuranceClaim['status'], notes?: string) => void;
  deleteClaim: (id: string) => void;

  // Database Backup, Restore & Zero-Loss Engine
  restoreCompleteDatabase: (data: FullDatabaseDump['data']) => void;

  // Global Toast/Notification
  toastMessage: string | null;
  showToast: (msg: string) => void;
  clearAllData: () => void;
}

const ClinicContext = createContext<ClinicContextType | undefined>(undefined);

export const ClinicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Multi-Clinic state
  const [clinics, setClinics] = useState<Clinic[]>(() => {
    const saved = localStorage.getItem('dentolize_clinics');
    return saved ? JSON.parse(saved) : INITIAL_CLINICS;
  });

  const [currentClinicId, setCurrentClinicId] = useState<string>(() => {
    const saved = localStorage.getItem('dentolize_current_clinic_id');
    return saved || INITIAL_CLINICS[0].id;
  });

  // Current logged in user (defaults to Admin for quick demo immersion)
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('dentolize_user');
    return saved ? JSON.parse(saved) : INITIAL_USERS[1]; // default to October admin
  });

  const currentClinic: Clinic = clinics.find(c => c.id === currentClinicId) || clinics[0] || {
    id: 'c-default',
    code: 'CLINIC-101',
    name: 'مركز Dentolize لطب الأسنان',
    subtitle: 'عيادة طب وتجميل الأسنان',
    branch: 'الفرع الرئيسي',
    phone: '01000000000',
    address: 'العنوان الرئيسي',
    subscriptionPlan: 'yearly',
    subscriptionExpiry: '2027-12-31',
    status: 'active',
    adminUsername: 'admin',
    adminName: 'مدير العيادة',
    createdAt: TODAY_DATE
  };

  const clinicInfo: ClinicInfo = {
    id: currentClinic.id,
    code: currentClinic.code,
    name: currentClinic.name,
    subtitle: currentClinic.subtitle || '',
    branch: currentClinic.branch || '',
    phone: currentClinic.phone || '',
    address: currentClinic.address || '',
    startHour: currentClinic.startHour || '09:00',
    endHour: currentClinic.endHour || '22:00',
    slotDuration: currentClinic.slotDuration || 30,
    status: currentClinic.status,
    subscriptionExpiry: currentClinic.subscriptionExpiry
  };

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('dentolize_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [activeTab, setActiveTab] = useState<string>(() => {
    const saved = localStorage.getItem('dentolize_active_tab');
    if (saved && saved !== 'dashboard') return saved;
    return 'calendar';
  });

  useEffect(() => {
    if (activeTab === 'dashboard') {
      setActiveTab('calendar');
    } else {
      localStorage.setItem('dentolize_active_tab', activeTab);
    }
  }, [activeTab]);

  const [selectedDate, setSelectedDate] = useState<string>(TODAY_DATE);
  const [selectedRoom, setSelectedRoom] = useState<string>('ALL');

  // Multi-tenant raw states
  const [rawPatients, setRawPatients] = useState<Patient[]>(() => {
    const saved = localStorage.getItem('dentolize_patients');
    return saved ? JSON.parse(saved) : INITIAL_PATIENTS;
  });

  const [rawAppointments, setRawAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem('dentolize_appointments');
    if (saved) {
      try {
        const parsed: Appointment[] = JSON.parse(saved);
        return parsed.filter(a => !a.id.startsWith('apt_legacy'));
      } catch {
        return INITIAL_APPOINTMENTS;
      }
    }
    return INITIAL_APPOINTMENTS;
  });

  const [rawTransactions, setRawTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('dentolize_transactions');
    if (saved) {
      try {
        const parsed: Transaction[] = JSON.parse(saved);
        return parsed.filter(t => !['t1', 't2', 't3', 'tx1', 'tx2'].includes(t.id) && !t.id.startsWith('tx') && t.id.length > 4);
      } catch {
        return INITIAL_TRANSACTIONS;
      }
    }
    return INITIAL_TRANSACTIONS;
  });

  const [rawLabOrders, setRawLabOrders] = useState<LabOrder[]>(() => {
    const saved = localStorage.getItem('dentolize_lab_orders');
    return saved ? JSON.parse(saved) : INITIAL_LAB_ORDERS;
  });

  const [rawInventory, setRawInventory] = useState<InventoryItem[]>(() => {
    const saved = localStorage.getItem('dentolize_inventory');
    return saved ? JSON.parse(saved) : INITIAL_INVENTORY;
  });

  const [rawPrescriptions, setRawPrescriptions] = useState<Prescription[]>(() => {
    const saved = localStorage.getItem('dentolize_prescriptions');
    return saved ? JSON.parse(saved) : INITIAL_PRESCRIPTIONS;
  });

  const [rawTreatmentPlans, setRawTreatmentPlans] = useState<TreatmentPlan[]>(() => {
    const saved = localStorage.getItem('dentolize_treatment_plans');
    return saved ? JSON.parse(saved) : [];
  });

  const [rawPartners, setRawPartners] = useState<Partner[]>(() => {
    const saved = localStorage.getItem('dentolize_partners');
    return saved ? JSON.parse(saved) : INITIAL_PARTNERS;
  });

  const [rawPriceLists, setRawPriceLists] = useState<PriceList[]>(() => {
    const saved = localStorage.getItem('dentolize_price_lists');
    return saved ? JSON.parse(saved) : INITIAL_PRICE_LISTS;
  });

  const [rawClaims, setRawClaims] = useState<InsuranceClaim[]>(() => {
    const saved = localStorage.getItem('dentolize_claims');
    return saved ? JSON.parse(saved) : INITIAL_CLAIMS;
  });

  const [rawRooms, setRawRooms] = useState<ClinicRoom[]>(() => {
    const saved = localStorage.getItem('dentolize_rooms');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((r: ClinicRoom) => {
          const isLegacyMockDoctor =
            r.doctorAssigned === 'د. إبراهيم عبد السلام' ||
            r.doctorAssigned === 'د. الجندي' ||
            r.doctorAssigned === 'د. أحمد خليل' ||
            r.doctorAssigned === 'بدون طبيب محدد';
          return {
            ...r,
            doctorAssigned: isLegacyMockDoctor ? '' : (r.doctorAssigned || '')
          };
        });
      } catch {
        return INITIAL_ROOMS;
      }
    }
    return INITIAL_ROOMS;
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Dual-Persistence: Sync state to localStorage & IndexedDB
  useEffect(() => {
    localStorage.setItem('dentolize_clinics', JSON.stringify(clinics));
    saveStoreToIndexedDB('clinics', clinics);
  }, [clinics]);

  useEffect(() => {
    localStorage.setItem('dentolize_current_clinic_id', currentClinicId);
  }, [currentClinicId]);

  useEffect(() => {
    localStorage.setItem('dentolize_rooms', JSON.stringify(rawRooms));
    saveStoreToIndexedDB('rooms', rawRooms);
  }, [rawRooms]);

  useEffect(() => {
    localStorage.setItem('dentolize_users', JSON.stringify(users));
    saveStoreToIndexedDB('users', users);
  }, [users]);

  useEffect(() => {
    localStorage.setItem('dentolize_patients', JSON.stringify(rawPatients));
    saveStoreToIndexedDB('patients', rawPatients);
  }, [rawPatients]);

  useEffect(() => {
    localStorage.setItem('dentolize_appointments', JSON.stringify(rawAppointments));
    saveStoreToIndexedDB('appointments', rawAppointments);
  }, [rawAppointments]);

  useEffect(() => {
    localStorage.setItem('dentolize_transactions', JSON.stringify(rawTransactions));
    saveStoreToIndexedDB('transactions', rawTransactions);
  }, [rawTransactions]);

  useEffect(() => {
    localStorage.setItem('dentolize_lab_orders', JSON.stringify(rawLabOrders));
    saveStoreToIndexedDB('lab_orders', rawLabOrders);
  }, [rawLabOrders]);

  useEffect(() => {
    localStorage.setItem('dentolize_inventory', JSON.stringify(rawInventory));
    saveStoreToIndexedDB('inventory', rawInventory);
  }, [rawInventory]);

  useEffect(() => {
    localStorage.setItem('dentolize_prescriptions', JSON.stringify(rawPrescriptions));
    saveStoreToIndexedDB('prescriptions', rawPrescriptions);
  }, [rawPrescriptions]);

  useEffect(() => {
    localStorage.setItem('dentolize_treatment_plans', JSON.stringify(rawTreatmentPlans));
    saveStoreToIndexedDB('treatment_plans', rawTreatmentPlans);
  }, [rawTreatmentPlans]);

  useEffect(() => {
    localStorage.setItem('dentolize_partners', JSON.stringify(rawPartners));
    saveStoreToIndexedDB('partners', rawPartners);
  }, [rawPartners]);

  useEffect(() => {
    localStorage.setItem('dentolize_price_lists', JSON.stringify(rawPriceLists));
    saveStoreToIndexedDB('price_lists', rawPriceLists);
  }, [rawPriceLists]);

  useEffect(() => {
    localStorage.setItem('dentolize_claims', JSON.stringify(rawClaims));
    saveStoreToIndexedDB('claims', rawClaims);
  }, [rawClaims]);

  // Initial IndexedDB Hydration Check on Mount
  useEffect(() => {
    const hydrateFromIndexedDB = async () => {
      try {
        const [
          idbClinics,
          idbUsers,
          idbPatients,
          idbAppointments,
          idbTransactions,
          idbLabOrders,
          idbInventory,
          idbPrescriptions,
          idbPlans,
          idbRooms,
          idbPartners,
          idbPriceLists,
          idbClaims
        ] = await Promise.all([
          loadStoreFromIndexedDB<Clinic>('clinics'),
          loadStoreFromIndexedDB<User>('users'),
          loadStoreFromIndexedDB<Patient>('patients'),
          loadStoreFromIndexedDB<Appointment>('appointments'),
          loadStoreFromIndexedDB<Transaction>('transactions'),
          loadStoreFromIndexedDB<LabOrder>('lab_orders'),
          loadStoreFromIndexedDB<InventoryItem>('inventory'),
          loadStoreFromIndexedDB<Prescription>('prescriptions'),
          loadStoreFromIndexedDB<TreatmentPlan>('treatment_plans'),
          loadStoreFromIndexedDB<ClinicRoom>('rooms'),
          loadStoreFromIndexedDB<Partner>('partners'),
          loadStoreFromIndexedDB<PriceList>('price_lists'),
          loadStoreFromIndexedDB<InsuranceClaim>('claims')
        ]);

        if (idbClinics && idbClinics.length > 0) setClinics(idbClinics);
        if (idbUsers && idbUsers.length > 0) setUsers(idbUsers);
        if (idbPatients && idbPatients.length > 0) setRawPatients(idbPatients);
        if (idbAppointments && idbAppointments.length > 0) setRawAppointments(idbAppointments);
        if (idbTransactions && idbTransactions.length > 0) setRawTransactions(idbTransactions);
        if (idbLabOrders && idbLabOrders.length > 0) setRawLabOrders(idbLabOrders);
        if (idbInventory && idbInventory.length > 0) setRawInventory(idbInventory);
        if (idbPrescriptions && idbPrescriptions.length > 0) setRawPrescriptions(idbPrescriptions);
        if (idbPlans && idbPlans.length > 0) setRawTreatmentPlans(idbPlans);
        if (idbRooms && idbRooms.length > 0) setRawRooms(idbRooms);
        if (idbPartners && idbPartners.length > 0) setRawPartners(idbPartners);
        if (idbPriceLists && idbPriceLists.length > 0) setRawPriceLists(idbPriceLists);
        if (idbClaims && idbClaims.length > 0) setRawClaims(idbClaims);
      } catch (err) {
        console.warn('[DentolizeDB] Hydration from IndexedDB skipped:', err);
      }
    };

    hydrateFromIndexedDB();
  }, []);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('dentolize_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('dentolize_user');
    }
  }, [currentUser]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Multi-Clinic SaaS Admin Methods
  const addClinic = (clinicData: Omit<Clinic, 'id' | 'createdAt'>): Clinic => {
    const newId = `c-${Date.now()}`;
    const newClinic: Clinic = {
      ...clinicData,
      id: newId,
      createdAt: TODAY_DATE
    };
    
    setClinics(prev => [...prev, newClinic]);

    // Create default admin for this new clinic if username is provided
    const newAdminUser: User = {
      id: `u-admin-${Date.now()}`,
      username: clinicData.adminUsername || `admin_${clinicData.code.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      password: '123',
      name: clinicData.adminName || `مدير ${clinicData.name}`,
      role: 'admin',
      roleTitle: `مدير عيادة (${clinicData.code})`,
      phone: clinicData.phone,
      clinicId: newId
    };

    setUsers(prev => [...prev, newAdminUser]);
    showToast(`تم إضافة وتفعيل العيادة الجديدة بنجاح! كود الترخيص: (${newClinic.code})`);
    return newClinic;
  };

  const editClinic = (id: string, updated: Partial<Clinic>) => {
    setClinics(prev => prev.map(c => (c.id === id ? { ...c, ...updated } : c)));
    showToast('تم تحديث بيانات العيادة وترخيص الاشتراك بنجاح');
  };

  const deleteClinic = (id: string) => {
    setClinics(prev => prev.filter(c => c.id !== id));
    // Clear data for this clinic
    resetClinicData(id);
    if (currentClinicId === id) {
      const remaining = clinics.filter(c => c.id !== id);
      if (remaining.length > 0) {
        setCurrentClinicId(remaining[0].id);
      }
    }
    showToast('تم حذف العيادة وكافة بياناتها بنجاح');
  };

  const resetClinicData = (clinicId: string) => {
    setRawPatients(prev => prev.filter(p => p.clinicId !== clinicId));
    setRawAppointments(prev => prev.filter(a => a.clinicId !== clinicId));
    setRawTransactions(prev => prev.filter(t => t.clinicId !== clinicId));
    setRawLabOrders(prev => prev.filter(l => l.clinicId !== clinicId));
    setRawInventory(prev => prev.filter(i => i.clinicId !== clinicId));
    setRawPrescriptions(prev => prev.filter(rx => rx.clinicId !== clinicId));
    showToast(`تم تصفير كافة البيانات والسجلات الخاصة بـ (${clinicId}) بنجاح`);
  };

  const switchClinic = (clinicId: string) => {
    const target = clinics.find(c => c.id === clinicId);
    if (target) {
      setCurrentClinicId(target.id);
      showToast(`تم الانتقال للعمل على: ${target.name} (كود: ${target.code})`);
    }
  };

  const updateClinicInfo = (info: Partial<ClinicInfo>) => {
    editClinic(currentClinic.id, {
      ...(info.name !== undefined && { name: info.name }),
      ...(info.subtitle !== undefined && { subtitle: info.subtitle }),
      ...(info.branch !== undefined && { branch: info.branch }),
      ...(info.phone !== undefined && { phone: info.phone }),
      ...(info.address !== undefined && { address: info.address }),
      ...(info.startHour !== undefined && { startHour: info.startHour }),
      ...(info.endHour !== undefined && { endHour: info.endHour }),
      ...(info.slotDuration !== undefined && { slotDuration: info.slotDuration })
    });
  };

  // Filter Data by Active Clinic (or show all if super_admin is explicitly viewing)
  const currentClinicFilter = (item: { clinicId?: string }) => {
    if (!item.clinicId) return true; // Default fallback for existing legacy records
    return item.clinicId === currentClinic.id;
  };

  const filteredUsers = users.filter(u => u.role === 'super_admin' || !u.clinicId || u.clinicId === currentClinic.id);
  const patients = rawPatients.filter(currentClinicFilter);
  const appointments = rawAppointments.filter(currentClinicFilter);
  const transactions = rawTransactions.filter(currentClinicFilter);
  const labOrders = rawLabOrders.filter(currentClinicFilter);
  const inventory = rawInventory.filter(currentClinicFilter);
  const prescriptions = rawPrescriptions.filter(currentClinicFilter);
  const treatmentPlans = rawTreatmentPlans.filter(currentClinicFilter);
  const rooms = rawRooms.filter(currentClinicFilter);
  const partners = rawPartners.filter(currentClinicFilter);
  const priceLists = rawPriceLists.filter(currentClinicFilter);
  const claims = rawClaims.filter(currentClinicFilter);

  // Users & Staff CRUD
  const addUser = (userData: Omit<User, 'id'>) => {
    const newUser: User = {
      ...userData,
      id: `u-${Date.now()}`,
      clinicId: userData.clinicId || currentClinic.id
    };
    setUsers(prev => [...prev, newUser]);
    showToast(`تم إضافة حساب جديد بنجاح: ${newUser.name}`);
  };

  const editUser = (id: string, updated: Partial<User>) => {
    setUsers(prev => prev.map(u => (u.id === id ? { ...u, ...updated } : u)));
    if (currentUser?.id === id) {
      setCurrentUser(prev => (prev ? { ...prev, ...updated } : null));
    }
    showToast('تم تعديل بيانات الحساب بنجاح');
  };

  const deleteUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
    showToast('تم حذف الحساب بنجاح');
  };

  const changeUserPassword = (id: string, newPass: string) => {
    setUsers(prev => prev.map(u => (u.id === id ? { ...u, password: newPass } : u)));
    showToast('تم تغيير كلمة المرور بنجاح');
  };

  const addRoom = (roomData: Omit<ClinicRoom, 'id'>) => {
    const newRoom: ClinicRoom = {
      ...roomData,
      id: `r-${Date.now()}`,
      clinicId: currentClinic.id
    };
    setRawRooms(prev => [...prev, newRoom]);
    showToast(`تم إضافة عيادة/وحدة جديدة: ${newRoom.name}`);
  };

  const editRoom = (id: string, updated: Partial<ClinicRoom>) => {
    setRawRooms(prev => prev.map(r => (r.id === id ? { ...r, ...updated } : r)));
    showToast('تم تحديث بيانات العيادة بنجاح');
  };

  const deleteRoom = (id: string) => {
    setRawRooms(prev => {
      const roomToDelete = prev.find(r => r.id === id);
      const filtered = prev.filter(r => r.id !== id);
      showToast(`تم حذف العيادة (${roomToDelete?.name || ''}) بنجاح`);
      return filtered;
    });
  };

  const login = (username: string, pass: string, clinicCode?: string): boolean => {
    const cleanUser = username.trim().toLowerCase();
    
    // Check if Super Admin login
    const superUsernames = ['super', 'system_admin', 'owner', 'admin_system'];
    if (superUsernames.includes(cleanUser)) {
      const superUser = users.find(u => u.role === 'super_admin') || {
        id: 'u-super',
        username: 'system_admin',
        password: 'admin123',
        name: 'مالك النظام الرئيسي (Super Admin)',
        role: 'super_admin' as Role,
        roleTitle: 'مدير السحابة والمالك الرئيسي'
      };
      
      const validPasswords = [superUser.password, 'admin123', 'super123', 'owner123', '123456'].filter(Boolean);
      if (pass && !validPasswords.includes(pass)) {
        showToast('كلمة مرور حساب مالك النظام غير صحيحة');
        return false;
      }
      setCurrentUser(superUser);
      setActiveTab('super_admin');
      showToast('أهلاً بك يا مالك النظام في لوحة تحكم السحابة (Super Admin)');
      return true;
    }

    let targetClinic = currentClinic;
    if (clinicCode && clinicCode.trim()) {
      const foundClinic = clinics.find(c => c.code.trim().toLowerCase() === clinicCode.trim().toLowerCase());
      if (!foundClinic) {
        showToast('كود العيادة غير صحيح أو غير مفعل بالنظام');
        return false;
      }
      if (foundClinic.status === 'suspended' || foundClinic.status === 'expired') {
        showToast(`اشتراك هذه العيادة (${foundClinic.code}) معطل أو منتهي. يرجى مراجعة إدارة النظام.`);
        return false;
      }
      targetClinic = foundClinic;
    }

    // Find user in target clinic or globally
    const foundUser = users.find(u => {
      if (u.username.toLowerCase() !== cleanUser) return false;
      if (clinicCode && u.clinicId) {
        return u.clinicId === targetClinic.id;
      }
      return true;
    });

    if (foundUser) {
      if (foundUser.password && pass && foundUser.password !== pass) {
        showToast('كلمة المرور غير صحيحة');
        return false;
      }
      
      if (foundUser.clinicId) {
        const userClinic = clinics.find(c => c.id === foundUser.clinicId);
        if (userClinic) {
          if (userClinic.status === 'suspended' || userClinic.status === 'expired') {
            showToast(`حساب العيادة (${userClinic.name}) معطل أو منتهي الصلاحية.`);
            return false;
          }
          setCurrentClinicId(userClinic.id);
        }
      }

      setCurrentUser(foundUser);
      showToast(`أهلاً بك يا ${foundUser.name} - ${targetClinic.name}`);
      return true;
    }

    showToast('اسم المستخدم غير موجود بالنظام لهذه العيادة');
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    showToast('تم تسجيل الخروج بنجاح');
  };

  const switchDemoRole = (role: Role) => {
    if (role === 'super_admin') {
      const superUser = users.find(u => u.role === 'super_admin') || users[0];
      setCurrentUser(superUser);
      setActiveTab('super_admin');
      showToast('تم التبديل إلى حساب: سوبر أدمن النظام (Super Admin)');
      return;
    }

    const found = users.find(u => u.role === role && (!u.clinicId || u.clinicId === currentClinic.id)) || users[0];
    setCurrentUser(found);
    showToast(`تم التبديل إلى حساب: ${found.name} (${found.roleTitle})`);
  };

  // Patients CRUD
  const addPatient = (pData: Omit<Patient, 'id' | 'code' | 'createdAt' | 'totalVisits' | 'totalSpent' | 'balanceDue'>): Patient => {
    const newCode = `P-${1000 + patients.length + 1}`;
    const newPatient: Patient = {
      ...pData,
      id: `p-${Date.now()}`,
      clinicId: currentClinic.id,
      code: newCode,
      createdAt: TODAY_DATE,
      totalVisits: 0,
      totalSpent: 0,
      balanceDue: 0
    };
    setRawPatients(prev => [newPatient, ...prev]);
    showToast(`تم تسجيل المريض جديد: ${newPatient.name} (${newCode})`);
    return newPatient;
  };

  const updatePatientTeeth = (patientId: string, teethMap: Record<number, TeethStatus>) => {
    setRawPatients(prev =>
      prev.map(p => (p.id === patientId ? { ...p, teethMap } : p))
    );
    showToast('تم تحديث السجل الطبي وخريطة الأسنان للمريض');
  };

  const getPatientById = (id: string) => patients.find(p => p.id === id);

  const editPatient = (id: string, updated: Partial<Patient>) => {
    setRawPatients(prev => prev.map(p => (p.id === id ? { ...p, ...updated } : p)));
    showToast('تم تحديث وتعديل السجل المرضي والملاحظات للمريض بنجاح');
  };

  const deletePatient = (id: string) => {
    setRawPatients(prev => prev.filter(p => p.id !== id));
    showToast('تم حذف ملف المريض بنجاح');
  };

  // Treatment Plans & Medical Roadmaps CRUD
  const addTreatmentPlan = (planData: Omit<TreatmentPlan, 'id' | 'createdDate'>): TreatmentPlan => {
    const newPlan: TreatmentPlan = {
      ...planData,
      id: `tp-${Date.now()}`,
      createdDate: TODAY_DATE,
      clinicId: planData.clinicId || currentClinic.id,
      steps: planData.steps || []
    };
    setRawTreatmentPlans(prev => [newPlan, ...prev]);
    showToast(`تم إنشاء خطة علاج جديدة: ${newPlan.title}`);
    return newPlan;
  };

  const updateTreatmentPlan = (id: string, updated: Partial<TreatmentPlan>) => {
    setRawTreatmentPlans(prev => prev.map(p => (p.id === id ? { ...p, ...updated } : p)));
    showToast('تم تحديث خطة العلاج بنجاح');
  };

  const deleteTreatmentPlan = (id: string) => {
    setRawTreatmentPlans(prev => prev.filter(p => p.id !== id));
    showToast('تم حذف خطة العلاج');
  };

  const addTreatmentPlanStep = (planId: string, stepData: Omit<TreatmentPlanStep, 'id'>) => {
    const newStep: TreatmentPlanStep = {
      ...stepData,
      id: `tps-${Date.now()}-${Math.floor(Math.random() * 1000)}`
    };
    setRawTreatmentPlans(prev =>
      prev.map(plan => {
        if (plan.id === planId) {
          const updatedSteps = [...plan.steps, newStep];
          const newTotalEstimated = updatedSteps.reduce((sum, s) => sum + (Number(s.estimatedCost) || 0), 0);
          const newTotalPaid = updatedSteps.reduce((sum, s) => sum + (Number(s.paidCost) || 0), 0);
          return {
            ...plan,
            steps: updatedSteps,
            totalEstimatedCost: newTotalEstimated,
            totalPaid: newTotalPaid
          };
        }
        return plan;
      })
    );
    showToast(`تمت إضافة مرحلة جديدة في خطة العلاج: ${stepData.procedure}`);
  };

  const updateTreatmentPlanStep = (planId: string, stepId: string, updated: Partial<TreatmentPlanStep>) => {
    setRawTreatmentPlans(prev =>
      prev.map(plan => {
        if (plan.id === planId) {
          const updatedSteps = plan.steps.map(s => (s.id === stepId ? { ...s, ...updated } : s));
          const newTotalEstimated = updatedSteps.reduce((sum, s) => sum + (Number(s.estimatedCost) || 0), 0);
          const newTotalPaid = updatedSteps.reduce((sum, s) => sum + (Number(s.paidCost) || 0), 0);
          return {
            ...plan,
            steps: updatedSteps,
            totalEstimatedCost: newTotalEstimated,
            totalPaid: newTotalPaid
          };
        }
        return plan;
      })
    );
    showToast('تم تحديث مرحلة العلاج بنجاح');
  };

  const deleteTreatmentPlanStep = (planId: string, stepId: string) => {
    setRawTreatmentPlans(prev =>
      prev.map(plan => {
        if (plan.id === planId) {
          const updatedSteps = plan.steps.filter(s => s.id !== stepId);
          const newTotalEstimated = updatedSteps.reduce((sum, s) => sum + (Number(s.estimatedCost) || 0), 0);
          const newTotalPaid = updatedSteps.reduce((sum, s) => sum + (Number(s.paidCost) || 0), 0);
          return {
            ...plan,
            steps: updatedSteps,
            totalEstimatedCost: newTotalEstimated,
            totalPaid: newTotalPaid
          };
        }
        return plan;
      })
    );
    showToast('تم حذف مرحلة العلاج');
  };

  // Appointments CRUD
  const addAppointment = (aptData: Omit<Appointment, 'id'>) => {
    const newApt: Appointment = {
      ...aptData,
      id: `apt-${Date.now()}`,
      clinicId: currentClinic.id
    };
    setRawAppointments(prev => [...prev, newApt]);

    // Also add income transaction if paid
    if (aptData.paidAmount > 0) {
      addTransaction({
        date: aptData.date,
        time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
        type: 'income',
        category: 'كشف/علاج',
        amount: aptData.paidAmount,
        patientId: aptData.patientId,
        patientName: aptData.patientName,
        doctorId: aptData.doctorId,
        doctorName: aptData.doctorName,
        description: `تحصيل موعد (${aptData.procedureType}) - عيادة ${aptData.clinicRoom}`,
        paymentMethod: 'نقدي'
      });
    }

    showToast(`تم حجز موعد جديد للمريض ${aptData.patientName} في عيادة ${aptData.clinicRoom}`);
  };

  const updateAppointmentStatus = (id: string, status: AppointmentStatus) => {
    setRawAppointments(prev =>
      prev.map(a => (a.id === id ? { ...a, status } : a))
    );
    const statusTitles: Record<AppointmentStatus, string> = {
      booked: 'مؤكد',
      waiting: 'بانتظار الدخول',
      in_progress: 'تم الدخول للطبيب',
      completed: 'اكتملت الجلسة',
      cancelled: 'ملغي'
    };
    showToast(`تم تحديث حالة الموعد إلى: ${statusTitles[status]}`);
  };

  const deleteAppointment = (id: string) => {
    setRawAppointments(prev => prev.filter(a => a.id !== id));
    showToast('تم إلغاء الموعد');
  };

  // Transactions CRUD
  const addTransaction = (txData: Omit<Transaction, 'id' | 'createdBy'>) => {
    const newTx: Transaction = {
      ...txData,
      id: `t-${Date.now()}`,
      clinicId: currentClinic.id,
      createdBy: currentUser ? currentUser.name : 'النظام'
    };
    setRawTransactions(prev => [newTx, ...prev]);

    // Update patient spending/balance if applicable
    if (txData.patientId && txData.type === 'income') {
      setRawPatients(prev =>
        prev.map(p => {
          if (p.id === txData.patientId) {
            return {
              ...p,
              totalSpent: p.totalSpent + txData.amount
            };
          }
          return p;
        })
      );
    }

    showToast(`تم تسديد/تسجيل حركة مالية (${txData.type === 'income' ? 'إيراد' : 'مصروف'}) بقيمة ${txData.amount} ج.م`);
  };

  const deleteTransaction = (id: string) => {
    setRawTransactions(prev => prev.filter(t => t.id !== id));
    showToast('تم حذف السجل المالي');
  };

  const clearTransactions = () => {
    setRawTransactions(prev => prev.filter(t => t.clinicId !== currentClinic.id));
    showToast('تم تصفير البيانات المالية ومسح كافة سجلات الدخل والمصروفات بنجاح لهذه العيادة');
  };

  // Lab Orders
  const addLabOrder = (labData: Omit<LabOrder, 'id'>) => {
    const newLab: LabOrder = {
      ...labData,
      id: `lab-${Date.now()}`,
      clinicId: currentClinic.id
    };
    setRawLabOrders(prev => [newLab, ...prev]);

    // Record as expense if cost > 0
    if (labData.cost > 0) {
      addTransaction({
        date: labData.requestDate,
        time: '12:00 PM',
        type: 'expense',
        category: 'معمل',
        amount: labData.cost,
        patientId: labData.patientId,
        patientName: labData.patientName,
        description: `طلب معمل: ${labData.itemType} من ${labData.labName}`,
        paymentMethod: 'نقدي'
      });
    }

    showToast(`تم إنشاء طلب معمل جديد للمريض ${labData.patientName}`);
  };

  const updateLabOrderStatus = (id: string, status: LabOrder['status']) => {
    setRawLabOrders(prev =>
      prev.map(l => (l.id === id ? { ...l, status } : l))
    );
    showToast('تم تحديث حالة طلب المعمل');
  };

  const deleteLabOrder = (id: string) => {
    setRawLabOrders(prev => prev.filter(l => l.id !== id));
    showToast('تم حذف طلب المعمل بنجاح');
  };

  // Inventory
  const addInventoryItem = (itemData: Omit<InventoryItem, 'id'>) => {
    const newItem: InventoryItem = {
      ...itemData,
      id: `inv-${Date.now()}`,
      clinicId: currentClinic.id
    };
    setRawInventory(prev => [newItem, ...prev]);
    showToast(`تم إضافة صنف جديد للمخزن: ${newItem.name}`);
  };

  const updateInventoryQuantity = (id: string, delta: number) => {
    setRawInventory(prev =>
      prev.map(i => {
        if (i.id === id) {
          const newQty = Math.max(0, i.quantity + delta);
          return { ...i, quantity: newQty };
        }
        return i;
      })
    );
    showToast('تم تعديل رصيد الصنف بالمخزن');
  };

  const deleteInventoryItem = (id: string) => {
    setRawInventory(prev => prev.filter(i => i.id !== id));
    showToast('تم حذف الصنف من المخزن بنجاح');
  };

  const editInventoryItem = (id: string, updated: Partial<InventoryItem>) => {
    setRawInventory(prev =>
      prev.map(i => (i.id === id ? { ...i, ...updated } : i))
    );
    showToast('تم تحديث بيانات الصنف بالمخزن');
  };

  // Prescriptions
  const addPrescription = (rxData: Omit<Prescription, 'id' | 'date'>): Prescription => {
    const newRx: Prescription = {
      ...rxData,
      id: `rx-${Date.now()}`,
      clinicId: currentClinic.id,
      date: TODAY_DATE
    };
    setRawPrescriptions(prev => [newRx, ...prev]);

    // Automatically update patient medical history notes & visits
    setRawPatients(prev =>
      prev.map(p => {
        if (p.id === rxData.patientId || p.name === rxData.patientName) {
          const medNames = rxData.medications.map(m => m.name).filter(Boolean).join(', ');
          const rxSummary = `[روشتة جديدة بتاريخ ${TODAY_DATE}] الطبيب المعالج: ${rxData.doctorName} | التشخيص: ${rxData.diagnosis} | الأدوية: ${medNames || 'مسكنات ومضادات'}`;
          const updatedNotes = p.medicalHistoryNotes
            ? `${p.medicalHistoryNotes}\n${rxSummary}`
            : rxSummary;
          return {
            ...p,
            medicalHistoryNotes: updatedNotes
          };
        }
        return p;
      })
    );

    showToast(`تم إصدار وتوثيق الروشتة الطبية بملف المريض ${rxData.patientName}`);
    return newRx;
  };

  const deletePrescription = (id: string) => {
    setRawPrescriptions(prev => prev.filter(rx => rx.id !== id));
    showToast('تم حذف الروشتة بنجاح');
  };

  // Partners CRUD
  const addPartner = (partnerData: Omit<Partner, 'id'>): Partner => {
    const newPartner: Partner = {
      ...partnerData,
      id: `prt-${Date.now()}`,
      clinicId: partnerData.clinicId || currentClinic.id,
      contracts: partnerData.contracts || [],
      totalClaimsAmount: partnerData.totalClaimsAmount || 0,
      totalCollectedAmount: partnerData.totalCollectedAmount || 0,
      balanceDue: partnerData.balanceDue || 0
    };
    setRawPartners(prev => [newPartner, ...prev]);
    showToast(`تم إضافة الشريك / شركة التأمين بنجاح: ${newPartner.name}`);
    return newPartner;
  };

  const editPartner = (id: string, updated: Partial<Partner>) => {
    setRawPartners(prev => prev.map(p => (p.id === id ? { ...p, ...updated } : p)));
    showToast('تم تحديث بيانات الشريك / شركة التأمين بنجاح');
  };

  const deletePartner = (id: string) => {
    setRawPartners(prev => prev.filter(p => p.id !== id));
    showToast('تم حذف الشريك بنجاح');
  };

  const addInsuranceContract = (partnerId: string, contractData: Omit<InsuranceContract, 'id' | 'partnerId'>) => {
    const newContract: InsuranceContract = {
      ...contractData,
      id: `cnt-${Date.now()}`,
      partnerId
    };
    setRawPartners(prev =>
      prev.map(p => {
        if (p.id === partnerId) {
          return {
            ...p,
            contracts: [...(p.contracts || []), newContract]
          };
        }
        return p;
      })
    );
    showToast(`تم إضافة وثيقة التأمين (${newContract.policyName}) بنجاح`);
  };

  const editInsuranceContract = (partnerId: string, contractId: string, updated: Partial<InsuranceContract>) => {
    setRawPartners(prev =>
      prev.map(p => {
        if (p.id === partnerId) {
          return {
            ...p,
            contracts: (p.contracts || []).map(c => (c.id === contractId ? { ...c, ...updated } : c))
          };
        }
        return p;
      })
    );
    showToast('تم تحديث وثيقة التأمين بنجاح');
  };

  const deleteInsuranceContract = (partnerId: string, contractId: string) => {
    setRawPartners(prev =>
      prev.map(p => {
        if (p.id === partnerId) {
          return {
            ...p,
            contracts: (p.contracts || []).filter(c => c.id !== contractId)
          };
        }
        return p;
      })
    );
    showToast('تم حذف وثيقة التأمين بنجاح');
  };

  // Price Lists CRUD
  const addPriceList = (plData: Omit<PriceList, 'id'>): PriceList => {
    const newPriceList: PriceList = {
      ...plData,
      id: `pl-${Date.now()}`,
      clinicId: plData.clinicId || currentClinic.id,
      items: plData.items || []
    };
    setRawPriceLists(prev => [...prev, newPriceList]);
    showToast(`تم إنشاء مصفوفة / قائمة أسعار جديدة: ${newPriceList.name}`);
    return newPriceList;
  };

  const editPriceList = (id: string, updated: Partial<PriceList>) => {
    setRawPriceLists(prev => prev.map(pl => (pl.id === id ? { ...pl, ...updated } : pl)));
    showToast('تم تحديث قائمة الأسعار بنجاح');
  };

  const deletePriceList = (id: string) => {
    setRawPriceLists(prev => prev.filter(pl => pl.id !== id));
    showToast('تم حذف قائمة الأسعار بنجاح');
  };

  const addPriceListItem = (priceListId: string, itemData: Omit<ServicePriceItem, 'id'>) => {
    const newItem: ServicePriceItem = {
      ...itemData,
      id: `pli-${Date.now()}`
    };
    setRawPriceLists(prev =>
      prev.map(pl => {
        if (pl.id === priceListId) {
          return {
            ...pl,
            items: [...pl.items, newItem]
          };
        }
        return pl;
      })
    );
    showToast(`تم إضافة الخدمة (${newItem.serviceName}) إلى قائمة الأسعار`);
  };

  const editPriceListItem = (priceListId: string, itemId: string, updated: Partial<ServicePriceItem>) => {
    setRawPriceLists(prev =>
      prev.map(pl => {
        if (pl.id === priceListId) {
          return {
            ...pl,
            items: pl.items.map(item => (item.id === itemId ? { ...item, ...updated } : item))
          };
        }
        return pl;
      })
    );
    showToast('تم تحديث سعر الخدمة بنجاح');
  };

  const deletePriceListItem = (priceListId: string, itemId: string) => {
    setRawPriceLists(prev =>
      prev.map(pl => {
        if (pl.id === priceListId) {
          return {
            ...pl,
            items: pl.items.filter(item => item.id !== itemId)
          };
        }
        return pl;
      })
    );
    showToast('تم حذف الخدمة من قائمة الأسعار');
  };

  // Claims CRUD
  const addClaim = (claimData: Omit<InsuranceClaim, 'id' | 'claimNumber' | 'submissionDate'>): InsuranceClaim => {
    const newClaim: InsuranceClaim = {
      ...claimData,
      id: `clm-${Date.now()}`,
      claimNumber: `CLM-${new Date().getFullYear()}-${String(rawClaims.length + 1).padStart(3, '0')}`,
      clinicId: claimData.clinicId || currentClinic.id,
      submissionDate: TODAY_DATE
    };
    setRawClaims(prev => [newClaim, ...prev]);

    // Update partner balanceDue & totalClaimsAmount
    setRawPartners(prev =>
      prev.map(p => {
        if (p.id === claimData.partnerId) {
          const newTotal = (p.totalClaimsAmount || 0) + claimData.insuranceShare;
          const newDue = (p.balanceDue || 0) + claimData.insuranceShare;
          return {
            ...p,
            totalClaimsAmount: newTotal,
            balanceDue: newDue
          };
        }
        return p;
      })
    );

    showToast(`تم تسجيل ورفع مطالبة التأمين رقم (${newClaim.claimNumber}) بنجاح`);
    return newClaim;
  };

  const updateClaimStatus = (id: string, status: InsuranceClaim['status'], notes?: string) => {
    setRawClaims(prev =>
      prev.map(c => {
        if (c.id === id) {
          const isSettlingNow = status === 'settled' && c.status !== 'settled';
          if (isSettlingNow) {
            // Update partner collected & balanceDue
            setRawPartners(prtPrev =>
              prtPrev.map(p => {
                if (p.id === c.partnerId) {
                  return {
                    ...p,
                    totalCollectedAmount: (p.totalCollectedAmount || 0) + c.insuranceShare,
                    balanceDue: Math.max(0, (p.balanceDue || 0) - c.insuranceShare)
                  };
                }
                return p;
              })
            );
          }
          return {
            ...c,
            status,
            ...(notes !== undefined && { notes }),
            ...(status === 'settled' && { settledDate: TODAY_DATE })
          };
        }
        return c;
      })
    );
    showToast(`تم تحديث حالة المطالبة إلى: ${status === 'approved' ? 'معتمدة' : status === 'settled' ? 'مسواة ومحصلة' : status === 'rejected' ? 'مرفوضة' : 'قيد المراجعة'}`);
  };

  const deleteClaim = (id: string) => {
    setRawClaims(prev => prev.filter(c => c.id !== id));
    showToast('تم حذف المطالبة بنجاح');
  };

  const restoreCompleteDatabase = (data: FullDatabaseDump['data']) => {
    if (data.clinics && data.clinics.length > 0) setClinics(data.clinics);
    if (data.currentClinicId) setCurrentClinicId(data.currentClinicId);
    if (data.users && data.users.length > 0) setUsers(data.users);
    if (Array.isArray(data.patients)) setRawPatients(data.patients);
    if (Array.isArray(data.appointments)) setRawAppointments(data.appointments);
    if (Array.isArray(data.transactions)) setRawTransactions(data.transactions);
    if (Array.isArray(data.labOrders)) setRawLabOrders(data.labOrders);
    if (Array.isArray(data.inventory)) setRawInventory(data.inventory);
    if (Array.isArray(data.prescriptions)) setRawPrescriptions(data.prescriptions);
    if (Array.isArray(data.treatmentPlans)) setRawTreatmentPlans(data.treatmentPlans);
    if (Array.isArray(data.rooms)) setRawRooms(data.rooms);
    if (Array.isArray(data.partners)) setRawPartners(data.partners);
    if (Array.isArray(data.priceLists)) setRawPriceLists(data.priceLists);
    if (Array.isArray(data.claims)) setRawClaims(data.claims);

    // Immediate sync to IndexedDB
    saveStoreToIndexedDB('clinics', data.clinics);
    saveStoreToIndexedDB('users', data.users);
    saveStoreToIndexedDB('patients', data.patients);
    saveStoreToIndexedDB('appointments', data.appointments);
    saveStoreToIndexedDB('transactions', data.transactions);
    saveStoreToIndexedDB('lab_orders', data.labOrders);
    saveStoreToIndexedDB('inventory', data.inventory);
    saveStoreToIndexedDB('prescriptions', data.prescriptions);
    saveStoreToIndexedDB('treatment_plans', data.treatmentPlans);
    saveStoreToIndexedDB('rooms', data.rooms);
    if (data.partners) saveStoreToIndexedDB('partners', data.partners);
    if (data.priceLists) saveStoreToIndexedDB('price_lists', data.priceLists);
    if (data.claims) saveStoreToIndexedDB('claims', data.claims);

    showToast('تم استعادة وحفظ كافة بيانات العيادة والتأمين والأسعار بنجاح في النظام');
  };

  const clearAllData = () => {
    setRawPatients([]);
    setRawAppointments([]);
    setRawTransactions([]);
    setRawLabOrders([]);
    setRawInventory([]);
    setRawPrescriptions([]);
    setRawClaims([]);
    localStorage.removeItem('dentolize_patients');
    localStorage.removeItem('dentolize_appointments');
    localStorage.removeItem('dentolize_transactions');
    localStorage.removeItem('dentolize_lab_orders');
    localStorage.removeItem('dentolize_inventory');
    localStorage.removeItem('dentolize_prescriptions');
    localStorage.removeItem('dentolize_claims');
    showToast('تم مسح كافة البيانات الوهمية بنجاح! يمكنك الآن بدء إدخال البيانات الحقيقية.');
  };

  return (
    <ClinicContext.Provider
      value={{
        currentUser,
        users: filteredUsers,
        login,
        logout,
        switchDemoRole,
        clinics,
        currentClinic,
        addClinic,
        editClinic,
        deleteClinic,
        resetClinicData,
        switchClinic,
        clinicInfo,
        updateClinicInfo,
        addUser,
        editUser,
        deleteUser,
        changeUserPassword,
        activeTab,
        setActiveTab,
        selectedDate,
        setSelectedDate,
        selectedRoom,
        setSelectedRoom,
        patients,
        allPatients: rawPatients,
        addPatient,
        editPatient,
        updatePatientTeeth,
        getPatientById,
        deletePatient,
        treatmentPlans,
        allTreatmentPlans: rawTreatmentPlans,
        addTreatmentPlan,
        updateTreatmentPlan,
        deleteTreatmentPlan,
        addTreatmentPlanStep,
        updateTreatmentPlanStep,
        deleteTreatmentPlanStep,
        appointments,
        allAppointments: rawAppointments,
        addAppointment,
        updateAppointmentStatus,
        deleteAppointment,
        transactions,
        allTransactions: rawTransactions,
        addTransaction,
        deleteTransaction,
        clearTransactions,
        labOrders,
        allLabOrders: rawLabOrders,
        addLabOrder,
        updateLabOrderStatus,
        deleteLabOrder,
        inventory,
        allInventory: rawInventory,
        addInventoryItem,
        updateInventoryQuantity,
        deleteInventoryItem,
        editInventoryItem,
        prescriptions,
        allPrescriptions: rawPrescriptions,
        addPrescription,
        deletePrescription,
        rooms,
        allRooms: rawRooms,
        addRoom,
        editRoom,
        deleteRoom,
        partners,
        allPartners: rawPartners,
        addPartner,
        editPartner,
        deletePartner,
        addInsuranceContract,
        editInsuranceContract,
        deleteInsuranceContract,
        priceLists,
        allPriceLists: rawPriceLists,
        addPriceList,
        editPriceList,
        deletePriceList,
        addPriceListItem,
        editPriceListItem,
        deletePriceListItem,
        claims,
        allClaims: rawClaims,
        addClaim,
        updateClaimStatus,
        deleteClaim,
        restoreCompleteDatabase,
        toastMessage,
        showToast,
        clearAllData
      }}
    >
      {children}
    </ClinicContext.Provider>
  );
};

export const useClinic = () => {
  const context = useContext(ClinicContext);
  if (!context) {
    throw new Error('useClinic must be used within a ClinicProvider');
  }
  return context;
};
