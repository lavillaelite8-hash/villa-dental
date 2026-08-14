import React, { useState } from 'react';
import { useClinic } from '../context/ClinicContext';
import { formatDateDMY } from '../utils/dateFormatter';
import {
  Boxes,
  Plus,
  AlertTriangle,
  Minus,
  Search,
  Filter,
  PackageCheck,
  PackageX,
  TrendingDown,
  Edit2,
  Trash2,
  Calendar,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Layers
} from 'lucide-react';
import { InventoryItem } from '../types';

export const InventoryView: React.FC = () => {
  const {
    inventory,
    addInventoryItem,
    updateInventoryQuantity,
    deleteInventoryItem,
    editInventoryItem
  } = useClinic();

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'LOW' | 'OUT'>('ALL');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [activeItem, setActiveItem] = useState<InventoryItem | null>(null);
  const [itemToDelete, setItemToDelete] = useState<InventoryItem | null>(null);

  // Form State for Adding/Editing Item
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('مستلزمات عامة');
  const [quantity, setQuantity] = useState('20');
  const [minQuantity, setMinQuantity] = useState('10');
  const [unitPrice, setUnitPrice] = useState('150');
  const [unit, setUnit] = useState('علبة');
  const [expiryDate, setExpiryDate] = useState('');

  // Form State for Quantity Adjustment Modal
  const [adjustAmount, setAdjustAmount] = useState('5');
  const [adjustType, setAdjustType] = useState<'add' | 'subtract'>('add');
  const [adjustNotes, setAdjustNotes] = useState('');

  // Categories List
  const CATEGORIES = [
    'مستلزمات عامة',
    'حشوات وتجميل',
    'خيوط ومطهرات',
    'تخدير ومسكنات',
    'علاج جذور',
    'أدوات وقائية',
    'أطقم وتركيبات'
  ];

  // Open Add Modal
  const handleOpenAdd = () => {
    setCode(`INV-${100 + inventory.length + 1}`);
    setName('');
    setCategory('مستلزمات عامة');
    setQuantity('20');
    setMinQuantity('10');
    setUnitPrice('150');
    setUnit('علبة');
    setExpiryDate('');
    setShowAddModal(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (item: InventoryItem) => {
    setActiveItem(item);
    setCode(item.code);
    setName(item.name);
    setCategory(item.category);
    setQuantity(item.quantity.toString());
    setMinQuantity(item.minQuantity.toString());
    setUnitPrice(item.unitPrice.toString());
    setUnit(item.unit);
    setExpiryDate(item.expiryDate || '');
    setShowEditModal(true);
  };

  // Open Adjust Modal
  const handleOpenAdjust = (item: InventoryItem, type: 'add' | 'subtract') => {
    setActiveItem(item);
    setAdjustType(type);
    setAdjustAmount('5');
    setAdjustNotes('');
    setShowAdjustModal(true);
  };

  // Save New Item
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addInventoryItem({
      code: code.trim() || `INV-${100 + inventory.length + 1}`,
      name: name.trim(),
      category,
      quantity: parseInt(quantity) || 0,
      minQuantity: parseInt(minQuantity) || 0,
      unitPrice: parseFloat(unitPrice) || 0,
      unit: unit.trim() || 'قطع',
      expiryDate: expiryDate || undefined
    });

    setShowAddModal(false);
  };

  // Save Edit Item
  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem || !name.trim()) return;

    editInventoryItem(activeItem.id, {
      code: code.trim() || activeItem.code,
      name: name.trim(),
      category,
      quantity: parseInt(quantity) || 0,
      minQuantity: parseInt(minQuantity) || 0,
      unitPrice: parseFloat(unitPrice) || 0,
      unit: unit.trim() || 'قطع',
      expiryDate: expiryDate || undefined
    });

    setShowEditModal(false);
    setActiveItem(null);
  };

  // Save Stock Adjustment
  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem) return;

    const amount = parseInt(adjustAmount) || 0;
    if (amount <= 0) return;

    const delta = adjustType === 'add' ? amount : -amount;
    updateInventoryQuantity(activeItem.id, delta);

    setShowAdjustModal(false);
    setActiveItem(null);
  };

  // Delete Confirmation
  const handleDelete = (item: InventoryItem) => {
    setItemToDelete(item);
  };

  // Calculations
  const totalItemsCount = inventory.length;
  const lowStockItems = inventory.filter(i => i.quantity > 0 && i.quantity <= i.minQuantity);
  const outOfStockItems = inventory.filter(i => i.quantity === 0);
  const totalStockValuation = inventory.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);

  // Filtering
  const filteredInventory = inventory.filter(item => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;

    let matchesStatus = true;
    if (statusFilter === 'LOW') {
      matchesStatus = item.quantity <= item.minQuantity;
    } else if (statusFilter === 'OUT') {
      matchesStatus = item.quantity === 0;
    }

    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="space-y-4 font-cairo">
      {/* Top Banner Header */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
            <Boxes className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">إدارة مخزن المستلزمات الطبية</h2>
            <p className="text-xs text-slate-500 font-semibold">
              تتبع شحنات المستلزمات، تسجيل الوارد والصادر، والتنبيه التلقائي عند انخفاض المخزون
            </p>
          </div>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-md shadow-2xs transition"
        >
          <Plus className="w-4 h-4" />
          <span>+ إضافة مستلزم طبي جديد</span>
        </button>
      </div>

      {/* Low Stock Alert Notification Banner if needed */}
      {(lowStockItems.length > 0 || outOfStockItems.length > 0) && (
        <div className="bg-amber-50 border border-amber-300 p-3.5 rounded-xl shadow-2xs flex flex-wrap items-center justify-between gap-2 animate-in fade-in">
          <div className="flex items-center gap-2 text-amber-900">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div className="text-xs font-bold">
              <span>تنبيه المخزون: هناك </span>
              {lowStockItems.length > 0 && (
                <span className="text-amber-800 font-extrabold underline mx-0.5">
                  {lowStockItems.length} صنف وصل للحد الأدنى
                </span>
              )}
              {lowStockItems.length > 0 && outOfStockItems.length > 0 && <span> و </span>}
              {outOfStockItems.length > 0 && (
                <span className="text-rose-700 font-extrabold underline mx-0.5">
                  {outOfStockItems.length} صنف نافد بالكامل (رصيد صفر)
                </span>
              )}
              <span>. يرجى مراجعة الموردين لإعادة الطلب.</span>
            </div>
          </div>

          <button
            onClick={() => setStatusFilter('LOW')}
            className="text-xs font-extrabold bg-amber-200 hover:bg-amber-300 text-amber-900 px-3 py-1 rounded-md transition"
          >
            عرض الأصناف المنخفضة فقط
          </button>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-slate-500 text-xs font-bold">إجمالي أصناف المخزن</span>
            <Layers className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-xl font-black text-slate-900">{totalItemsCount} <span className="text-xs text-slate-500 font-bold">صنف</span></div>
          <div className="text-[10px] text-slate-400 font-bold mt-1">مسجلة بقاعدة بيانات العيادة</div>
        </div>

        <div
          onClick={() => setStatusFilter(statusFilter === 'LOW' ? 'ALL' : 'LOW')}
          className={`p-3.5 rounded-xl border shadow-2xs cursor-pointer transition ${
            statusFilter === 'LOW' ? 'bg-amber-100 border-amber-400' : 'bg-white border-slate-200 hover:bg-amber-50/50'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-amber-800 text-xs font-bold">منخفض المخزون</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-xl font-black text-amber-800">{lowStockItems.length} <span className="text-xs text-amber-700 font-bold">صنف</span></div>
          <div className="text-[10px] text-amber-600 font-bold mt-1">وصلت للحد الأدنى للسلامة</div>
        </div>

        <div
          onClick={() => setStatusFilter(statusFilter === 'OUT' ? 'ALL' : 'OUT')}
          className={`p-3.5 rounded-xl border shadow-2xs cursor-pointer transition ${
            statusFilter === 'OUT' ? 'bg-rose-100 border-rose-400' : 'bg-white border-slate-200 hover:bg-rose-50/50'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-rose-800 text-xs font-bold">نافد الرصيد</span>
            <PackageX className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-xl font-black text-rose-700">{outOfStockItems.length} <span className="text-xs text-rose-600 font-bold">صنف</span></div>
          <div className="text-[10px] text-rose-500 font-bold mt-1">رصيد صفر (يحتاج توريد عاجل)</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-slate-500 text-xs font-bold">إجمالي قيمة المخزون</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl font-black text-emerald-700">
            {totalStockValuation.toLocaleString('ar-EG')} <span className="text-xs text-slate-500 font-bold">ج.م</span>
          </div>
          <div className="text-[10px] text-emerald-600 font-bold mt-1">تقييم ماليات المواد والسلع</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="ابحث باسم المستلزم أو الكود أو التصنيف..."
              className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 rounded-lg pr-9 pl-3 py-1.5 text-xs text-slate-900 font-bold outline-none"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 outline-none"
          >
            <option value="ALL">جميع التصنيفات</option>
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Status Filter Buttons */}
        <div className="flex items-center gap-1.5 text-xs font-bold">
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`px-3 py-1.5 rounded-md transition ${
              statusFilter === 'ALL' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            الكل ({inventory.length})
          </button>
          <button
            onClick={() => setStatusFilter('LOW')}
            className={`px-3 py-1.5 rounded-md transition flex items-center gap-1 ${
              statusFilter === 'LOW' ? 'bg-amber-600 text-white' : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>منخفض ({lowStockItems.length})</span>
          </button>
          <button
            onClick={() => setStatusFilter('OUT')}
            className={`px-3 py-1.5 rounded-md transition flex items-center gap-1 ${
              statusFilter === 'OUT' ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100'
            }`}
          >
            <PackageX className="w-3.5 h-3.5" />
            <span>نافد ({outOfStockItems.length})</span>
          </button>
        </div>
      </div>

      {/* Main Inventory Data Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-3 border-b border-slate-100 font-extrabold text-xs text-slate-800 flex items-center justify-between">
          <span>قائمة المستلزمات والمواد الطبية ({filteredInventory.length})</span>
          <span className="text-[11px] text-slate-400 font-normal">اضغط على زر (+/-) لتسجيل توريد أو استهلاك عاجل</span>
        </div>

        {/* Mobile Cards View (< 640px) */}
        <div className="block sm:hidden p-3 space-y-3">
          {filteredInventory.length > 0 ? (
            filteredInventory.map(item => {
              const isOut = item.quantity === 0;
              const isLow = item.quantity > 0 && item.quantity <= item.minQuantity;
              const itemValuation = item.quantity * item.unitPrice;

              return (
                <div key={item.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/90 text-xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-mono font-bold">{item.code}</span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-black px-2 py-0.5 rounded-md ${
                        isOut
                          ? 'bg-rose-100 text-rose-800 border border-rose-300'
                          : isLow
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      }`}
                    >
                      <span>{item.quantity} {item.unit}</span>
                      {isOut && <span>(نافد!)</span>}
                      {isLow && <span>(منخفض)</span>}
                    </span>
                  </div>

                  <div>
                    <div className="font-black text-slate-900 text-sm">{item.name}</div>
                    <div className="text-[11px] text-indigo-600 font-bold">{item.category}</div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-white p-2 rounded-lg border border-slate-200">
                    <div>
                      <span className="text-slate-400 block text-[10px]">السعر / الإجمالي</span>
                      <span className="font-extrabold text-slate-900">{item.unitPrice} ج.م</span>
                      <span className="text-emerald-700 block text-[10px] font-bold">({itemValuation.toLocaleString('ar-EG')} ج.م)</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">الحد الأدنى</span>
                      <span className="font-extrabold text-slate-700">{item.minQuantity} {item.unit}</span>
                      {item.expiryDate && (
                        <span className="text-slate-500 block text-[10px]">انتهاء: {formatDateDMY(item.expiryDate)}</span>
                      )}
                    </div>
                  </div>

                  {/* Fast Mobile Quantity Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => updateInventoryQuantity(item.id, -1)}
                        disabled={item.quantity === 0}
                        className="w-8 h-8 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-extrabold flex items-center justify-center disabled:opacity-30"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => updateInventoryQuantity(item.id, 1)}
                        className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-extrabold flex items-center justify-center"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                      <span className="text-[10px] font-extrabold text-slate-500 px-1">تعديل 1</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(item)}
                        className="p-1.5 text-slate-600 hover:text-indigo-600 bg-white border border-slate-200 rounded-lg"
                        title="تعديل"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(item)}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 border border-rose-200 rounded-lg"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-8 text-slate-400 font-semibold bg-slate-50 rounded-xl">
              لا توجد مستلزمات مطابقة للبحث
            </div>
          )}
        </div>

        {/* Tablet & Desktop Table View (>= 640px) */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                <th className="p-3">الكود</th>
                <th className="p-3">اسم الصنف والتصنيف</th>
                <th className="p-3">الرصيد الحالي</th>
                <th className="p-3">الحد الأدنى للتنبيه</th>
                <th className="p-3">سعر الشراء / القيمة</th>
                <th className="p-3">تاريخ الانتهاء</th>
                <th className="p-3 text-center">تعديل سريع للرصيد</th>
                <th className="p-3 text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-semibold">
              {filteredInventory.length > 0 ? (
                filteredInventory.map(item => {
                  const isOut = item.quantity === 0;
                  const isLow = item.quantity > 0 && item.quantity <= item.minQuantity;
                  const itemValuation = item.quantity * item.unitPrice;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition">
                      <td className="p-3 font-bold text-slate-500">{item.code}</td>

                      <td className="p-3">
                        <div className="font-extrabold text-slate-900 text-sm">{item.name}</div>
                        <div className="text-[10px] text-indigo-600 font-bold">{item.category}</div>
                      </td>

                      <td className="p-3">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-1 rounded-md ${
                            isOut
                              ? 'bg-rose-100 text-rose-800 border border-rose-300'
                              : isLow
                              ? 'bg-amber-100 text-amber-800 border border-amber-300'
                              : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          {isOut && <PackageX className="w-3.5 h-3.5 text-rose-600" />}
                          {isLow && <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                          {!isOut && !isLow && <PackageCheck className="w-3.5 h-3.5 text-emerald-600" />}
                          <span>{item.quantity} {item.unit}</span>
                          {isOut && <span className="text-[10px]">(نافد!)</span>}
                          {isLow && <span className="text-[10px]">(منخفض!)</span>}
                        </span>
                      </td>

                      <td className="p-3 text-slate-600 font-bold">
                        {item.minQuantity} {item.unit}
                      </td>

                      <td className="p-3">
                        <div className="font-bold text-slate-900">{item.unitPrice} ج.م <span className="text-[10px] text-slate-400">/ {item.unit}</span></div>
                        <div className="text-[10px] text-emerald-700 font-bold">الإجمالي: {itemValuation.toLocaleString('ar-EG')} ج.م</div>
                      </td>

                      <td className="p-3 text-slate-500 font-bold">
                        {item.expiryDate ? (
                          <div className="flex items-center gap-1 text-[11px] text-slate-700 font-mono">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            <span>{formatDateDMY(item.expiryDate)}</span>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400">غير محدد</span>
                        )}
                      </td>

                      {/* Fast Quantity Adjustment Controls */}
                      <td className="p-3 text-center">
                        <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
                          <button
                            onClick={() => updateInventoryQuantity(item.id, -1)}
                            disabled={item.quantity === 0}
                            className="w-7 h-7 rounded bg-white border border-slate-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300 flex items-center justify-center font-black transition disabled:opacity-30"
                            title="تسجيل استهلاك قطعة واحدة"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleOpenAdjust(item, 'subtract')}
                            className="text-[10px] font-bold text-slate-600 hover:text-rose-700 px-1 hover:underline"
                            title="تسجيل صرف كمية"
                          >
                            صرف
                          </button>

                          <span className="w-8 text-center font-black text-slate-900 text-xs">{item.quantity}</span>

                          <button
                            onClick={() => handleOpenAdjust(item, 'add')}
                            className="text-[10px] font-bold text-slate-600 hover:text-emerald-700 px-1 hover:underline"
                            title="تسجيل توريد شحنة"
                          >
                            توريد
                          </button>

                          <button
                            onClick={() => updateInventoryQuantity(item.id, 1)}
                            className="w-7 h-7 rounded bg-white border border-slate-200 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 flex items-center justify-center font-black transition"
                            title="إضافة قطعة واحدة"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                      {/* Edit & Delete Actions */}
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleOpenEdit(item)}
                            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition"
                            title="تعديل بيانات الصنف"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleDelete(item)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition"
                            title="حذف الصنف من المخزن"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 font-bold">
                    لا توجد مستلزمات مطابقة للبحث أو الفلتر المحدد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add New Item Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Boxes className="w-5 h-5 text-indigo-600" />
                <h3 className="font-extrabold text-base text-slate-900">إضافة صنف / مستلزم جديد للمخزن</h3>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg">
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">كود الصنف:</label>
                  <input
                    type="text"
                    value={code}
                    onChange={e => setCode(e.target.value)}
                    placeholder="INV-101"
                    className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 focus:bg-white focus:border-indigo-500 outline-none"
                    required
                  />
                </div>
                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">اسم الصنف والمستلزم الطبي:</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="مثال: حشو ضوئي تجميلي A2، مخدر موضعي..."
                    className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 focus:bg-white focus:border-indigo-500 outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">التصنيف الطبي:</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 outline-none"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">وحدة القياس والتعبئة:</label>
                  <input
                    type="text"
                    value={unit}
                    onChange={e => setUnit(e.target.value)}
                    placeholder="علبة / طقم / قطعة / أمبول"
                    className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">الرصيد الافتتاحي:</label>
                  <input
                    type="number"
                    min="0"
                    value={quantity}
                    onChange={e => setQuantity(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 text-center"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-amber-800 mb-1">حد الأمان للتنبيه:</label>
                  <input
                    type="number"
                    min="0"
                    value={minQuantity}
                    onChange={e => setMinQuantity(e.target.value)}
                    className="w-full p-2 border border-amber-300 bg-amber-50 rounded-lg font-bold text-amber-900 text-center"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">سعر الشراء (ج.م):</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={unitPrice}
                    onChange={e => setUnitPrice(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 text-center"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">تاريخ انتهاء الصلاحية (اختياري):</label>
                <input
                  type="date"
                  value={expiryDate}
                  onChange={e => setExpiryDate(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-md transition"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-md shadow-2xs transition"
                >
                  حفظ إضافة الصنف
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Item Modal */}
      {showEditModal && activeItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-indigo-600" />
                <h3 className="font-extrabold text-base text-slate-900">تعديل بيانات الصنف: {activeItem.name}</h3>
              </div>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg">
                ✕
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">كود الصنف:</label>
                  <input
                    type="text"
                    value={code}
                    onChange={e => setCode(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 focus:bg-white focus:border-indigo-500 outline-none"
                    required
                  />
                </div>
                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">اسم الصنف والمستلزم الطبي:</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 focus:bg-white focus:border-indigo-500 outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">التصنيف الطبي:</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 outline-none"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">وحدة القياس:</label>
                  <input
                    type="text"
                    value={unit}
                    onChange={e => setUnit(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">الرصيد الحالي:</label>
                  <input
                    type="number"
                    min="0"
                    value={quantity}
                    onChange={e => setQuantity(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 text-center"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-amber-800 mb-1">حد الأمان للتنبيه:</label>
                  <input
                    type="number"
                    min="0"
                    value={minQuantity}
                    onChange={e => setMinQuantity(e.target.value)}
                    className="w-full p-2 border border-amber-300 bg-amber-50 rounded-lg font-bold text-amber-900 text-center"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">سعر الشراء (ج.م):</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={unitPrice}
                    onChange={e => setUnitPrice(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 text-center"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">تاريخ انتهاء الصلاحية:</label>
                <input
                  type="date"
                  value={expiryDate}
                  onChange={e => setExpiryDate(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-md transition"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-md shadow-2xs transition"
                >
                  حفظ التغييرات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stock Adjustment Modal (Tawreed / Saref) */}
      {showAdjustModal && activeItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                {adjustType === 'add' ? (
                  <ArrowUpRight className="w-5 h-5 text-emerald-600" />
                ) : (
                  <ArrowDownRight className="w-5 h-5 text-rose-600" />
                )}
                <h3 className="font-extrabold text-base text-slate-900">
                  {adjustType === 'add' ? 'تسجيل توريد شحنة جديدة' : 'تسجيل صرف / استهلاك'}
                </h3>
              </div>
              <button onClick={() => setShowAdjustModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg">
                ✕
              </button>
            </div>

            <form onSubmit={handleAdjustSubmit} className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <div className="font-extrabold text-slate-900">{activeItem.name} ({activeItem.code})</div>
                <div className="text-[11px] text-slate-500 font-bold">
                  الرصيد الحالي بالمخزن: <span className="text-indigo-700">{activeItem.quantity} {activeItem.unit}</span>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  الكمية المراد {adjustType === 'add' ? 'إضافتها (توريد)' : 'خصمها (صرف)'}:
                </label>
                <input
                  type="number"
                  min="1"
                  value={adjustAmount}
                  onChange={e => setAdjustAmount(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-lg bg-white font-black text-slate-900 text-lg text-center outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">ملاحظات / جهة الصرف أو المورد:</label>
                <input
                  type="text"
                  value={adjustNotes}
                  onChange={e => setAdjustNotes(e.target.value)}
                  placeholder={adjustType === 'add' ? 'اسم المورد أو رقم الفاتورة...' : 'اسم العيادة أو الطبيب المستهلك...'}
                  className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50 font-bold text-slate-900 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAdjustModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-md transition"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 text-white font-extrabold rounded-md shadow-2xs transition ${
                    adjustType === 'add' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-rose-600 hover:bg-rose-500'
                  }`}
                >
                  تأكيد {adjustType === 'add' ? 'التوريد' : 'الصرف'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-rose-200 space-y-4 animate-in fade-in zoom-in-95 font-cairo">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-black text-lg text-slate-900">حذف صنف من المخزن</h3>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">
                  هل أنت متأكد من رغبتك في حذف الصنف <span className="font-black text-rose-700">{itemToDelete.name}</span> (كود: <code className="font-mono bg-slate-100 px-1 rounded">{itemToDelete.code}</code>) نهائياً من سجلات المخزن؟
                </p>
              </div>
            </div>

            <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-800 font-bold">
              ⚠️ تنبيه: سيتم مسح هذا الصنف وإزالتها تماماً من سجلات المخزون.
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setItemToDelete(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg transition cursor-pointer"
              >
                تراجع وإلغاء
              </button>
              <button
                onClick={() => {
                  deleteInventoryItem(itemToDelete.id);
                  setItemToDelete(null);
                }}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-black text-xs rounded-lg shadow-md transition flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>نعم، حذف الصنف</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
