import React, { useState } from 'react';
import { useAppState } from './AppStateContext';
import { SuppliedItem } from '../types';
import { 
  PlusCircle, 
  Trash2, 
  Users, 
  Phone, 
  Plus, 
  Check, 
  Edit2, 
  ShoppingCart, 
  X,
  ChevronDown,
  ChevronRight,
  Handshake
} from 'lucide-react';

export const SuppliersView: React.FC = () => {
  const { 
    suppliers, 
    addSupplier, 
    updateSupplier, 
    deleteSupplier,
    addSuppliedItem, 
    addSuppliedItems,
    updateSuppliedItem,
    deleteSuppliedItem,
    addToCart,
    showConfirm,
    showAlert
  } = useAppState();

  const [activeSupplierId, setActiveSupplierId] = useState<string | null>(suppliers[0]?.id || null);

  // Nested Navigation / Collapsible Menu States
  const [isDirectoryOpen, setIsDirectoryOpen] = useState(true);
  const [isPartnerMenuOpen, setIsPartnerMenuOpen] = useState(true);

  // Supplier Form Modal States
  const [isSupFormOpen, setIsSupFormOpen] = useState(false);
  const [supFormMode, setSupFormMode] = useState<'add' | 'edit'>('add');
  const [supName, setSupName] = useState('');
  const [supContact, setSupContact] = useState('');
  const [supPhone, setSupPhone] = useState('');
  const [supMinOrder, setSupMinOrder] = useState<number>(1000);
  const [supEmail, setSupEmail] = useState('');

  // Catalog Item Form Modal States
  const [isItemFormOpen, setIsItemFormOpen] = useState(false);
  const [itemFormMode, setItemFormMode] = useState<'add' | 'edit'>('add');
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [itemSku, setItemSku] = useState('');
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState<string | number>('10');
  const [itemUnit, setItemUnit] = useState('กรัม');
  const [itemQty, setItemQty] = useState<string | number>('100');

  // Multi-Item Form Modal States
  const [isMultiItemFormOpen, setIsMultiItemFormOpen] = useState(false);
  interface MultiItemRow {
    sku: string;
    name: string;
    price: string | number;
    unit: string;
    quantity: string | number;
  }
  const [multiRows, setMultiRows] = useState<MultiItemRow[]>([
    { sku: '', name: '', price: '10', unit: 'กรัม', quantity: '1000' }
  ]);

  // Bulk-Edit Catalog Item Modal States
  const [isBulkEditOpen, setIsBulkEditOpen] = useState(false);
  const [bulkEditRows, setBulkEditRows] = useState<SuppliedItem[]>([]);

  // Selected Supplier
  const activeSupplier = suppliers.find(s => s.id === activeSupplierId) || suppliers[0];

  // Supplier handlers
  const handleOpenAddSup = () => {
    setSupName('');
    setSupContact('');
    setSupPhone('');
    setSupMinOrder(1000);
    setSupEmail('');
    setSupFormMode('add');
    setIsSupFormOpen(true);
  };

  const handleOpenEditSup = () => {
    if (!activeSupplier) return;
    setSupName(activeSupplier.name);
    setSupContact(activeSupplier.contact);
    setSupPhone(activeSupplier.phone);
    setSupMinOrder(activeSupplier.minOrder || 1000);
    setSupEmail(activeSupplier.email || '');
    setSupFormMode('edit');
    setIsSupFormOpen(true);
  };

  const handleSupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supName || !supContact || !supPhone) return;

    if (supFormMode === 'add') {
      addSupplier(supName, supContact, supPhone, supMinOrder, supEmail);
    } else if (supFormMode === 'edit' && activeSupplier) {
      updateSupplier(activeSupplier.id, {
        name: supName,
        contact: supContact,
        phone: supPhone,
        minOrder: supMinOrder,
        email: supEmail
      });
    }

    setIsSupFormOpen(false);
  };

  const handleDeleteSup = (id: string, nameStr: string) => {
    showConfirm(
      `⚠️ คุณแน่ใจที่จะลบซัพพลายเออร์ "${nameStr}" พร้อมแคตตาล็อกสินค้าทั้งหมดหรือไม่?`,
      () => {
        deleteSupplier(id);
        const remaining = suppliers.filter(s => s.id !== id);
        if (remaining.length > 0) {
          setActiveSupplierId(remaining[0].id);
        } else {
          setActiveSupplierId(null);
        }
      }
    );
  };

  // Catalog Item handlers
  const handleOpenAddItem = () => {
    setItemSku('SKU-' + Math.random().toString(36).substr(2, 4).toUpperCase());
    setItemName('');
    setItemPrice('10');
    setItemUnit('กรัม');
    setItemQty('100');
    setEditingItemId(null);
    setItemFormMode('add');
    setIsItemFormOpen(true);
  };

  const handleOpenEditItem = (item: SuppliedItem) => {
    setItemSku(item.sku);
    setItemName(item.name);
    setItemPrice(item.price.toString());
    setItemUnit(item.unit);
    setItemQty(item.quantity.toString());
    setEditingItemId(item.id);
    setItemFormMode('edit');
    setIsItemFormOpen(true);
  };

  const handleItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSupplier || !itemSku || !itemName || !itemUnit) return;

    const parsedPrice = parseFloat(itemPrice.toString()) || 0;
    const parsedQty = parseFloat(itemQty.toString()) || 1;

    if (itemFormMode === 'add') {
      addSuppliedItem(activeSupplier.id, itemSku, itemName, parsedPrice, itemUnit, parsedQty);
      showAlert(`เพิ่ม "${itemName}" เข้าสู่แคตตาล็อกเรียบร้อยแล้ว!`, 'SUCCESS // สำเร็จ');
    } else if (itemFormMode === 'edit' && editingItemId) {
      updateSuppliedItem(activeSupplier.id, editingItemId, {
        sku: itemSku,
        name: itemName,
        price: parsedPrice,
        unit: itemUnit,
        quantity: parsedQty
      });
      showAlert(`อัปเดตข้อมูล "${itemName}" ในแคตตาล็อกเรียบร้อยแล้ว!`, 'SUCCESS // สำเร็จ');
    }
    setIsItemFormOpen(false);
  };

  // Bulk / Multi Item handlers
  const handleOpenAddMultiItems = () => {
    const generateSku = (offset: number) => 'SKU-' + Math.random().toString(36).substr(2, 4).toUpperCase() + offset;
    setMultiRows([
      { sku: generateSku(1), name: '', price: '10', unit: 'กรัม', quantity: '1000' },
      { sku: generateSku(2), name: '', price: '10', unit: 'กรัม', quantity: '1000' },
      { sku: generateSku(3), name: '', price: '10', unit: 'กรัม', quantity: '1000' }
    ]);
    setIsMultiItemFormOpen(true);
  };

  const handleUpdateMultiRow = (index: number, field: 'sku' | 'name' | 'price' | 'unit' | 'quantity', value: any) => {
    setMultiRows(prev => prev.map((row, i) => i === index ? { ...row, [field]: value } : row));
  };

  const handleAddMultiRow = () => {
    const generateSku = () => 'SKU-' + Math.random().toString(36).substr(2, 4).toUpperCase();
    setMultiRows(prev => [...prev, { sku: generateSku(), name: '', price: '10', unit: 'กรัม', quantity: '1000' }]);
  };

  const handleDeleteMultiRow = (index: number) => {
    setMultiRows(prev => prev.filter((_, i) => i !== index));
  };

  const handleMultiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSupplier) return;

    // Filter out rows without a name or sku
    const validRows = multiRows.filter(row => row.sku.trim() !== '' && row.name.trim() !== '');
    if (validRows.length === 0) {
      showAlert('กรุณากรอกข้อมูลสินค้าให้ครบถ้วนอย่างน้อย 1 รายการ', 'INVALID DATA // ข้อมูลไม่ถูกต้อง');
      return;
    }

    // Safely parse values into numbers for storage
    const parsedRows = validRows.map(row => ({
      ...row,
      price: parseFloat(row.price.toString()) || 0,
      quantity: parseFloat(row.quantity.toString()) || 1
    }));

    addSuppliedItems(activeSupplier.id, parsedRows);
    setIsMultiItemFormOpen(false);
    showAlert(`บันทึกสินค้าใหม่ ${parsedRows.length} รายการเข้าสู่แคตตาล็อกเรียบร้อยแล้ว!`, 'SUCCESS // สำเร็จ');
  };

  // Bulk-Edit Catalog Item Handlers
  const handleOpenBulkEdit = () => {
    if (!activeSupplier) return;
    setBulkEditRows(activeSupplier.items.map(item => ({ ...item })));
    setIsBulkEditOpen(true);
  };

  const handleUpdateBulkEditRow = (index: number, field: keyof SuppliedItem, value: any) => {
    setBulkEditRows(prev => prev.map((row, idx) => idx === index ? { ...row, [field]: value } : row));
  };

  const handleAddBulkEditRow = () => {
    const generateSku = () => 'SKU-' + Math.random().toString(36).substr(2, 4).toUpperCase();
    setBulkEditRows(prev => [...prev, {
      id: 'item_' + Date.now() + Math.random().toString(36).substr(2, 3),
      sku: generateSku(),
      name: '',
      price: 10,
      unit: 'กรัม',
      quantity: 100
    }]);
  };

  const handleDeleteBulkEditRow = (index: number) => {
    setBulkEditRows(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleBulkEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSupplier) return;

    const validRows = bulkEditRows.filter(row => row.sku.trim() !== '' && row.name.trim() !== '');
    if (validRows.length === 0) {
      showAlert('กรุณากรอกข้อมูลสินค้าให้ครบถ้วนอย่างน้อย 1 รายการ หรือใช้วิธีการลบแคตตาล็อกหากต้องการลบทั้งหมด', 'INVALID DATA // ข้อมูลไม่ถูกต้อง');
      return;
    }

    updateSupplier(activeSupplier.id, { items: validRows });
    setIsBulkEditOpen(false);
    showAlert(`อัปเดตข้อมูลแคตตาล็อกคู่ค้า ${validRows.length} รายการเรียบร้อยแล้ว!`, 'SUCCESS // สำเร็จ');
  };

  const handleDeleteItem = (itemId: string, itemStr: string) => {
    if (activeSupplier) {
      showConfirm(
        `ลบสินค้า "${itemStr}" ออกจากแคตตาล็อกคู่ค้าใช่หรือไม่?`,
        () => {
          deleteSuppliedItem(activeSupplier.id, itemId);
        }
      );
    }
  };

  // Add catalog item to cart helper
  const handleAddCatalogItemToCart = (item: SuppliedItem) => {
    if (!activeSupplier) return;
    addToCart([{
      sku: item.sku,
      name: item.name,
      price: item.price,
      qtyNeeded: 1, // Default to 1 pack/unit
      supplier: activeSupplier.name,
      unit: item.unit
    }]);
    
    // Smooth toast or notification
    showAlert(`เพิ่ม "${item.name}" 1 ${item.unit} เข้าร่างบิลสั่งซื้อแล้ว!`, 'SUCCESS // สำเร็จ');
  };

  return (
    <div className="flex flex-col lg:flex-row gap-4">
      {/* Left Column - Supplier Directory with Collapsible Sub-menu Hierarchy */}
      <div className="w-full lg:w-1/4 shrink-0 space-y-4 text-left">
        <div className="bg-[#0D0D0D] border border-white/5 p-3 flex flex-col h-full rounded-xl">
          
          {/* Main Parent Menu Header */}
          <div 
            onClick={() => setIsDirectoryOpen(!isDirectoryOpen)}
            className="flex justify-between items-center pb-2 border-b border-white/5 mb-2.5 cursor-pointer hover:bg-white/5 p-1 rounded-lg select-none group transition-all"
          >
            <div className="flex items-center gap-2">
              {isDirectoryOpen ? (
                <ChevronDown className="w-3.5 h-3.5 text-[#FF3E00] shrink-0 transition-transform" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-neutral-500 shrink-0 transition-transform" />
              )}
              
              {/* Compact Mobile-App style Icon */}
              <div className="w-6 h-6 rounded-md bg-[#FF3E00]/10 flex items-center justify-center border border-[#FF3E00]/20 shrink-0">
                <Users className="w-3 h-3 text-[#FF3E00]" />
              </div>
              
              {/* Text label next to the icon */}
              <div className="flex flex-col text-left leading-tight">
                <span className="text-[9px] font-black tracking-widest uppercase font-mono text-neutral-200 group-hover:text-white">
                  SUPPLIERS
                </span>
                <span className="text-[7px] text-neutral-500 font-sans font-medium">รายชื่อคู่ค้าทั้งหมด</span>
              </div>
            </div>
            
            <div className="flex items-center gap-1">
              <button
                onClick={(e) => {
                  e.stopPropagation(); // Prevent toggling the menu
                  handleOpenAddSup();
                }}
                className="p-1 bg-white/5 hover:bg-[#FF3E00] border border-white/10 text-neutral-400 hover:text-white transition-all rounded-md cursor-pointer"
                title="เพิ่มซัพพลายเออร์ใหม่"
              >
                <Plus className="w-2.5 h-2.5" />
              </button>
            </div>
          </div>

          {/* Collapsible Content */}
          {isDirectoryOpen && (
            <div className="space-y-2 pl-1.5 border-l border-white/5 transition-all duration-300">
              
              {/* Nested Sub-menu Header (PARTNER // พันธมิตรคู่ค้า) - Redesigned as compact mobile button */}
              <div 
                onClick={() => setIsPartnerMenuOpen(!isPartnerMenuOpen)}
                className="flex items-center justify-between p-1.5 rounded-lg bg-neutral-900 border border-white/5 hover:border-[#FF3E00]/40 cursor-pointer select-none group transition-all w-full max-w-[240px]"
              >
                <div className="flex items-center gap-2">
                  {/* Compact Handshake Mobile Icon Style */}
                  <div className="w-6 h-6 rounded-md bg-[#FF3E00]/10 flex items-center justify-center border border-[#FF3E00]/25 group-hover:bg-[#FF3E00]/20 transition-all shrink-0">
                    <Handshake className="w-3.5 h-3.5 text-[#FF3E00]" />
                  </div>
                  <div className="flex flex-col text-left leading-none">
                    <span className="text-[9px] font-black font-mono text-[#FF3E00] uppercase tracking-wider group-hover:text-rose-400">
                      PARTNER // พันธมิตรคู่ค้า
                    </span>
                    <span className="text-[7px] text-neutral-500 font-sans mt-0.5">
                      เชื่อมต่อ {suppliers.length} รายการ
                    </span>
                  </div>
                </div>
                <div className="pr-1">
                  {isPartnerMenuOpen ? (
                    <ChevronDown className="w-3 h-3 text-[#FF3E00]" />
                  ) : (
                    <ChevronRight className="w-3 h-3 text-neutral-500" />
                  )}
                </div>
              </div>

              {/* Sub-menu Content (Suppliers List) - Scaled down for compact interface */}
              {isPartnerMenuOpen && (
                <div className="space-y-1.5 pt-1 pl-3 max-h-[460px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/10">
                  {suppliers.length === 0 ? (
                    <div className="py-4 text-center text-neutral-600 font-mono text-[10px]">
                      ไม่มีข้อมูลคู่ค้าซัพพลายเออร์ในระบบ
                    </div>
                  ) : (
                    suppliers.map(s => {
                      const isSelected = activeSupplierId === s.id;
                      return (
                        <div
                          key={s.id}
                          onClick={() => setActiveSupplierId(s.id)}
                          className={`p-2 border text-left cursor-pointer transition-all rounded-lg ${
                            isSelected 
                              ? 'border-[#FF3E00] bg-[#FF3E00]/5 shadow-sm shadow-[#FF3E00]/10' 
                              : 'border-white/5 bg-[#050505] hover:border-white/10 hover:bg-neutral-950/40'
                          }`}
                        >
                          <div className="flex justify-between items-start gap-2">
                            <span className="text-[11px] font-bold text-white line-clamp-1">{s.name}</span>
                            <span className="shrink-0 bg-neutral-900 border border-white/5 font-mono text-[7px] font-black text-[#FF3E00] px-1 py-0.5 rounded-sm">
                              MIN: ฿{(s.minOrder ?? 1000).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex justify-between items-center mt-1.5">
                            <span className="text-[8px] text-neutral-500 font-mono truncate max-w-[125px]">
                              ติดต่อ: {s.contact}
                            </span>
                            <span className="text-[8px] text-neutral-500 font-mono flex items-center gap-1 shrink-0">
                              <Phone className="w-2 h-2 text-neutral-600" /> {s.phone}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Center & Right Column - Details & Catalog Item list */}
      <div className="w-full lg:w-3/4 flex-1 min-w-0 text-left">
        {activeSupplier ? (
          <div className="space-y-6">
            {/* Supplier Meta Card */}
            <div className="bg-[#0D0D0D] border border-white/5 p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.5 bg-neutral-900 border border-white/5 text-[9px] text-[#FF3E00] font-mono font-black uppercase tracking-wider">
                    PARTNER // พันธมิตรคู่ค้า
                  </span>
                  <span className="px-1.5 py-0.5 bg-[#FF3E00]/10 border border-[#FF3E00]/20 text-[9px] text-[#FF3E00] font-mono font-bold">
                    ยอดสั่งขั้นต่ำ: ฿{(activeSupplier.minOrder ?? 1000).toLocaleString()}
                  </span>
                </div>
                <h3 className="text-lg font-black text-white mt-1.5">{activeSupplier.name}</h3>
                <p className="text-[10px] text-neutral-500 font-mono mt-0.5">
                  ติดต่อหลัก: {activeSupplier.contact} • โทรศัพท์: {activeSupplier.phone} {activeSupplier.email && `• อีเมล: ${activeSupplier.email}`} // Contact, Phone & Email Support
                </p>
              </div>

              <div className="flex items-center gap-1.5 self-stretch md:self-auto">
                <button
                  onClick={handleOpenAddMultiItems}
                  className="flex-1 md:flex-none px-3 h-8 bg-[#FF3E00] hover:bg-[#E03600] text-white text-[10px] font-mono font-bold flex items-center justify-center gap-1 cursor-pointer border border-transparent transition-all shadow-lg shadow-[#FF3E00]/10"
                >
                  <PlusCircle className="w-3.5 h-3.5" /> ADD BULK // เพิ่มหลายรายการ
                </button>
                <button
                  onClick={handleOpenEditSup}
                  className="flex-1 md:flex-none px-3 h-8 border border-white/10 hover:border-[#FF3E00]/50 bg-neutral-950 text-[10px] text-neutral-400 hover:text-white font-mono font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" /> EDIT SUPPLIER // แก้ไขข้อมูล
                </button>
                <button
                  onClick={() => handleDeleteSup(activeSupplier.id, activeSupplier.name)}
                  className="px-3 h-8 border border-white/10 hover:border-rose-800 bg-neutral-950 hover:bg-rose-950/20 text-[10px] text-neutral-500 hover:text-rose-400 font-mono font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> DELETE // ลบถาวร
                </button>
              </div>
            </div>

            {/* Catalog list table */}
            <div className="bg-[#0D0D0D] border border-white/5 p-5">
              <div className="flex justify-between items-center pb-3 border-b border-white/5 mb-4">
                <h4 className="text-xs font-bold tracking-tight uppercase font-mono text-neutral-300">
                  SUPPLIER CATALOG PRODUCTS // สินค้าในแคตตาล็อกคู่ค้า ({activeSupplier.items.length} ชนิด)
                </h4>
                <div className="flex gap-2">
                  {activeSupplier.items.length > 0 && (
                    <button
                      onClick={handleOpenBulkEdit}
                      className="px-3 py-1 bg-neutral-900 border border-white/10 text-neutral-400 hover:text-white hover:border-amber-500/50 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer transition-colors"
                      title="แก้ไขข้อมูลสินค้าหลายรายการพร้อมกัน"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-amber-500" /> BULK EDIT // แก้ไขหลายรายการ
                    </button>
                  )}
                  <button
                    onClick={handleOpenAddMultiItems}
                    className="px-3 py-1 bg-neutral-900 border border-white/10 text-neutral-400 hover:text-white hover:border-[#FF3E00]/50 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <PlusCircle className="w-3.5 h-3.5 text-[#FF3E00]" /> BULK ADD // เพิ่มหลายรายการ
                  </button>
                  <button
                    onClick={handleOpenAddItem}
                    className="px-3 py-1 bg-white text-black hover:bg-[#FF3E00] hover:text-white text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <PlusCircle className="w-3.5 h-3.5" /> ADD ITEM // เพิ่มสินค้าเดี่ยว
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[500px]">
                  <thead>
                    <tr className="border-b border-white/10 bg-[#070707] text-[8px] font-black uppercase tracking-widest text-neutral-500 font-mono">
                      <th className="py-2.5 px-3">รหัส SKU</th>
                      <th className="py-2.5 px-3">ชื่อสินค้าขาย</th>
                      <th className="py-2.5 px-3 text-center">หน่วยจัดส่ง</th>
                      <th className="py-2.5 px-3 text-center">ปริมาณมาตรฐานแพ็ค</th>
                      <th className="py-2.5 px-3 text-right">ราคาจำหน่าย</th>
                      <th className="py-2.5 px-3 text-right">จัดการสินค้า / สั่งเติม</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-xs">
                    {activeSupplier.items.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-10 text-center text-neutral-600 font-mono">
                          ไม่มีรายการสินค้าขายในแคตตาล็อกของคู่ค้านี้ในระบบ
                        </td>
                      </tr>
                    ) : (
                      activeSupplier.items.map(item => (
                        <tr key={item.id} className="hover:bg-white/[0.01] transition-colors">
                          <td className="py-3 px-3 font-mono text-neutral-400 font-bold">{item.sku}</td>
                          <td className="py-3 px-3">
                            <span className="font-bold text-white">{item.name}</span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className="px-1.5 py-0.5 bg-[#0A0A0A] border border-white/5 font-mono text-[9px] text-neutral-400 rounded-xs">
                              {item.unit}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center font-mono text-neutral-400">
                            {item.quantity}
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-bold text-emerald-400">
                            ฿{item.price.toFixed(2)}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleAddCatalogItemToCart(item)}
                                className="px-2 py-1 bg-neutral-950 border border-white/10 hover:border-[#FF3E00]/50 hover:bg-[#FF3E00] hover:text-white text-[9px] font-mono font-bold flex items-center gap-1 transition-all cursor-pointer"
                                title="สั่งรายการนี้ลงบิลจัดซื้อด่วน"
                              >
                                <ShoppingCart className="w-3.5 h-3.5" /> ORDER // สั่งเติม
                              </button>
                              <button
                                onClick={() => handleOpenEditItem(item)}
                                className="p-1 hover:bg-neutral-850 hover:text-white text-neutral-400 border border-transparent hover:border-white/5 transition-all cursor-pointer"
                                title="แก้ไขข้อมูลสินค้า"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteItem(item.id, item.name)}
                                className="p-1 hover:bg-rose-950 hover:text-rose-400 text-neutral-600 border border-transparent hover:border-white/5 transition-all cursor-pointer"
                                title="ลบออกจากแคตตาล็อก"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-64 border border-dashed border-white/10 flex items-center justify-center text-neutral-500 font-mono text-xs">
            กรุณาเลือกหรือสร้างพาร์ทเนอร์ซัพพลายเออร์จากแถบรายการซ้ายมือ
          </div>
        )}
      </div>

      {/* Supplier Profile Form Modal */}
      {isSupFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
          <div className="bg-[#0A0A0A] border border-white/10 w-full max-w-md p-6 relative flex flex-col">
            <button 
              onClick={() => setIsSupFormOpen(false)}
              className="absolute top-4 right-4 p-1 hover:bg-white/5 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-sm font-bold tracking-tight uppercase font-mono text-[#FF3E00] mb-4">
              {supFormMode === 'add' ? 'ADD NEW SUPPLIER // เพิ่มคู่ค้าซัพพลายเออร์' : 'EDIT SUPPLIER // แก้ไขข้อมูลคู่ค้า'}
            </h3>

            <form onSubmit={handleSupSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[9px] font-bold text-neutral-400 font-mono">ชื่อคู่ค้า/ชื่อร้านค้า *</label>
                <input
                  type="text"
                  required
                  value={supName}
                  onChange={(e) => setSupName(e.target.value)}
                  placeholder="เช่น หจก. วัตถุดิบเจริญอาหาร"
                  className="w-full h-9 px-3 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[9px] font-bold text-neutral-400 font-mono">ผู้ประสานงานหลัก *</label>
                <input
                  type="text"
                  required
                  value={supContact}
                  onChange={(e) => setSupContact(e.target.value)}
                  placeholder="เช่น คุณอรวรรณ ใจประสาน"
                  className="w-full h-9 px-3 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[9px] font-bold text-neutral-400 font-mono">อีเมลซัพพลายเออร์ (Supplier Email) - สำหรับส่ง PO ทางเมล</label>
                <input
                  type="email"
                  value={supEmail}
                  onChange={(e) => setSupEmail(e.target.value)}
                  placeholder="เช่น supplier@example.com"
                  className="w-full h-9 px-3 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[9px] font-bold text-neutral-400 font-mono">เบอร์โทรศัพท์ติดต่อ *</label>
                  <input
                    type="text"
                    required
                    value={supPhone}
                    onChange={(e) => setSupPhone(e.target.value)}
                    placeholder="เช่น 089-999-9999"
                    className="w-full h-9 px-3 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[9px] font-bold text-[#FF3E00] font-mono">เกณฑ์ยอดจัดสั่งขั้นต่ำ (บาท) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={supMinOrder}
                    onChange={(e) => setSupMinOrder(parseFloat(e.target.value) || 0)}
                    className="w-full h-9 px-3 bg-[#0F0F0F] border border-[#FF3E00]/30 text-xs text-[#FF3E00] font-mono font-black focus:outline-hidden focus:border-[#FF3E00]"
                  />
                </div>
              </div>

              <div className="flex justify-between items-center pt-2">
                <div>
                  {supFormMode === 'edit' && activeSupplier && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsSupFormOpen(false);
                        handleDeleteSup(activeSupplier.id, activeSupplier.name);
                      }}
                      className="px-3 h-8 bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/40 hover:border-rose-500 text-[10px] text-rose-400 font-mono font-bold hover:text-rose-200 cursor-pointer flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> DELETE // ลบซัพพลายเออร์นี้
                    </button>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsSupFormOpen(false)}
                    className="px-3 h-8 bg-neutral-900 border border-white/10 text-[10px] text-neutral-400 font-mono hover:text-white cursor-pointer"
                  >
                    CANCEL // ยกเลิก
                  </button>
                  <button
                    type="submit"
                    className="px-4 h-8 bg-[#FF3E00] text-white text-[10px] font-mono font-bold hover:bg-[#E03600] cursor-pointer flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" /> SAVE SUPPLIER // บันทึกข้อมูลคู่ค้า
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Catalog Item Add Modal */}
      {isItemFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
          <div className="bg-[#0A0A0A] border border-white/10 w-full max-w-md p-6 relative flex flex-col">
            <button 
              onClick={() => setIsItemFormOpen(false)}
              className="absolute top-4 right-4 p-1 hover:bg-white/5 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-sm font-bold tracking-tight uppercase font-mono text-[#FF3E00] mb-4">
              {itemFormMode === 'add' ? 'ADD CATALOG ITEM // เพิ่มสินค้าขาย' : 'EDIT CATALOG ITEM // แก้ไขสินค้าขาย'} ของ {activeSupplier?.name}
            </h3>

            <form onSubmit={handleItemSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[9px] font-bold text-neutral-400 font-mono">รหัสสินค้า (SKU) *</label>
                  <input
                    type="text"
                    required
                    value={itemSku}
                    onChange={(e) => setItemSku(e.target.value)}
                    className="w-full h-9 px-3 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[9px] font-bold text-neutral-400 font-mono">หน่วยบรรจุภัณฑ์ *</label>
                  <input
                    type="text"
                    required
                    value={itemUnit}
                    onChange={(e) => setItemUnit(e.target.value)}
                    placeholder="เช่น กก. / ลัง / แผง"
                    className="w-full h-9 px-3 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[9px] font-bold text-neutral-400 font-mono">ชื่อสินค้าวัตถุดิบ *</label>
                <input
                  type="text"
                  required
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="เช่น มะเขือเทศเกรดเอ"
                  className="w-full h-9 px-3 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[9px] font-bold text-neutral-400 font-mono">ราคาต่อหน่วยจัดส่ง (บาท) *</label>
                  <input
                    type="text"
                    required
                    placeholder="0.00"
                    value={itemPrice}
                    onChange={(e) => setItemPrice(e.target.value)}
                    className="w-full h-9 px-3 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                  />
                </div>

                <div className="space-y-1">
                  <label id="supplier-item-qty-label" className="block text-[9px] font-bold text-neutral-400 font-mono">ปริมาณบรรจุ (คำนวณเป็นกรัม) *</label>
                  <input
                    id="supplier-item-qty-input"
                    type="text"
                    required
                    value={itemQty}
                    onChange={(e) => setItemQty(e.target.value)}
                    placeholder="เช่น 1000 สำหรับ 1 กิโลกรัม"
                    className="w-full h-9 px-3 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsItemFormOpen(false)}
                  className="px-3 h-8 bg-neutral-900 border border-white/10 text-[10px] text-neutral-400 font-mono hover:text-white cursor-pointer"
                >
                  CANCEL // ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 h-8 bg-[#FF3E00] text-white text-[10px] font-mono font-bold hover:bg-[#E03600] cursor-pointer flex items-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" /> {itemFormMode === 'add' ? 'ADD TO CATALOG // บันทึกเข้าแคตตาล็อก' : 'UPDATE ITEM // อัปเดตข้อมูลสินค้า'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Catalog Multi-Item Add Modal */}
      {isMultiItemFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
          <div className="bg-[#0A0A0A] border border-white/10 w-full max-w-4xl p-6 relative flex flex-col max-h-[90vh]">
            <button 
              onClick={() => setIsMultiItemFormOpen(false)}
              className="absolute top-4 right-4 p-1 hover:bg-white/5 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-sm font-bold tracking-tight uppercase font-mono text-[#FF3E00] mb-2 flex items-center gap-1.5 text-left">
              <PlusCircle className="w-4 h-4" />
              ADD MULTIPLE CATALOG ITEMS // เพิ่มสินค้าขายแบบหลายรายการ ของ {activeSupplier?.name}
            </h3>
            <p className="text-[10px] text-neutral-500 font-mono mb-4 text-left">
              เพิ่มวัตถุดิบและรายการจัดส่งสินค้าแบบกลุ่มพร้อมกันอย่างรวดเร็ว (ระบบจำลองรหัส SKU ให้อัตโนมัติแต่สามารถปรับแก้ไขได้)
            </p>

            <form onSubmit={handleMultiSubmit} className="space-y-4 flex flex-col overflow-hidden text-left">
              <div className="overflow-auto border border-white/5 bg-[#030303] max-h-[50vh]">
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead>
                    <tr className="border-b border-white/10 bg-[#070707] text-[8px] font-black uppercase tracking-widest text-neutral-500 font-mono">
                      <th className="py-2.5 px-3 w-[15%]">รหัส SKU *</th>
                      <th className="py-2.5 px-3 w-[45%]">ชื่อวัตถุดิบ / สินค้าขาย *</th>
                      <th className="py-2.5 px-3 w-[13%] text-right">ราคาจำหน่าย (฿) *</th>
                      <th className="py-2.5 px-3 w-[12%] text-center">หน่วยจัดส่ง *</th>
                      <th className="py-2.5 px-3 w-[10%] text-center">ปริมาณบรรจุ (กรัม) *</th>
                      <th className="py-2.5 px-3 w-[5%] text-center">ลบ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {multiRows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-white/[0.01]">
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            required
                            value={row.sku}
                            onChange={(e) => handleUpdateMultiRow(idx, 'sku', e.target.value)}
                            className="w-full h-8 px-2 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                          />
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            required
                            placeholder="เช่น หอมแดงคัดพิเศษ, แครอทจีน"
                            value={row.name}
                            onChange={(e) => handleUpdateMultiRow(idx, 'name', e.target.value)}
                            className="w-full h-8 px-2 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                          />
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            required
                            placeholder="0.00"
                            value={row.price}
                            onChange={(e) => handleUpdateMultiRow(idx, 'price', e.target.value)}
                            className="w-full h-8 px-2 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono text-right focus:outline-hidden focus:border-[#FF3E00]"
                          />
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            required
                            placeholder="เช่น กก. / ลัง"
                            value={row.unit}
                            onChange={(e) => handleUpdateMultiRow(idx, 'unit', e.target.value)}
                            className="w-full h-8 px-2 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono text-center focus:outline-hidden focus:border-[#FF3E00]"
                          />
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            required
                            placeholder="100"
                            value={row.quantity}
                            onChange={(e) => handleUpdateMultiRow(idx, 'quantity', e.target.value)}
                            className="w-full h-8 px-2 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono text-center focus:outline-hidden focus:border-[#FF3E00]"
                          />
                        </td>
                        <td className="py-2 px-3 text-center">
                          <button
                            type="button"
                            disabled={multiRows.length <= 1}
                            onClick={() => handleDeleteMultiRow(idx)}
                            className="p-1 hover:bg-rose-950/40 text-neutral-600 hover:text-rose-400 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-between items-center pt-2">
                <button
                  type="button"
                  onClick={handleAddMultiRow}
                  className="px-3.5 h-8 bg-neutral-900 border border-white/10 hover:border-white/20 text-[10px] text-neutral-300 font-mono hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5 text-[#FF3E00]" /> ADD ROW // เพิ่มแถวสินค้าอีก
                </button>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsMultiItemFormOpen(false)}
                    className="px-4 h-8 bg-neutral-900 border border-white/10 text-[10px] text-neutral-400 font-mono hover:text-white cursor-pointer"
                  >
                    CANCEL // ยกเลิก
                  </button>
                  <button
                    type="submit"
                    className="px-5 h-8 bg-[#FF3E00] text-white text-[10px] font-mono font-bold hover:bg-[#E03600] cursor-pointer flex items-center gap-1 shadow-lg shadow-[#FF3E00]/10"
                  >
                    <Check className="w-3.5 h-3.5" /> SAVE ALL ITEMS // บันทึกสินค้าทั้งหมด ({multiRows.length})
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Catalog Bulk-Edit Modal */}
      {isBulkEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
          <div className="bg-[#0A0A0A] border border-white/10 w-full max-w-5xl p-6 relative flex flex-col max-h-[90vh]">
            <button 
              onClick={() => setIsBulkEditOpen(false)}
              className="absolute top-4 right-4 p-1 hover:bg-white/5 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-sm font-bold tracking-tight uppercase font-mono text-amber-500 mb-2 flex items-center gap-1.5 text-left">
              <Edit2 className="w-4 h-4 text-amber-500" />
              BULK EDIT CATALOG ITEMS // แก้ไขข้อมูลสินค้าหลายรายการพร้อมกัน ของ {activeSupplier?.name}
            </h3>
            <p className="text-[10px] text-neutral-500 font-mono mb-4 text-left">
              คุณสามารถแก้ไขชื่อ รหัส SKU ราคาจำหน่าย หน่วย หรือน้ำหนักบรรจุของสินค้าหลายๆ รายการได้พร้อมกันตรงนี้ (และสามารถเพิ่มแถวสินค้า หรือลบแถวสินค้าได้)
            </p>

            <form onSubmit={handleBulkEditSubmit} className="space-y-4 flex flex-col overflow-hidden text-left">
              <div className="overflow-auto border border-white/5 bg-[#030303] max-h-[50vh]">
                <table className="w-full text-left border-collapse min-w-[800px]">
                  <thead>
                    <tr className="border-b border-white/10 bg-[#070707] text-[8px] font-black uppercase tracking-widest text-neutral-500 font-mono">
                      <th className="py-2.5 px-3 w-[15%]">รหัส SKU *</th>
                      <th className="py-2.5 px-3 w-[40%]">ชื่อวัตถุดิบ / สินค้าขาย *</th>
                      <th className="py-2.5 px-3 w-[13%] text-right">ราคาจำหน่าย (฿) *</th>
                      <th className="py-2.5 px-3 w-[12%] text-center">หน่วยจัดส่ง *</th>
                      <th className="py-2.5 px-3 w-[12%] text-center">ปริมาณแพ็ค *</th>
                      <th className="py-2.5 px-3 w-[8%] text-center">ลบ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {bulkEditRows.map((row, idx) => (
                      <tr key={row.id || idx} className="hover:bg-white/[0.01]">
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            required
                            value={row.sku}
                            onChange={(e) => handleUpdateBulkEditRow(idx, 'sku', e.target.value)}
                            className="w-full h-8 px-2 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-amber-500"
                          />
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            required
                            placeholder="เช่น หอมแดงคัดพิเศษ, แครอทจีน"
                            value={row.name}
                            onChange={(e) => handleUpdateBulkEditRow(idx, 'name', e.target.value)}
                            className="w-full h-8 px-2 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-amber-500"
                          />
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="number"
                            required
                            min={0.01}
                            step="any"
                            value={row.price}
                            onChange={(e) => handleUpdateBulkEditRow(idx, 'price', parseFloat(e.target.value) || 0)}
                            className="w-full h-8 px-2 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono text-right focus:outline-hidden focus:border-amber-500"
                          />
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            required
                            placeholder="เช่น กรัม / กก. / ขวด"
                            value={row.unit}
                            onChange={(e) => handleUpdateBulkEditRow(idx, 'unit', e.target.value)}
                            className="w-full h-8 px-2 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono text-center focus:outline-hidden focus:border-amber-500"
                          />
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="number"
                            required
                            min={1}
                            value={row.quantity}
                            onChange={(e) => handleUpdateBulkEditRow(idx, 'quantity', parseInt(e.target.value) || 1)}
                            className="w-full h-8 px-2 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono text-center focus:outline-hidden focus:border-amber-500"
                          />
                        </td>
                        <td className="py-2 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeleteBulkEditRow(idx)}
                            className="p-1 hover:bg-rose-950/40 text-neutral-600 hover:text-rose-400 cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-between items-center pt-2">
                <button
                  type="button"
                  onClick={handleAddBulkEditRow}
                  className="px-3.5 h-8 bg-neutral-900 border border-white/10 hover:border-white/20 text-[10px] text-neutral-300 font-mono hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5 text-amber-500" /> ADD ROW // เพิ่มรายการแถวใหม่
                </button>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsBulkEditOpen(false)}
                    className="px-4 h-8 bg-neutral-900 border border-white/10 text-[10px] text-neutral-400 font-mono hover:text-white cursor-pointer"
                  >
                    CANCEL // ยกเลิก
                  </button>
                  <button
                    type="submit"
                    className="px-5 h-8 bg-amber-600 text-white text-[10px] font-mono font-bold hover:bg-amber-700 cursor-pointer flex items-center gap-1 shadow-lg shadow-amber-600/10"
                  >
                    <Check className="w-3.5 h-3.5" /> SAVE ALL CHANGES // บันทึกการแก้ไขทั้งหมด ({bulkEditRows.length} รายการ)
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
