import React, { useState } from 'react';
import { useAppState } from './AppStateContext';
import { 
  Search, 
  Filter, 
  ShoppingCart, 
  Plus, 
  Minus, 
  AlertTriangle, 
  Check, 
  Store, 
  Tag, 
  ArrowRight
} from 'lucide-react';

export const InventoryView: React.FC = () => {
  const { 
    suppliers,
    cart,
    addToCart,
    setActiveTab,
    showAlert
  } = useAppState();

  // Search and Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedSupplierId, setSelectedSupplierId] = useState('ALL');

  // Quantities state to store input quantity for each product
  // Key format: "supplierId::sku"
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  // List of unique categories for filters
  const categories = ['ALL', 'ผักและผลไม้', 'เครื่องปรุงรส', 'เนื้อสัตว์', 'วัตถุดิบนำเข้า', 'อื่นๆ'];

  // 1. Gather and aggregate all supplied items from all suppliers
  const allSuppliedItems = suppliers.flatMap(supplier => 
    supplier.items.map(item => {
      // Determine category based on SKU prefix or keyword
      let computedCategory = 'อื่นๆ';
      const nameLower = item.name.toLowerCase();
      const skuLower = item.sku.toLowerCase();

      if (skuLower.includes('-vg-') || nameLower.includes('ผัก') || nameLower.includes('ผลไม้') || nameLower.includes('มะเขือเทศ') || nameLower.includes('มะนาว') || nameLower.includes('กะหล่ำ') || nameLower.includes('กะเพรา') || nameLower.includes('พริก') || nameLower.includes('กระเทียม') || nameLower.includes('หอม')) {
        computedCategory = 'ผักและผลไม้';
      } else if (skuLower.includes('-hl-') || skuLower.includes('-sn-') || nameLower.includes('น้ำปลา') || nameLower.includes('ซอส') || nameLower.includes('ซีอิ๊ว') || nameLower.includes('น้ำลาย') || nameLower.includes('น้ำตาล') || nameLower.includes('เกลือ') || nameLower.includes('น้ำมะนาว')) {
        computedCategory = 'เครื่องปรุงรส';
      } else if (skuLower.includes('-mt-') || nameLower.includes('หมู') || nameLower.includes('ไก่') || nameLower.includes('ริบอาย') || nameLower.includes('เนื้อ') || nameLower.includes('ปลา')) {
        computedCategory = 'เนื้อสัตว์';
      } else if (nameLower.includes('นำเข้า') || nameLower.includes('พรีเมียม') || skuLower.includes('-im-')) {
        computedCategory = 'วัตถุดิบนำเข้า';
      }

      return {
        ...item,
        supplierId: supplier.id,
        supplierName: supplier.name,
        supplierMinOrder: supplier.minOrder || 0,
        category: computedCategory,
      };
    })
  );

  // 2. Filter and search logic
  const filteredItems = allSuppliedItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
    const matchesSupplier = selectedSupplierId === 'ALL' || item.supplierId === selectedSupplierId;
    return matchesSearch && matchesCategory && matchesSupplier;
  });

  // 3. Calculate Cart Totals by Supplier to display beautiful minimum order warning progress bars
  const cartTotalsBySupplier = suppliers.reduce((acc, supplier) => {
    // Find all cart items for this supplier
    const supplierCartItems = cart.filter(c => c.supplier === supplier.name);
    const total = supplierCartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    acc[supplier.name] = {
      total,
      minOrder: supplier.minOrder || 0,
      isValid: total >= (supplier.minOrder || 0),
      deficit: Math.max(0, (supplier.minOrder || 0) - total)
    };
    return acc;
  }, {} as Record<string, { total: number; minOrder: number; isValid: boolean; deficit: number }>);

  // Helper to adjust quantity in our local state
  const handleQtyChange = (key: string, value: number) => {
    const safeValue = Math.max(1, value);
    setQuantities(prev => ({
      ...prev,
      [key]: safeValue
    }));
  };

  // 4. Handle adding item to cart
  const handleAddToCart = (item: typeof allSuppliedItems[0]) => {
    const key = `${item.supplierId}::${item.sku}`;
    const qty = quantities[key] || 1;

    addToCart([{
      sku: item.sku,
      name: item.name,
      price: item.price,
      qtyNeeded: qty,
      supplier: item.supplierName,
      unit: item.unit
    }]);

    // Reset local qty to 1
    setQuantities(prev => ({
      ...prev,
      [key]: 1
    }));

    showAlert(
      `เพิ่ม "${item.name}" จำนวน ${qty} ${item.unit} จากคู่ค้า "${item.supplierName}" เข้าร่างบิลสั่งซื้อเรียบร้อยแล้ว!`, 
      'SUCCESS // สั่งสินค้าสำเร็จ'
    );
  };

  return (
    <div className="space-y-6 text-left">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight uppercase font-mono">
            CONSOLIDATED PURCHASING // <span className="text-[#FF3E00]">ระบบจัดซื้อสินค้ารวม</span>
          </h2>
          <p className="text-xs text-neutral-500 font-mono">
            ค้นหาวัตถุดิบจากแคตตาล็อกรวมของทุกซัพพลายเออร์ วางแผนการสั่งซื้อ และเปรียบเทียบราคาในหน้าเดียว
          </p>
        </div>

        {cart.length > 0 && (
          <button
            onClick={() => setActiveTab('checkout')}
            className="w-full md:w-auto px-4 py-2.5 bg-[#FF3E00] hover:bg-[#E03600] text-white text-xs font-mono font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-[#FF3E00]/10 border border-transparent"
          >
            <ShoppingCart className="w-4 h-4" />
            GO TO DRAFT BILL ({cart.length} รายการ) // ดูใบร่างสั่งซื้อ
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Supplier Minimum Order Tracker Board */}
      <div className="bg-[#0D0D0D] border border-white/5 p-5">
        <h3 className="text-xs font-bold tracking-tight uppercase font-mono text-neutral-400 mb-3 flex items-center gap-2">
          <Store className="w-4 h-4 text-[#FF3E00]" />
          SUPPLIER MINIMUM ORDER MONITOR // ติดตามความก้าวหน้ายอดซื้อขั้นต่ำ
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {suppliers.map(sup => {
            const data = cartTotalsBySupplier[sup.name] || { total: 0, minOrder: sup.minOrder || 0, isValid: true, deficit: 0 };
            const percent = data.minOrder > 0 ? Math.min(100, (data.total / data.minOrder) * 100) : 100;

            return (
              <div key={sup.id} className="bg-black/40 border border-white/5 p-3.5 space-y-2">
                <div className="flex justify-between items-start">
                  <div className="text-left">
                    <p className="text-xs font-bold text-white font-sans truncate max-w-[180px]" title={sup.name}>
                      {sup.name}
                    </p>
                    <p className="text-[9px] text-neutral-500 font-mono mt-0.5">
                      เกณฑ์ขั้นต่ำ: ฿{Number(sup.minOrder).toLocaleString()}
                    </p>
                  </div>
                  
                  {data.total === 0 ? (
                    <span className="text-[9px] font-mono text-neutral-600 bg-neutral-900 px-1.5 py-0.5 border border-white/5">
                      ยังไม่มีสั่งซื้อ
                    </span>
                  ) : data.isValid ? (
                    <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-emerald-500 font-mono bg-emerald-950/20 px-1.5 py-0.5 border border-emerald-900/30">
                      <Check className="w-2.5 h-2.5 shrink-0" /> ถึงเกณฑ์
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-rose-500 font-mono bg-rose-950/20 px-1.5 py-0.5 border border-rose-900/30">
                      <AlertTriangle className="w-2.5 h-2.5 shrink-0" /> ขาด ฿{data.deficit}
                    </span>
                  )}
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="w-full bg-neutral-900 h-1.5 border border-white/5 overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-350 ${data.total === 0 ? 'bg-neutral-800' : data.isValid ? 'bg-emerald-500' : 'bg-rose-500'}`}
                      style={{ width: `${percent}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-[9px] font-mono text-neutral-400">
                    <span>ยอดจัดร่าง: ฿{data.total.toLocaleString()}</span>
                    <span>{Math.round(percent)}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {/* Search input */}
        <div className="relative md:col-span-2">
          <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="ค้นหาวัตถุดิบตามรหัส SKU หรือชื่อสินค้า..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-10 pl-10 pr-4 bg-[#0D0D0D] border border-white/5 text-white font-mono text-xs focus:outline-hidden focus:border-[#FF3E00]"
          />
        </div>

        {/* Category select */}
        <div className="relative">
          <Filter className="w-4 h-4 text-neutral-500 absolute left-3 top-3" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full h-10 pl-10 pr-4 bg-[#0D0D0D] border border-white/5 text-white font-mono text-xs focus:outline-hidden focus:border-[#FF3E00] cursor-pointer appearance-none"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>
                หมวดหมู่: {cat === 'ALL' ? 'ทั้งหมด (All)' : cat}
              </option>
            ))}
          </select>
        </div>

        {/* Supplier select */}
        <div className="relative">
          <Store className="w-4 h-4 text-neutral-500 absolute left-3 top-3" />
          <select
            value={selectedSupplierId}
            onChange={(e) => setSelectedSupplierId(e.target.value)}
            className="w-full h-10 pl-10 pr-4 bg-[#0D0D0D] border border-white/5 text-white font-mono text-xs focus:outline-hidden focus:border-[#FF3E00] cursor-pointer appearance-none"
          >
            <option value="ALL">ซัพพลายเออร์: ทั้งหมด (All)</option>
            {suppliers.map(sup => (
              <option key={sup.id} value={sup.id}>
                {sup.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Product Catalog Listing */}
      <div className="bg-[#0D0D0D] border border-white/5 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[750px]">
          <thead>
            <tr className="border-b border-white/10 bg-[#070707] text-[9px] font-black uppercase tracking-widest text-neutral-400 font-mono">
              <th className="py-3 px-4 w-[130px]">รหัสสินค้า (SKU)</th>
              <th className="py-3 px-4">รายการวัตถุดิบ (Product)</th>
              <th className="py-3 px-4 w-[120px]">หมวดหมู่</th>
              <th className="py-3 px-4 w-[130px]">ราคา / หน่วย</th>
              <th className="py-3 px-4 w-[200px]">ซัพพลายเออร์ผู้จัดส่ง</th>
              <th className="py-3 px-4 text-right w-[180px]">ระบุจำนวนสั่งซื้อ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-xs">
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-neutral-600 font-mono">
                  ไม่พบรายการวัตถุดิบตามเงื่อนไขการค้นหาในแคตตาล็อกคู่ค้า
                </td>
              </tr>
            ) : (
              filteredItems.map(item => {
                const key = `${item.supplierId}::${item.sku}`;
                const currentQty = quantities[key] || 1;

                return (
                  <tr key={key} className="hover:bg-white/[0.01] transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-neutral-400">{item.sku}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white text-left">{item.name}</div>
                      <div className="text-[9px] text-neutral-500 font-mono mt-0.5">
                        ขนาดจัดส่งอ้างอิง: {item.quantity} {item.unit} / แพ็ค
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-neutral-900 border border-white/5 text-[9px] text-neutral-400 font-mono">
                        <Tag className="w-2.5 h-2.5 text-neutral-500" />
                        {item.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-white">
                      ฿{Number(item.price).toFixed(2)} <span className="text-[10px] text-neutral-500 font-normal">/ {item.unit}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 text-neutral-300">
                        <Store className="w-3.5 h-3.5 text-[#FF3E00] shrink-0" />
                        <span className="font-bold text-neutral-200">{item.supplierName}</span>
                      </div>
                      <div className="text-[9px] text-neutral-500 font-mono mt-0.5">
                        ขั้นต่ำร้าน: ฿{(item.supplierMinOrder).toLocaleString()}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Quantity Counter Selector */}
                        <div className="flex items-center">
                          <button
                            onClick={() => handleQtyChange(key, currentQty - 1)}
                            className="p-1 h-7 w-7 border border-white/10 hover:border-[#FF3E00]/50 text-neutral-400 hover:text-white transition-all hover:bg-neutral-950 cursor-pointer flex items-center justify-center"
                            title="ลดทีละ 1"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          
                          <input 
                            type="number" 
                            min={1}
                            value={currentQty}
                            onChange={(e) => handleQtyChange(key, parseInt(e.target.value) || 1)}
                            className="w-10 text-center bg-[#050505] border-y border-white/10 text-white font-mono font-black h-7 focus:outline-hidden focus:border-[#FF3E00] text-xs [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          />

                          <button
                            onClick={() => handleQtyChange(key, currentQty + 1)}
                            className="p-1 h-7 w-7 border border-white/10 hover:border-[#FF3E00]/50 text-neutral-400 hover:text-white transition-all hover:bg-neutral-950 cursor-pointer flex items-center justify-center"
                            title="เพิ่มทีละ 1"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Order button */}
                        <button
                          onClick={() => handleAddToCart(item)}
                          className="px-3 h-7 bg-[#FF3E00] hover:bg-[#E03600] text-white text-[10px] font-mono font-bold flex items-center gap-1 transition-all cursor-pointer"
                        >
                          <ShoppingCart className="w-3 h-3" />
                          ADD // สั่ง
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
