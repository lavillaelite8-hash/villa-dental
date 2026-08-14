import React, { useState, useMemo } from 'react';
import { useClinic } from '../context/ClinicContext';
import {
  Building2,
  FileSpreadsheet,
  FileCheck,
  Receipt,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  Phone,
  Mail,
  UserCheck,
  Shield,
  TrendingUp,
  CreditCard,
  Edit2,
  Trash2,
  ChevronDown,
  Percent,
  Download,
  Printer,
  FileText,
  DollarSign,
  ArrowUpRight,
  Sparkles,
  Layers,
  HelpCircle,
  Tag,
  Check
} from 'lucide-react';
import {
  Partner,
  PriceList,
  InsuranceClaim,
  InsuranceContract,
  ServicePriceItem
} from '../types';

export const PartnersView: React.FC = () => {
  const {
    partners,
    addPartner,
    editPartner,
    deletePartner,
    addInsuranceContract,
    editInsuranceContract,
    deleteInsuranceContract,
    priceLists,
    addPriceList,
    editPriceList,
    deletePriceList,
    addPriceListItem,
    editPriceListItem,
    deletePriceListItem,
    claims,
    addClaim,
    updateClaimStatus,
    deleteClaim,
    patients,
    currentUser,
    clinicInfo,
    showToast
  } = useClinic();

  // Active Main Sub-Tab
  const [activeTab, setActiveTab] = useState<'partners' | 'pricelists' | 'contracts' | 'claims'>('partners');

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPartnerFilter, setSelectedPartnerFilter] = useState<string>('ALL');
  const [claimStatusFilter, setClaimStatusFilter] = useState<string>('ALL');

  // Modals
  const [isAddPartnerOpen, setIsAddPartnerOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState<Partner | null>(null);

  const [isAddPriceListOpen, setIsAddPriceListOpen] = useState(false);
  const [editingPriceList, setEditingPriceList] = useState<PriceList | null>(null);
  const [selectedPriceListId, setSelectedPriceListId] = useState<string>(priceLists[0]?.id || '');
  const [isAddPriceItemOpen, setIsAddPriceItemOpen] = useState(false);
  const [editingPriceItem, setEditingPriceItem] = useState<ServicePriceItem | null>(null);

  const [isAddContractOpen, setIsAddContractOpen] = useState(false);
  const [targetPartnerForContract, setTargetPartnerForContract] = useState<string>('');
  const [editingContract, setEditingContract] = useState<{ partnerId: string; contract: InsuranceContract } | null>(null);

  const [isAddClaimOpen, setIsAddClaimOpen] = useState(false);
  const [selectedClaimForPrint, setSelectedClaimForPrint] = useState<InsuranceClaim | null>(null);
  const [selectedPartnerForStatement, setSelectedPartnerForStatement] = useState<Partner | null>(null);

  // Partner Form State
  const [partnerName, setPartnerName] = useState('');
  const [partnerType, setPartnerType] = useState<Partner['type']>('insurance');
  const [partnerContactPerson, setPartnerContactPerson] = useState('');
  const [partnerPhone, setPartnerPhone] = useState('');
  const [partnerEmail, setPartnerEmail] = useState('');
  const [partnerAddress, setPartnerAddress] = useState('');
  const [partnerTaxNumber, setPartnerTaxNumber] = useState('');
  const [partnerPaymentTerms, setPartnerPaymentTerms] = useState('30 يوم من تقديم المطالبة');
  const [partnerNotes, setPartnerNotes] = useState('');

  // Price List Form State
  const [priceListName, setPriceListName] = useState('');
  const [priceListType, setPriceListType] = useState<PriceList['type']>('insurance');
  const [priceListDiscount, setPriceListDiscount] = useState<number>(15);
  const [priceListNotes, setPriceListNotes] = useState('');

  // Price Item Form State
  const [itemCategory, setItemCategory] = useState('حشو وعلاج جذور');
  const [itemServiceName, setItemServiceName] = useState('');
  const [itemStandardPrice, setItemStandardPrice] = useState<number>(800);
  const [itemPartnerPrice, setItemPartnerPrice] = useState<number>(680);
  const [itemDiscountPercent, setItemDiscountPercent] = useState<number>(15);
  const [itemRequiresApproval, setItemRequiresApproval] = useState<boolean>(false);
  const [itemNotes, setItemNotes] = useState('');

  // Contract Form State
  const [contractPolicyName, setContractPolicyName] = useState('الفئة الذهبية (VIP)');
  const [contractPolicyCode, setContractPolicyCode] = useState('POL-GOLD-100');
  const [contractStartDate, setContractStartDate] = useState('2026-01-01');
  const [contractEndDate, setContractEndDate] = useState('2026-12-31');
  const [contractDiscountPercent, setContractDiscountPercent] = useState<number>(20);
  const [contractCopayPercent, setContractCopayPercent] = useState<number>(10);
  const [contractAnnualLimit, setContractAnnualLimit] = useState<number>(25000);
  const [contractPreApprovalLimit, setContractPreApprovalLimit] = useState<number>(2000);
  const [contractCoveredProcedures, setContractCoveredProcedures] = useState('جميع العلاجات، الحشوات، الخلع، والتركيبات الأساسية');
  const [contractExcludedProcedures, setContractExcludedProcedures] = useState('تبييض الأسنان التجميلي والتقويم غير العلاجي');

  // Claim Form State
  const [claimPatientId, setClaimPatientId] = useState('');
  const [claimPartnerId, setClaimPartnerId] = useState('');
  const [claimContractId, setClaimContractId] = useState('');
  const [claimProcedureName, setClaimProcedureName] = useState('علاج جذور وحشو عصب + حشو تجميلي');
  const [claimTotalCost, setClaimTotalCost] = useState<number>(1800);
  const [claimPatientCopay, setClaimPatientCopay] = useState<number>(360);
  const [claimInsuranceShare, setClaimInsuranceShare] = useState<number>(1440);
  const [claimApprovalCode, setClaimApprovalCode] = useState('');
  const [claimDoctorName, setClaimDoctorName] = useState(currentUser?.name || 'د. إبراهيم عبد السلام');
  const [claimNotes, setClaimNotes] = useState('');

  // Metrics Calculations
  const stats = useMemo(() => {
    const totalPartners = partners.length;
    const totalContracts = partners.reduce((acc, p) => acc + (p.contracts?.length || 0), 0);
    const totalClaimsCount = claims.length;
    const totalClaimsAmount = claims.reduce((acc, c) => acc + c.insuranceShare, 0);
    const totalSettledAmount = claims.filter(c => c.status === 'settled').reduce((acc, c) => acc + c.insuranceShare, 0);
    const totalPendingAmount = claims.filter(c => c.status === 'submitted' || c.status === 'approved').reduce((acc, c) => acc + c.insuranceShare, 0);
    const totalBalanceDue = partners.reduce((acc, p) => acc + (p.balanceDue || 0), 0);

    return {
      totalPartners,
      totalContracts,
      totalClaimsCount,
      totalClaimsAmount,
      totalSettledAmount,
      totalPendingAmount,
      totalBalanceDue
    };
  }, [partners, claims]);

  // Filtered Lists
  const filteredPartners = useMemo(() => {
    return partners.filter(p => {
      const matchSearch =
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.contactPerson?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.phone?.includes(searchTerm);
      const matchType = selectedPartnerFilter === 'ALL' || p.type === selectedPartnerFilter;
      return matchSearch && matchType;
    });
  }, [partners, searchTerm, selectedPartnerFilter]);

  const activePriceList = useMemo(() => {
    return priceLists.find(pl => pl.id === selectedPriceListId) || priceLists[0];
  }, [priceLists, selectedPriceListId]);

  const filteredClaims = useMemo(() => {
    return claims.filter(c => {
      const matchSearch =
        c.claimNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.partnerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.procedureName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchStatus = claimStatusFilter === 'ALL' || c.status === claimStatusFilter;
      const matchPartner = selectedPartnerFilter === 'ALL' || c.partnerId === selectedPartnerFilter;
      return matchSearch && matchStatus && matchPartner;
    });
  }, [claims, searchTerm, claimStatusFilter, selectedPartnerFilter]);

  // Handlers for Partner
  const handleOpenAddPartner = () => {
    setEditingPartner(null);
    setPartnerName('');
    setPartnerType('insurance');
    setPartnerContactPerson('');
    setPartnerPhone('');
    setPartnerEmail('');
    setPartnerAddress('');
    setPartnerTaxNumber('');
    setPartnerPaymentTerms('30 يوم من تقديم المطالبة');
    setPartnerNotes('');
    setIsAddPartnerOpen(true);
  };

  const handleOpenEditPartner = (p: Partner) => {
    setEditingPartner(p);
    setPartnerName(p.name);
    setPartnerType(p.type);
    setPartnerContactPerson(p.contactPerson || '');
    setPartnerPhone(p.phone || '');
    setPartnerEmail(p.email || '');
    setPartnerAddress(p.address || '');
    setPartnerTaxNumber(p.taxNumber || '');
    setPartnerPaymentTerms(p.paymentTermDays ? `${p.paymentTermDays} يوم` : '');
    setPartnerNotes(p.notes || '');
    setIsAddPartnerOpen(true);
  };

  const handleSavePartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerName.trim()) {
      showToast('يرجى كتابة اسم شركة التأمين أو الشريك');
      return;
    }

    if (editingPartner) {
      editPartner(editingPartner.id, {
        name: partnerName.trim(),
        type: partnerType,
        contactPerson: partnerContactPerson.trim(),
        phone: partnerPhone.trim(),
        email: partnerEmail.trim(),
        address: partnerAddress.trim(),
        taxNumber: partnerTaxNumber.trim(),
        paymentTermDays: parseInt(partnerPaymentTerms.replace(/\D/g, '')) || 30,
        notes: partnerNotes.trim()
      });
    } else {
      const generatedCode = `PRT-${partnerName.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
      addPartner({
        code: generatedCode,
        name: partnerName.trim(),
        type: partnerType,
        contactPerson: partnerContactPerson.trim(),
        phone: partnerPhone.trim(),
        email: partnerEmail.trim(),
        address: partnerAddress.trim(),
        taxNumber: partnerTaxNumber.trim(),
        paymentTermDays: parseInt(partnerPaymentTerms.replace(/\D/g, '')) || 30,
        notes: partnerNotes.trim(),
        status: 'active',
        contracts: [],
        totalClaimsAmount: 0,
        totalCollectedAmount: 0,
        balanceDue: 0,
        contactPhone: '',
        contractStartDate: '',
        contractEndDate: ''
      });
    }
    setIsAddPartnerOpen(false);
  };

  // Handlers for Price List
  const handleSavePriceList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!priceListName.trim()) {
      showToast('يرجى إدخال اسم قائمة الأسعار');
      return;
    }

    if (editingPriceList) {
      editPriceList(editingPriceList.id, {
        name: priceListName.trim(),
        type: priceListType,
        defaultDiscountPercent: Number(priceListDiscount),
        notes: priceListNotes.trim()
      });
    } else {
      // Base initial template items derived from standard price list
      const templateItems = (priceLists[0]?.items || []).map(item => {
        const discountFactor = 1 - (priceListDiscount / 100);
        return {
          ...item,
          id: `pli-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          partnerPrice: Math.round(item.standardPrice * discountFactor),
          discountPercent: priceListDiscount
        };
      });

      const newPl = addPriceList({
        name: priceListName.trim(),
        type: priceListType,
        defaultDiscountPercent: Number(priceListDiscount),
        notes: priceListNotes.trim(),
        items: templateItems
      });
      setSelectedPriceListId(newPl.id);
    }
    setIsAddPriceListOpen(false);
  };

  // Handlers for Price Item
  const handleOpenAddPriceItem = () => {
    setEditingPriceItem(null);
    setItemCategory('حشو وعلاج جذور');
    setItemServiceName('');
    setItemStandardPrice(800);
    setItemPartnerPrice(680);
    setItemDiscountPercent(15);
    setItemRequiresApproval(false);
    setItemNotes('');
    setIsAddPriceItemOpen(true);
  };

  const handleOpenEditPriceItem = (item: ServicePriceItem) => {
    setEditingPriceItem(item);
    setItemCategory(item.category);
    setItemServiceName(item.serviceName);
    setItemStandardPrice(item.standardPrice);
    setItemPartnerPrice(item.partnerPrice);
    setItemDiscountPercent(item.discountPercentage);
    setItemRequiresApproval(false);
    setItemNotes(item.notes || '');
    setIsAddPriceItemOpen(true);
  };

  const handleSavePriceItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemServiceName.trim()) {
      showToast('يرجى كتابة اسم الإجراء الطبي');
      return;
    }

    if (editingPriceItem && activePriceList) {
      editPriceListItem(activePriceList.id, editingPriceItem.id, {
        category: itemCategory as ServicePriceItem['category'],
        serviceName: itemServiceName.trim(),
        standardPrice: Number(itemStandardPrice),
        partnerPrice: Number(itemPartnerPrice),
        discountPercentage: Number(itemDiscountPercent),
        notes: itemNotes.trim()
      });
    } else if (activePriceList) {
      addPriceListItem(activePriceList.id, {
        category: itemCategory as ServicePriceItem['category'],
        serviceName: itemServiceName.trim(),
        standardPrice: Number(itemStandardPrice),
        partnerPrice: Number(itemPartnerPrice),
        discountPercentage: Number(itemDiscountPercent),
        notes: itemNotes.trim()
      });
    }
    setIsAddPriceItemOpen(false);
  };

  // Handlers for Contracts
  const handleOpenAddContract = (partnerId?: string) => {
    setEditingContract(null);
    setTargetPartnerForContract(partnerId || partners[0]?.id || '');
    setContractPolicyName('وثيقة الفئة الذهبية (Corporate Gold)');
    setContractPolicyCode(`POL-${Math.floor(1000 + Math.random() * 9000)}`);
    setContractStartDate('2026-01-01');
    setContractEndDate('2026-12-31');
    setContractDiscountPercent(20);
    setContractCopayPercent(10);
    setContractAnnualLimit(25000);
    setContractPreApprovalLimit(2000);
    setContractCoveredProcedures('جميع العلاجات، الحشوات، الخلع، والتركيبات الأساسية');
    setContractExcludedProcedures('تبييض الأسنان التجميلي والتقويم غير العلاجي');
    setIsAddContractOpen(true);
  };

  const handleOpenEditContract = (partnerId: string, contract: InsuranceContract) => {
    setEditingContract({ partnerId, contract });
    setTargetPartnerForContract(partnerId);
    setContractPolicyName(contract.policyName);
    setContractPolicyCode(contract.policyCode || '');
    setContractStartDate(contract.startDate);
    setContractEndDate(contract.endDate);
    setContractDiscountPercent(contract.discountPercentage);
    setContractCopayPercent(contract.patientCoPayPercentage);
    setContractAnnualLimit(contract.maxCoverageLimit || 20000);
    setContractPreApprovalLimit(contract.preApprovalThreshold || 1500);
    setContractCoveredProcedures(Array.isArray(contract.coveredProcedures) ? contract.coveredProcedures.join('، ') : contract.coveredProcedures || '');
    setContractExcludedProcedures(Array.isArray(contract.excludedProcedures) ? contract.excludedProcedures.join('، ') : contract.excludedProcedures || '');
    setIsAddContractOpen(true);
  };

  const handleSaveContract = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetPartnerForContract) {
      showToast('يرجى تحديد شركة التأمين / الشريك المتعاقد معه');
      return;
    }

    const discountPercentage = Number(contractDiscountPercent);
    const patientCoPayPercentage = Number(contractCopayPercent);
    const maxCoverageLimit = Number(contractAnnualLimit);
    const preApprovalThreshold = Number(contractPreApprovalLimit);
    const requiresPreApproval = preApprovalThreshold > 0;
    const coveredProcedures = contractCoveredProcedures.split(/[,،]/).map(p => p.trim()).filter(Boolean);
    const excludedProcedures = contractExcludedProcedures.split(/[,،]/).map(p => p.trim()).filter(Boolean);

    if (editingContract) {
      editInsuranceContract(editingContract.partnerId, editingContract.contract.id, {
        policyName: contractPolicyName.trim(),
        policyCode: contractPolicyCode.trim(),
        startDate: contractStartDate,
        endDate: contractEndDate,
        discountPercentage,
        patientCoPayPercentage,
        maxCoverageLimit,
        requiresPreApproval,
        preApprovalThreshold,
        coveredProcedures,
        excludedProcedures
      });
    } else {
      addInsuranceContract(targetPartnerForContract, {
        policyName: contractPolicyName.trim(),
        policyCode: contractPolicyCode.trim(),
        startDate: contractStartDate,
        endDate: contractEndDate,
        discountPercentage,
        patientCoPayPercentage,
        maxCoverageLimit,
        requiresPreApproval,
        preApprovalThreshold,
        coveredProcedures,
        excludedProcedures,
        status: 'active'
      });
    }
    setIsAddContractOpen(false);
  };

  // Handlers for Claims
  const handleOpenAddClaim = () => {
    setClaimPatientId(patients[0]?.id || '');
    setClaimPartnerId(partners[0]?.id || '');
    setClaimContractId(partners[0]?.contracts?.[0]?.id || '');
    setClaimProcedureName('علاج جذور وحشو عصب + حشو تجميلي');
    setClaimTotalCost(1800);
    setClaimPatientCopay(360);
    setClaimInsuranceShare(1440);
    setClaimApprovalCode(`AUTH-${Math.floor(10000 + Math.random() * 90000)}`);
    setClaimDoctorName(currentUser?.name || 'د. إبراهيم عبد السلام');
    setClaimNotes('');
    setIsAddClaimOpen(true);
  };

  const handleClaimTotalChange = (total: number) => {
    setClaimTotalCost(total);
    // Find partner contract copay
    const partner = partners.find(p => p.id === claimPartnerId);
    const contract = partner?.contracts?.find(c => c.id === claimContractId) || partner?.contracts?.[0];
    const copayRate = (contract?.patientCoPayPercentage || 20) / 100;
    const copay = Math.round(total * copayRate);
    const insShare = total - copay;
    setClaimPatientCopay(copay);
    setClaimInsuranceShare(insShare);
  };

  const handleSaveClaim = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find(p => p.id === claimPatientId) || patients[0];
    const partner = partners.find(p => p.id === claimPartnerId) || partners[0];
    const contract = partner?.contracts?.find(c => c.id === claimContractId) || partner?.contracts?.[0];

    if (!patient || !partner) {
      showToast('يرجى تحديد المريض وشركة التأمين بشكل صحيح');
      return;
    }

    addClaim({
      patientId: patient.id,
      patientName: patient.name,
      patientCode: patient.code,
      partnerId: partner.id,
      partnerName: partner.name,
      contractId: contract?.id,
      policyNumber: contract?.policyCode || 'POL-DEF-100',
      approvalCode: claimApprovalCode.trim(),
      procedureName: claimProcedureName.trim(),
      totalCost: Number(claimTotalCost),
      patientShare: Number(claimPatientCopay),
      insuranceShare: Number(claimInsuranceShare),
      status: 'submitted',
      doctorName: claimDoctorName,
      notes: claimNotes.trim()
    });

    setIsAddClaimOpen(false);
  };

  return (
    <div className="space-y-4 font-cairo text-right" dir="rtl">
      {/* Top Banner / Metrics */}
      <div className="bg-linear-to-l from-[#002235] via-[#003652] to-[#005077] rounded-2xl p-4 sm:p-6 text-white shadow-md border border-sky-500/20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-sky-400/20 border border-sky-400/30 flex items-center justify-center text-sky-300">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2">
                  إدارة الشركاء والتأمين الطبي
                  <span className="text-[11px] bg-sky-400/20 text-sky-200 px-2.5 py-0.5 rounded-full border border-sky-400/30 font-medium">
                    Corporate & Insurance Matrix
                  </span>
                </h1>
                <p className="text-xs text-sky-100/80">
                  إدارة شاملة لشركات التأمين الطبي، قوائم الأسعار والخصومات، عقود وبوالص التغطية، وتتبع المطالبات والتحصيل
                </p>
              </div>
            </div>
          </div>

          {/* Quick Action Button */}
          <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
            <button
              id="add-claim-btn"
              onClick={handleOpenAddClaim}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>مطالبة تأمين جديدة</span>
            </button>
            <button
              id="add-partner-btn"
              onClick={handleOpenAddPartner}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-black shadow-md transition cursor-pointer"
            >
              <Building2 className="w-4 h-4 text-slate-950" />
              <span>إضافة شريك / شركة تأمين</span>
            </button>
          </div>
        </div>

        {/* 4 Summary Stats Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6 pt-4 border-t border-sky-500/20">
          <div className="bg-white/10 backdrop-blur-xs rounded-xl p-3 border border-white/10">
            <span className="text-[11px] text-sky-200 block font-medium">الشركات والجهات المتعاقدة</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-xl font-black font-numeric text-white">{stats.totalPartners}</span>
              <span className="text-[10px] text-sky-300 font-numeric">{stats.totalContracts} وثيقة فعالة</span>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-xs rounded-xl p-3 border border-white/10">
            <span className="text-[11px] text-sky-200 block font-medium">مستحقات معلقة للتحصيل</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-xl font-black font-numeric text-amber-300">
                {stats.totalBalanceDue.toLocaleString()} ج.م
              </span>
              <span className="text-[10px] text-amber-200">تحت المطالبة</span>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-xs rounded-xl p-3 border border-white/10">
            <span className="text-[11px] text-sky-200 block font-medium">إجمالي المحصل من التأمين</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-xl font-black font-numeric text-emerald-300">
                {stats.totalSettledAmount.toLocaleString()} ج.م
              </span>
              <span className="text-[10px] text-emerald-200">تسويات مكتملة</span>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-xs rounded-xl p-3 border border-white/10">
            <span className="text-[11px] text-sky-200 block font-medium">إجمالي المطالبات المرفوعة</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-xl font-black font-numeric text-sky-100">{stats.totalClaimsCount} مطالبة</span>
              <span className="text-[10px] text-sky-300 font-numeric">{stats.totalClaimsAmount.toLocaleString()} ج.م</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          id="tab-partners"
          onClick={() => setActiveTab('partners')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
            activeTab === 'partners'
              ? 'bg-[#003652] text-white shadow-sm'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>شركات التأمين والشركاء ({partners.length})</span>
        </button>

        <button
          id="tab-pricelists"
          onClick={() => setActiveTab('pricelists')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
            activeTab === 'pricelists'
              ? 'bg-[#003652] text-white shadow-sm'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>قوائم ومصفوفة الأسعار ({priceLists.length})</span>
        </button>

        <button
          id="tab-contracts"
          onClick={() => setActiveTab('contracts')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
            activeTab === 'contracts'
              ? 'bg-[#003652] text-white shadow-sm'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <FileCheck className="w-4 h-4" />
          <span>العقود والوثائق ({stats.totalContracts})</span>
        </button>

        <button
          id="tab-claims"
          onClick={() => setActiveTab('claims')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
            activeTab === 'claims'
              ? 'bg-[#003652] text-white shadow-sm'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>مطالبات التأمين والتحصيل ({claims.length})</span>
        </button>
      </div>

      {/* ==================== SUB-TAB 1: PARTNERS DIRECTORY ==================== */}
      {activeTab === 'partners' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="relative flex-1 w-full sm:w-auto">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="بحث باسم الشركة، الكود، مسؤول الاتصال، أو الهاتف..."
                className="w-full pl-3 pr-9 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:border-sky-500 transition"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <span className="text-slate-500 shrink-0 font-medium">نوع الجهة:</span>
              <select
                value={selectedPartnerFilter}
                onChange={e => setSelectedPartnerFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-sky-500 font-bold"
              >
                <option value="ALL">جميع الجهات</option>
                <option value="insurance">شركات تأمين طبي</option>
                <option value="corporate">شركات ومؤسسات</option>
                <option value="syndicate">نقابات وهيئات</option>
              </select>
            </div>
          </div>

          {/* Partners Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredPartners.map(partner => (
              <div
                key={partner.id}
                className="bg-white rounded-xl border border-slate-200 shadow-xs hover:border-sky-300 hover:shadow-md transition p-4 flex flex-col justify-between"
              >
                <div>
                  {/* Top line */}
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-lg bg-sky-50 border border-sky-100 text-sky-700 flex items-center justify-center font-bold text-sm shrink-0">
                        {partner.type === 'insurance' ? (
                          <Shield className="w-5 h-5 text-sky-600" />
                        ) : partner.type === 'syndicate' ? (
                          <UserCheck className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <Building2 className="w-5 h-5 text-indigo-600" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm text-slate-900 leading-snug">{partner.name}</h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="font-mono text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded font-bold">
                            {partner.code}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                              partner.type === 'insurance'
                                ? 'bg-sky-100 text-sky-800'
                                : partner.type === 'syndicate'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-purple-100 text-purple-800'
                            }`}
                          >
                            {partner.type === 'insurance' ? 'تأمين طبي' : partner.type === 'syndicate' ? 'نقابة' : 'شركة'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEditPartner(partner)}
                        className="p-1.5 text-slate-400 hover:text-sky-600 hover:bg-sky-50 rounded-md transition"
                        title="تعديل بيانات الشريك"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`هل أنت متأكد من حذف ${partner.name}؟`)) {
                            deletePartner(partner.id);
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition"
                        title="حذف الشريك"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Partner Contact Details */}
                  <div className="space-y-1.5 py-3 text-xs text-slate-600 border-b border-slate-100">
                    {partner.contactPerson && (
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 text-[11px]">مسؤول الاتصال:</span>
                        <span className="font-bold text-slate-800">{partner.contactPerson}</span>
                      </div>
                    )}
                    {partner.phone && (
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 text-[11px]">الهاتف / الواتساب:</span>
                        <span className="font-mono text-slate-800" dir="ltr">{partner.phone}</span>
                      </div>
                    )}
                    {partner.email && (
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 text-[11px]">البريد الإلكتروني:</span>
                        <span className="font-mono text-slate-800 text-[11px] truncate max-w-[180px]">{partner.email}</span>
                      </div>
                    )}
                    {partner.paymentTerms && (
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 text-[11px]">شروط السداد:</span>
                        <span className="text-[11px] font-semibold text-slate-700">{partner.paymentTerms}</span>
                      </div>
                    )}
                  </div>

                  {/* Financial Status */}
                  <div className="grid grid-cols-2 gap-2 py-3 bg-slate-50/80 rounded-lg p-2.5 my-2 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500 block">المستحق المعلق:</span>
                      <span className="font-black font-numeric text-amber-700 text-sm">
                        {(partner.balanceDue || 0).toLocaleString()} ج.م
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">إجمالي المحصل:</span>
                      <span className="font-black font-numeric text-emerald-700 text-sm">
                        {(partner.totalCollectedAmount || 0).toLocaleString()} ج.م
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-100 text-xs">
                  <button
                    onClick={() => {
                      setSelectedPartnerForStatement(partner);
                    }}
                    className="flex-1 py-1.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-lg transition text-center"
                  >
                    كشف حساب
                  </button>
                  <button
                    onClick={() => handleOpenAddContract(partner.id)}
                    className="flex-1 py-1.5 px-2 bg-sky-50 hover:bg-sky-100 text-sky-800 font-bold rounded-lg transition text-center"
                  >
                    + وثيقة جديدة
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredPartners.length === 0 && (
            <div className="bg-white p-12 text-center rounded-xl border border-slate-200 space-y-3">
              <Building2 className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-700">لا توجد شركات تأمين مطابقة للبحث</h3>
              <p className="text-xs text-slate-500">يمكنك إضافة شركة تأمين أو شريك جديد بالضغط على الزر أعلاه</p>
              <button
                onClick={handleOpenAddPartner}
                className="px-4 py-2 bg-sky-600 text-white rounded-lg text-xs font-bold"
              >
                إضافة شريك الآن
              </button>
            </div>
          )}
        </div>
      )}

      {/* ==================== SUB-TAB 2: PRICE LISTS & MATRIX ==================== */}
      {activeTab === 'pricelists' && (
        <div className="space-y-4">
          {/* Price Lists Selector Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
              <span className="font-bold text-slate-700 shrink-0">اختر قائمة الأسعار:</span>
              {priceLists.map(pl => (
                <button
                  key={pl.id}
                  onClick={() => setSelectedPriceListId(pl.id)}
                  className={`px-3 py-1.5 rounded-lg font-bold transition shrink-0 cursor-pointer ${
                    activePriceList?.id === pl.id
                      ? 'bg-sky-700 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {pl.name} {pl.defaultDiscountPercent ? `(${pl.defaultDiscountPercent}% خصم)` : ''}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleOpenAddPriceItem}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة إجراء / سعر خدمة</span>
              </button>
              <button
                onClick={() => {
                  setEditingPriceList(null);
                  setPriceListName('');
                  setPriceListType('insurance');
                  setPriceListDiscount(15);
                  setPriceListNotes('');
                  setIsAddPriceListOpen(true);
                }}
                className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-lg transition flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إنشاء مصفوفة أسعار جديدة</span>
              </button>
            </div>
          </div>

          {/* Active Price List Tariff Table */}
          {activePriceList && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900">{activePriceList.name}</h3>
                  <p className="text-[11px] text-slate-500">{activePriceList.notes || 'تسعيرة الخدمات الطبية والإجراءات المعتمدة'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-sky-800 bg-sky-100 px-2.5 py-1 rounded-md">
                    إجمالي الإجراءات المسعرة: {activePriceList.items?.length || 0}
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-100/80 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="p-3">التصنيف</th>
                      <th className="p-3">اسم الإجراء الطبي</th>
                      <th className="p-3 text-center">السعر القياسي (ج.م)</th>
                      <th className="p-3 text-center">سعر التعاقد (ج.م)</th>
                      <th className="p-3 text-center">نسبة الخصم</th>
                      <th className="p-3 text-center">موافقة مسبقة؟</th>
                      <th className="p-3 text-left">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(activePriceList.items || []).map(item => (
                      <tr key={item.id} className="hover:bg-slate-50/70 transition">
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium text-[11px]">
                            {item.category}
                          </span>
                        </td>
                        <td className="p-3 font-bold text-slate-900">{item.serviceName}</td>
                        <td className="p-3 text-center font-numeric font-semibold text-slate-600">
                          {item.standardPrice.toLocaleString()}
                        </td>
                        <td className="p-3 text-center font-numeric font-black text-sky-700">
                          {item.partnerPrice.toLocaleString()} ج.م
                        </td>
                        <td className="p-3 text-center font-numeric">
                          <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold">
                            {item.discountPercentage}%
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          {item.requiresPreApproval ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                              مطلوبة
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-500">
                              غير مطلوبة
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-left">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleOpenEditPriceItem(item)}
                              className="p-1 text-slate-400 hover:text-sky-600 rounded transition"
                              title="تعديل السعر"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`هل تريد حذف الإجراء (${item.serviceName}) من القائمة؟`)) {
                                  deletePriceListItem(activePriceList.id, item.id);
                                }
                              }}
                              className="p-1 text-slate-400 hover:text-rose-600 rounded transition"
                              title="حذف"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== SUB-TAB 3: CONTRACTS & POLICIES ==================== */}
      {activeTab === 'contracts' && (
        <div className="space-y-4">
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-700">تصفية حسب الشريك:</span>
              <select
                value={selectedPartnerFilter}
                onChange={e => setSelectedPartnerFilter(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold"
              >
                <option value="ALL">جميع الشركاء وشركات التأمين</option>
                {partners.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <button
              onClick={() => handleOpenAddContract()}
              className="px-3.5 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-lg transition flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة وثيقة / فئة تأمينية جديدة</span>
            </button>
          </div>

          {/* Contracts Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {partners
              .filter(p => selectedPartnerFilter === 'ALL' || p.id === selectedPartnerFilter)
              .flatMap(p => (p.contracts || []).map(contract => ({ partner: p, contract })))
              .map(({ partner, contract }) => (
                <div
                  key={contract.id}
                  className="bg-white rounded-xl border border-slate-200 shadow-xs hover:shadow-md transition p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-sm text-slate-900">{contract.policyName}</h3>
                        <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded">
                          {contract.policyCode || 'POL-CODE'}
                        </span>
                      </div>
                      <span className="text-xs text-sky-700 font-bold block mt-0.5">
                        الجهة: {partner.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEditContract(partner.id, contract)}
                        className="p-1.5 text-slate-400 hover:text-sky-600 rounded transition"
                        title="تعديل الوثيقة"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`هل تريد حذف وثيقة ${contract.policyName}؟`)) {
                            deleteInsuranceContract(partner.id, contract.id);
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded transition"
                        title="حذف الوثيقة"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Coverage Rules Matrix */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-slate-50 p-2.5 rounded-lg">
                    <div>
                      <span className="text-[10px] text-slate-500 block">تحمل المريض (Co-pay):</span>
                      <span className="font-bold text-rose-700 font-numeric">{contract.patientCoPayPercentage}%</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">خصم التعاقد:</span>
                      <span className="font-bold text-emerald-700 font-numeric">{contract.discountPercentage}%</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">الحد السنوي:</span>
                      <span className="font-bold text-slate-800 font-numeric">
                        {contract.maxCoverageLimit ? `${contract.maxCoverageLimit.toLocaleString()} ج.م` : 'غير محدد'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">حد الموافقة:</span>
                      <span className="font-bold text-slate-800 font-numeric">
                        {contract.preApprovalThreshold ? `${contract.preApprovalThreshold.toLocaleString()} ج.م` : '0 ج.م'}
                      </span>
                    </div>
                  </div>

                  {/* Scope Details */}
                  <div className="text-xs space-y-1 text-slate-600 pt-1">
                    {contract.coveredProcedures && (
                      <div className="flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span><strong className="text-slate-800">التغطية:</strong> {Array.isArray(contract.coveredProcedures) ? contract.coveredProcedures.join('، ') : contract.coveredProcedures}</span>
                      </div>
                    )}
                    {contract.excludedProcedures && (
                      <div className="flex items-start gap-1.5">
                        <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                        <span><strong className="text-slate-800">الاستثناءات:</strong> {Array.isArray(contract.excludedProcedures) ? contract.excludedProcedures.join('، ') : contract.excludedProcedures}</span>
                      </div>
                    )}
                  </div>

                  {/* Dates */}
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100">
                    <span>تاريخ البدء: {contract.startDate}</span>
                    <span>تاريخ الانتهاء: {contract.endDate}</span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* ==================== SUB-TAB 4: CLAIMS & BILLING ==================== */}
      {activeTab === 'claims' && (
        <div className="space-y-4">
          {/* Claims Filter Bar */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
            <div className="relative flex-1 w-full md:w-auto">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="بحث برقم المطالبة، اسم المريض، شركة التأمين، أو الإجراء..."
                className="w-full pl-3 pr-9 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto justify-end overflow-x-auto">
              <select
                value={claimStatusFilter}
                onChange={e => setClaimStatusFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold"
              >
                <option value="ALL">جميع الحالات</option>
                <option value="submitted">قيد المراجعة / مرفوعة</option>
                <option value="approved">معتمدة</option>
                <option value="settled">مسواة ومحصلة</option>
                <option value="rejected">مرفوضة</option>
              </select>

              <button
                onClick={handleOpenAddClaim}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition flex items-center gap-1.5 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>رفع مطالبة جديدة</span>
              </button>
            </div>
          </div>

          {/* Claims Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-100/80 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">رقم المطالبة والتاريخ</th>
                    <th className="p-3">المريض</th>
                    <th className="p-3">شركة التأمين / الوثيقة</th>
                    <th className="p-3">الإجراء الطبي</th>
                    <th className="p-3 text-center">التكلفة الكلية</th>
                    <th className="p-3 text-center">تحمل المريض</th>
                    <th className="p-3 text-center">حصة التأمين</th>
                    <th className="p-3 text-center">الحالة</th>
                    <th className="p-3 text-left">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredClaims.map(claim => (
                    <tr key={claim.id} className="hover:bg-slate-50/70 transition">
                      <td className="p-3">
                        <div className="font-mono font-bold text-slate-900">{claim.claimNumber}</div>
                        <div className="text-[10px] text-slate-400">{claim.submissionDate}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{claim.patientName}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{claim.patientCode}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-sky-800">{claim.partnerName}</div>
                        {claim.approvalCode && (
                          <div className="text-[10px] text-emerald-700 font-mono font-semibold">
                            كود: {claim.approvalCode}
                          </div>
                        )}
                      </td>
                      <td className="p-3 font-semibold text-slate-800">{claim.procedureName}</td>
                      <td className="p-3 text-center font-numeric font-bold text-slate-700">
                        {claim.totalCost.toLocaleString()} ج.م
                      </td>
                      <td className="p-3 text-center font-numeric font-bold text-rose-600">
                        {claim.patientShare.toLocaleString()} ج.م
                      </td>
                      <td className="p-3 text-center font-numeric font-black text-emerald-700">
                        {claim.insuranceShare.toLocaleString()} ج.م
                      </td>
                      <td className="p-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            claim.status === 'settled'
                              ? 'bg-emerald-100 text-emerald-800'
                              : claim.status === 'approved'
                              ? 'bg-sky-100 text-sky-800'
                              : claim.status === 'rejected'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {claim.status === 'settled'
                            ? 'مسواة ومحصلة'
                            : claim.status === 'approved'
                            ? 'معتمدة'
                            : claim.status === 'rejected'
                            ? 'مرفوضة'
                            : 'قيد المراجعة'}
                        </span>
                      </td>
                      <td className="p-3 text-left">
                        <div className="flex items-center justify-end gap-1.5">
                          {claim.status !== 'settled' && (
                            <button
                              onClick={() => updateClaimStatus(claim.id, 'settled')}
                              className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-bold rounded transition"
                              title="تسوية وتحصيل المطالبة"
                            >
                              تسوية
                            </button>
                          )}
                          {claim.status === 'submitted' && (
                            <button
                              onClick={() => updateClaimStatus(claim.id, 'approved')}
                              className="px-2 py-1 bg-sky-50 hover:bg-sky-100 text-sky-700 text-[11px] font-bold rounded transition"
                              title="اعتماد المطالبة"
                            >
                              اعتماد
                            </button>
                          )}
                          <button
                            onClick={() => setSelectedClaimForPrint(claim)}
                            className="p-1 text-slate-400 hover:text-slate-700 rounded transition"
                            title="طباعة نموذج المطالبة"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('هل تريد حذف هذه المطالبة؟')) {
                                deleteClaim(claim.id);
                              }
                            }}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded transition"
                            title="حذف"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL: ADD / EDIT PARTNER ==================== */}
      {isAddPartnerOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 text-right space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-slate-900">
                {editingPartner ? 'تعديل بيانات الشريك' : 'إضافة شركة تأمين / شريك جديد'}
              </h3>
              <button onClick={() => setIsAddPartnerOpen(false)} className="text-slate-400 hover:text-slate-600">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePartner} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">اسم الشريك / شركة التأمين *</label>
                <input
                  type="text"
                  required
                  value={partnerName}
                  onChange={e => setPartnerName(e.target.value)}
                  placeholder="مثال: شركة بوبا مصر للتأمين الطبي (Bupa Egypt)"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">نوع الشراكة</label>
                  <select
                    value={partnerType}
                    onChange={e => setPartnerType(e.target.value as Partner['type'])}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold"
                  >
                    <option value="insurance">تأمين طبي (Health Insurance)</option>
                    <option value="corporate">شركة خاصة (Corporate Account)</option>
                    <option value="syndicate">نقابة مهنية (Syndicate)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">مسؤول الاتصال</label>
                  <input
                    type="text"
                    value={partnerContactPerson}
                    onChange={e => setPartnerContactPerson(e.target.value)}
                    placeholder="اسم المنسق أو المشرف الطبي"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">رقم الهاتف / الواتساب</label>
                  <input
                    type="text"
                    value={partnerPhone}
                    onChange={e => setPartnerPhone(e.target.value)}
                    placeholder="010xxxxxxxx"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">البريد الإلكتروني</label>
                  <input
                    type="email"
                    value={partnerEmail}
                    onChange={e => setPartnerEmail(e.target.value)}
                    placeholder="claims@company.com"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">الرقم الضريبي / السجل</label>
                  <input
                    type="text"
                    value={partnerTaxNumber}
                    onChange={e => setPartnerTaxNumber(e.target.value)}
                    placeholder="9 أرقام ضريبية"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">شروط السداد والاستحقاق</label>
                  <input
                    type="text"
                    value={partnerPaymentTerms}
                    onChange={e => setPartnerPaymentTerms(e.target.value)}
                    placeholder="مثال: 30 يوم من تاريخ تسليم المطالبات"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">العنوان / المقر</label>
                <input
                  type="text"
                  value={partnerAddress}
                  onChange={e => setPartnerAddress(e.target.value)}
                  placeholder="عنوان الإدارة أو فرع خدمة العملاء"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">ملاحظات وتعليمات التعاقد</label>
                <textarea
                  rows={2}
                  value={partnerNotes}
                  onChange={e => setPartnerNotes(e.target.value)}
                  placeholder="أي شروط خاصة بالموافقات المسبقة أو الاستثناءات..."
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsAddPartnerOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg font-bold shadow-md"
                >
                  {editingPartner ? 'حفظ التعديلات' : 'إضافة الشريك'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: ADD / EDIT PRICE LIST ==================== */}
      {isAddPriceListOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 text-right space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-slate-900">إنشاء مصفوفة أسعار جديدة</h3>
              <button onClick={() => setIsAddPriceListOpen(false)} className="text-slate-400 hover:text-slate-600">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePriceList} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">اسم قائمة الأسعار *</label>
                <input
                  type="text"
                  required
                  value={priceListName}
                  onChange={e => setPriceListName(e.target.value)}
                  placeholder="مثال: تسعيرة نقابة المهندسين (خصم 20%)"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">النوع</label>
                  <select
                    value={priceListType}
                    onChange={e => setPriceListType(e.target.value as PriceList['type'])}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold"
                  >
                    <option value="insurance">تأمين طبي</option>
                    <option value="corporate">شركات</option>
                    <option value="standard">قائمة قياسية</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">نسبة الخصم التلقائي %</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={priceListDiscount}
                    onChange={e => setPriceListDiscount(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold font-numeric"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">ملاحظات القائمة</label>
                <textarea
                  rows={2}
                  value={priceListNotes}
                  onChange={e => setPriceListNotes(e.target.value)}
                  placeholder="ملاحظات حول سريان هذه القائمة..."
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsAddPriceListOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg font-bold shadow-md"
                >
                  إنشاء القائمة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: ADD / EDIT PRICE ITEM ==================== */}
      {isAddPriceItemOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 text-right space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-slate-900">
                {editingPriceItem ? 'تعديل سعر الإجراء' : 'إضافة إجراء طبي للقائمة'}
              </h3>
              <button onClick={() => setIsAddPriceItemOpen(false)} className="text-slate-400 hover:text-slate-600">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePriceItem} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">التصنيف الطبي</label>
                <select
                  value={itemCategory}
                  onChange={e => setItemCategory(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold"
                >
                  <option value="كشوفات وتشخيص">كشوفات وتشخيص</option>
                  <option value="حشو وعلاج جذور">حشو وعلاج جذور</option>
                  <option value="تركيبات وتجميل">تركيبات وتجميل</option>
                  <option value="جراحة وخلع">جراحة وخلع</option>
                  <option value="زراعة أسنان">زراعة أسنان</option>
                  <option value="تقويم أسنان">تقويم أسنان</option>
                  <option value="وقائي وتنظيف">وقائي وتنظيف</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">اسم الإجراء الطبي *</label>
                <input
                  type="text"
                  required
                  value={itemServiceName}
                  onChange={e => setItemServiceName(e.target.value)}
                  placeholder="مثال: حشو ليزر تجميلي ألماني Composite"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">السعر القياسي (ج.م)</label>
                  <input
                    type="number"
                    min="0"
                    value={itemStandardPrice}
                    onChange={e => {
                      const std = Number(e.target.value);
                      setItemStandardPrice(std);
                      const prt = Math.round(std * (1 - itemDiscountPercent / 100));
                      setItemPartnerPrice(prt);
                    }}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold font-numeric"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">سعر التعاقد للشريك (ج.م)</label>
                  <input
                    type="number"
                    min="0"
                    value={itemPartnerPrice}
                    onChange={e => {
                      const prt = Number(e.target.value);
                      setItemPartnerPrice(prt);
                      if (itemStandardPrice > 0) {
                        const disc = Math.round(((itemStandardPrice - prt) / itemStandardPrice) * 100);
                        setItemDiscountPercent(disc);
                      }
                    }}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sky-800 font-black font-numeric"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg border border-slate-200">
                <input
                  type="checkbox"
                  id="reqApproval"
                  checked={itemRequiresApproval}
                  onChange={e => setItemRequiresApproval(e.target.checked)}
                  className="w-4 h-4 rounded text-sky-600"
                />
                <label htmlFor="reqApproval" className="font-bold text-slate-700 cursor-pointer">
                  يتطلب موافقة مسبقة (Pre-Authorization) من التأمين
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsAddPriceItemOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg font-bold shadow-md"
                >
                  {editingPriceItem ? 'حفظ التعديل' : 'إضافة الإجراء'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: ADD / EDIT CONTRACT ==================== */}
      {isAddContractOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 text-right space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-slate-900">
                {editingContract ? 'تعديل وثيقة التأمين' : 'إضافة وثيقة / فئة تأمينية جديدة'}
              </h3>
              <button onClick={() => setIsAddContractOpen(false)} className="text-slate-400 hover:text-slate-600">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveContract} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">شركة التأمين / الشريك المتعاقد *</label>
                <select
                  disabled={!!editingContract}
                  value={targetPartnerForContract}
                  onChange={e => setTargetPartnerForContract(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold"
                >
                  {partners.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.code})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">اسم الوثيقة / الفئة *</label>
                  <input
                    type="text"
                    required
                    value={contractPolicyName}
                    onChange={e => setContractPolicyName(e.target.value)}
                    placeholder="مثال: الفئة البلاتينية (VIP Tier 1)"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">كود الوثيقة</label>
                  <input
                    type="text"
                    value={contractPolicyCode}
                    onChange={e => setContractPolicyCode(e.target.value)}
                    placeholder="POL-101"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">نسبة تحمل المريض (Co-pay %)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={contractCopayPercent}
                    onChange={e => setContractCopayPercent(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-rose-700 font-black font-numeric"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">نسبة الخصم للشركة %</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={contractDiscountPercent}
                    onChange={e => setContractDiscountPercent(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-emerald-700 font-black font-numeric"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">الحد الأقصى السنوي (ج.م)</label>
                  <input
                    type="number"
                    min="0"
                    value={contractAnnualLimit}
                    onChange={e => setContractAnnualLimit(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-numeric"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">حد طلب الموافقة المسبقة (ج.م)</label>
                  <input
                    type="number"
                    min="0"
                    value={contractPreApprovalLimit}
                    onChange={e => setContractPreApprovalLimit(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-numeric"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">تاريخ البدء</label>
                  <input
                    type="date"
                    value={contractStartDate}
                    onChange={e => setContractStartDate(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">تاريخ الانتهاء</label>
                  <input
                    type="date"
                    value={contractEndDate}
                    onChange={e => setContractEndDate(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">العلاجات المغطاة بالوثيقة</label>
                <textarea
                  rows={2}
                  value={contractCoveredProcedures}
                  onChange={e => setContractCoveredProcedures(e.target.value)}
                  placeholder="مثال: الحشوات، الخلع، علاج الجذور، والأشعة..."
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">الاستثناءات غير المغطاة</label>
                <textarea
                  rows={2}
                  value={contractExcludedProcedures}
                  onChange={e => setContractExcludedProcedures(e.target.value)}
                  placeholder="مثال: التبييض التجميلي، العدسات، والتقويم غير العلاجي..."
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsAddContractOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg font-bold shadow-md"
                >
                  {editingContract ? 'حفظ التعديل' : 'إضافة الوثيقة'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: ADD CLAIM ==================== */}
      {isAddClaimOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 text-right space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-slate-900">رفع وتوثيق مطالبة تأمين طبي</h3>
              <button onClick={() => setIsAddClaimOpen(false)} className="text-slate-400 hover:text-slate-600">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveClaim} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">المريض المؤمن عليه *</label>
                <select
                  value={claimPatientId}
                  onChange={e => setClaimPatientId(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold"
                >
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.code})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">شركة التأمين *</label>
                  <select
                    value={claimPartnerId}
                    onChange={e => {
                      setClaimPartnerId(e.target.value);
                      const partner = partners.find(p => p.id === e.target.value);
                      if (partner && partner.contracts && partner.contracts.length > 0) {
                        setClaimContractId(partner.contracts[0].id);
                      }
                    }}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold"
                  >
                    {partners.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">كود الموافقة المسبقة (Auth Code)</label>
                  <input
                    type="text"
                    value={claimApprovalCode}
                    onChange={e => setClaimApprovalCode(e.target.value)}
                    placeholder="AUTH-98231"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">الإجراء الطبي المنجز *</label>
                <input
                  type="text"
                  required
                  value={claimProcedureName}
                  onChange={e => setClaimProcedureName(e.target.value)}
                  placeholder="مثال: علاج جذور + حشو عصب + حشو تجميلي"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold"
                />
              </div>

              <div className="grid grid-cols-3 gap-3 bg-sky-50/70 p-3 rounded-xl border border-sky-100">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">التكلفة الإجمالية</label>
                  <input
                    type="number"
                    min="0"
                    value={claimTotalCost}
                    onChange={e => handleClaimTotalChange(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-slate-900 font-bold font-numeric"
                  />
                </div>
                <div>
                  <label className="block font-bold text-rose-700 mb-1">تحمل المريض (Co-pay)</label>
                  <input
                    type="number"
                    min="0"
                    value={claimPatientCopay}
                    onChange={e => {
                      const copay = Number(e.target.value);
                      setClaimPatientCopay(copay);
                      setClaimInsuranceShare(Math.max(0, claimTotalCost - copay));
                    }}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-rose-700 font-black font-numeric"
                  />
                </div>
                <div>
                  <label className="block font-bold text-emerald-700 mb-1">حصة التأمين (المطالبة)</label>
                  <input
                    type="number"
                    min="0"
                    value={claimInsuranceShare}
                    onChange={e => setClaimInsuranceShare(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg text-emerald-700 font-black font-numeric"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">الطبيب المعالج</label>
                <input
                  type="text"
                  value={claimDoctorName}
                  onChange={e => setClaimDoctorName(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">ملاحظات المطالبة</label>
                <textarea
                  rows={2}
                  value={claimNotes}
                  onChange={e => setClaimNotes(e.target.value)}
                  placeholder="أي تفاصيل طبية أو أرقام أشعة مرفقة..."
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsAddClaimOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold shadow-md"
                >
                  حفظ وتوثيق المطالبة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== PRINT / STATEMENT MODAL ==================== */}
      {selectedClaimForPrint && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 print:p-0">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 text-right space-y-4">
            <div className="flex items-center justify-between border-b pb-3 print:hidden">
              <h3 className="font-extrabold text-base text-slate-900">نموذج مطالبة تأمين طبي رسمي</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-sky-600 text-white rounded-lg font-bold text-xs flex items-center gap-1"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>طباعة النموذج</span>
                </button>
                <button onClick={() => setSelectedClaimForPrint(null)} className="text-slate-400 hover:text-slate-600">
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="border-2 border-slate-300 rounded-xl p-5 space-y-4 font-cairo">
              <div className="flex items-center justify-between border-b-2 border-slate-800 pb-3">
                <div>
                  <h2 className="text-lg font-black text-slate-900">{clinicInfo.name}</h2>
                  <p className="text-xs text-slate-600">{clinicInfo.subtitle} - {clinicInfo.branch}</p>
                  <p className="text-xs text-slate-500 font-mono">هاتف: {clinicInfo.phone}</p>
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold text-slate-600">نموذج مطالبة تأمين</div>
                  <div className="text-sm font-mono font-black text-sky-800">{selectedClaimForPrint.claimNumber}</div>
                  <div className="text-[11px] text-slate-500">{selectedClaimForPrint.submissionDate}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-lg border">
                <div>
                  <span className="text-slate-500 block">اسم المريض:</span>
                  <span className="font-bold text-slate-900 text-sm">{selectedClaimForPrint.patientName}</span>
                  <span className="text-[10px] text-slate-500 block font-mono">كود: {selectedClaimForPrint.patientCode}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">شركة التأمين / الجهة:</span>
                  <span className="font-bold text-sky-800 text-sm">{selectedClaimForPrint.partnerName}</span>
                  {selectedClaimForPrint.approvalCode && (
                    <span className="text-[10px] text-emerald-700 block font-mono">
                      كود الموافقة: {selectedClaimForPrint.approvalCode}
                    </span>
                  )}
                </div>
              </div>

              <div className="border rounded-lg overflow-hidden text-xs">
                <table className="w-full text-right">
                  <thead className="bg-slate-100 font-bold text-slate-700 border-b">
                    <tr>
                      <th className="p-2.5">الإجراء الطبي المنجز</th>
                      <th className="p-2.5 text-center">التكلفة</th>
                      <th className="p-2.5 text-center">تحمل المريض</th>
                      <th className="p-2.5 text-center">المطلوب من التأمين</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="p-2.5 font-bold text-slate-900">{selectedClaimForPrint.procedureName}</td>
                      <td className="p-2.5 text-center font-numeric font-semibold">
                        {selectedClaimForPrint.totalCost.toLocaleString()} ج.م
                      </td>
                      <td className="p-2.5 text-center font-numeric font-bold text-rose-700">
                        {selectedClaimForPrint.patientCopay.toLocaleString()} ج.م
                      </td>
                      <td className="p-2.5 text-center font-numeric font-black text-emerald-700">
                        {selectedClaimForPrint.insuranceShare.toLocaleString()} ج.م
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t text-xs">
                <div className="text-center p-3 border rounded-lg bg-slate-50">
                  <span className="text-slate-500 block mb-4">توقيع وإقرار الطبيب المعالج</span>
                  <span className="font-bold text-slate-800">{selectedClaimForPrint.doctorName}</span>
                </div>
                <div className="text-center p-3 border rounded-lg bg-slate-50">
                  <span className="text-slate-500 block mb-4">توقيع المستفيد / المريض</span>
                  <span className="font-bold text-slate-800">{selectedClaimForPrint.patientName}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== STATEMENT MODAL ==================== */}
      {selectedPartnerForStatement && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 text-right space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">كشف حساب مالي تفصيلي</h3>
                <p className="text-xs text-slate-500">{selectedPartnerForStatement.name} ({selectedPartnerForStatement.code})</p>
              </div>
              <button onClick={() => setSelectedPartnerForStatement(null)} className="text-slate-400 hover:text-slate-600">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs bg-slate-50 p-3 rounded-xl border">
              <div>
                <span className="text-slate-500 block">إجمالي المطالبات المرفوعة:</span>
                <span className="font-black text-sm text-slate-900 font-numeric">
                  {(selectedPartnerForStatement.totalClaimsAmount || 0).toLocaleString()} ج.م
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">إجمالي المسدد والمحصل:</span>
                <span className="font-black text-sm text-emerald-700 font-numeric">
                  {(selectedPartnerForStatement.totalCollectedAmount || 0).toLocaleString()} ج.م
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">الرصيد المعلق المستحق:</span>
                <span className="font-black text-sm text-amber-700 font-numeric">
                  {(selectedPartnerForStatement.balanceDue || 0).toLocaleString()} ج.م
                </span>
              </div>
            </div>

            <div className="border rounded-xl overflow-hidden text-xs">
              <div className="p-2.5 bg-slate-100 font-bold text-slate-800">
                سجل المطالبات الخاصة بهذا الشريك
              </div>
              <table className="w-full text-right">
                <thead className="bg-slate-50 text-slate-600 border-b">
                  <tr>
                    <th className="p-2.5">رقم المطالبة</th>
                    <th className="p-2.5">التاريخ</th>
                    <th className="p-2.5">المريض</th>
                    <th className="p-2.5 text-center">المبلغ المستحق</th>
                    <th className="p-2.5 text-center">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {claims
                    .filter(c => c.partnerId === selectedPartnerForStatement.id)
                    .map(c => (
                      <tr key={c.id}>
                        <td className="p-2.5 font-mono font-bold">{c.claimNumber}</td>
                        <td className="p-2.5 text-slate-500">{c.submissionDate}</td>
                        <td className="p-2.5 font-bold text-slate-800">{c.patientName}</td>
                        <td className="p-2.5 text-center font-numeric font-black text-emerald-700">
                          {c.insuranceShare.toLocaleString()} ج.م
                        </td>
                        <td className="p-2.5 text-center">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              c.status === 'settled'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {c.status === 'settled' ? 'مسواة' : 'معلقة'}
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t">
              <button
                onClick={() => setSelectedPartnerForStatement(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-xs"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
