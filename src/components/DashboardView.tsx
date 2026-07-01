import React from 'react';
import { useAppState } from './AppStateContext';
import { 
  Users, 
  FileText, 
  Plus, 
  ArrowRight,
  Package,
  Activity,
  ShoppingCart,
  Store
} from 'lucide-react';

export const DashboardView: React.FC = () => {
  const { suppliers, orders, cart, setActiveTab } = useAppState();

  // Calculate master catalog size across all registered suppliers
  const totalCatalogItems = suppliers.reduce((acc, sup) => acc + sup.items.length, 0);
  
  // Calculate active draft cart metrics
  const cartTotalValue = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const activeSuppliersCount = suppliers.length;
  const activeOrders = orders.filter(o => o.status === 'pending');

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight uppercase font-mono">
            HUB OVERVIEW // <span className="text-[#FF3E00]">ศูนย์ภาพรวมระบบจัดซื้อ</span>
          </h2>
          <p className="text-xs text-neutral-500 font-mono">
            บริหารจัดการแคตตาล็อกซัพพลายเออร์ วางแผนจัดส่งใบสั่งซื้อพรีเมียม และประวัติรับของเข้าคลังแบบเบ็ดเสร็จ
          </p>
        </div>

        <button
          onClick={() => setActiveTab('inventory')}
          className="w-full md:w-auto px-4 py-2.5 bg-[#FF3E00] hover:bg-[#E03600] text-white text-xs font-mono font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-[#FF3E00]/10 border border-transparent"
        >
          <Plus className="w-4 h-4" />
          START NEW PURCHASING ORDER // เริ่มจัดสั่งสินค้าด่วน
        </button>
      </div>

      {/* Grid Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-[#0D0D0D] border border-white/5 p-4 flex flex-col justify-between hover:border-white/10 transition-colors">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-black tracking-widest text-neutral-500 font-mono uppercase">
              Total Catalog Items // แคตตาล็อกรวม
            </span>
            <Package className="w-4 h-4 text-neutral-600" />
          </div>
          <div className="mt-4 text-left">
            <h3 className="text-3xl font-black font-mono tracking-tight text-white">
              {totalCatalogItems}
            </h3>
            <p className="text-[9px] text-neutral-500 font-mono mt-0.5">
              วัตถุดิบทั้งหมดที่มีให้สั่งซื้อในระบบ
            </p>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-[#0D0D0D] border border-white/5 p-4 flex flex-col justify-between hover:border-white/10 transition-colors">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-black tracking-widest text-white font-mono uppercase">
              Draft Cart Value // ยอดร่างใบสั่งซื้อ
            </span>
            <ShoppingCart className="w-4 h-4 text-[#FF3E00]" />
          </div>
          <div className="mt-4 text-left">
            <h3 className="text-3xl font-black font-mono tracking-tight text-[#FF3E00]">
              ฿{cartTotalValue.toLocaleString()}
            </h3>
            <p className="text-[9px] text-neutral-500 font-mono mt-0.5">
              ยอดสินค้ารวมในร่างตะกร้าสั่งซื้อขณะนี้
            </p>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-[#0D0D0D] border border-white/5 p-4 flex flex-col justify-between hover:border-white/10 transition-colors">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-black tracking-widest text-neutral-500 font-mono uppercase">
              Registered Suppliers // ซัพพลายเออร์
            </span>
            <Users className="w-4 h-4 text-neutral-600" />
          </div>
          <div className="mt-4 text-left">
            <h3 className="text-3xl font-black font-mono tracking-tight text-white">
              {activeSuppliersCount}
            </h3>
            <p className="text-[9px] text-neutral-500 font-mono mt-0.5">
              คู่ค้าผู้ร่วมจัดส่งสินค้าในระบบ
            </p>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-[#0D0D0D] border border-white/5 p-4 flex flex-col justify-between hover:border-white/10 transition-colors">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-black tracking-widest text-emerald-400 font-mono uppercase">
              Active Orders // ใบสั่งคงค้าง
            </span>
            <FileText className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-4 text-left">
            <h3 className="text-3xl font-black font-mono tracking-tight text-emerald-500">
              {activeOrders.length}
            </h3>
            <p className="text-[9px] text-neutral-500 font-mono mt-0.5">
              บิลจัดสั่งที่กำลังเดินทางและรอตรวจรับ
            </p>
          </div>
        </div>
      </div>

      {/* Main Layout Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Partner Supplier Catalogs Overview */}
        <div className="lg:col-span-2 space-y-6">
          {/* Supplier Catalog List */}
          <div className="bg-[#0D0D0D] border border-white/5 p-5 text-left">
            <div className="flex justify-between items-center pb-3 border-b border-white/5 mb-4">
              <h3 className="text-xs font-bold tracking-tight uppercase font-mono flex items-center gap-1.5">
                <Store className="w-4 h-4 text-[#FF3E00]" />
                PARTNER SUPPLIER CATALOGS // รายชื่อแคตตาล็อกร้านค้าพาร์ทเนอร์
              </h3>
              <span className="bg-emerald-950/40 text-emerald-400 font-mono text-[9px] font-black px-2 py-0.5 border border-emerald-900/40">
                พร้อมทำรายการสั่งซื้อ
              </span>
            </div>

            <div className="divide-y divide-white/5">
              {suppliers.map(sup => {
                // Count items in this supplier
                const itemCount = sup.items.length;
                return (
                  <div key={sup.id} className="py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-white/[0.01] transition-colors -mx-2 px-2">
                    <div className="text-left space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-[#FF3E00]"></span>
                        <h4 className="text-xs font-bold text-white uppercase font-sans">{sup.name}</h4>
                      </div>
                      <p className="text-[10px] text-neutral-400 font-mono">
                        ติดต่อ: {sup.contact} • โทรศัพท์: {sup.phone}
                      </p>
                      <div className="flex gap-2 text-[9px] text-neutral-500 font-mono mt-1">
                        <span className="bg-neutral-900 px-1.5 py-0.5 border border-white/5">สินค้า: {itemCount} รายการ</span>
                        <span className="bg-neutral-900 px-1.5 py-0.5 border border-white/5 text-[#FF3E00]">สั่งขั้นต่ำ: ฿{sup.minOrder?.toLocaleString() || 'ไม่จำกัด'}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => setActiveTab('inventory')}
                      className="px-3 py-1.5 bg-[#121212] hover:bg-[#FF3E00] text-neutral-400 hover:text-white text-[10px] font-mono font-bold transition-all cursor-pointer border border-white/10 hover:border-transparent flex items-center gap-1.5 shrink-0 self-end sm:self-auto"
                    >
                      BROWSE CATALOG // ไปสั่งสินค้า <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Supplier Minimum Enforcements Overview */}
          <div className="bg-[#0D0D0D] border border-white/5 p-5">
            <div className="pb-3 border-b border-white/5 mb-4">
              <h3 className="text-xs font-bold tracking-tight uppercase font-mono flex items-center gap-1.5 text-neutral-300">
                <Activity className="w-4 h-4 text-[#FF3E00]" />
                PURCHASING COMPLIANCE SYSTEM // เงื่อนไขและมาตรฐานการสั่งซื้อ
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
              <div className="p-3 bg-[#050505] border border-white/5">
                <h4 className="text-[10px] font-bold text-[#FF3E00] font-mono">01 / DIRECT PURCHASE</h4>
                <p className="text-[9px] text-neutral-500 leading-relaxed font-sans mt-1">
                  สั่งสินค้าตรงจากแคตตาล็อกรวม ระบบจะแยกบิลจัดทำใบ PO รายคู่ค้าให้โดยอัตโนมัติเมื่อตรวจสอบครบถ้วน
                </p>
              </div>

              <div className="p-3 bg-[#050505] border border-white/5">
                <h4 className="text-[10px] font-bold text-[#FF3E00] font-mono">02 / MINIMUM ORDER</h4>
                <p className="text-[9px] text-neutral-500 leading-relaxed font-sans mt-1">
                  กรุณาสั่งซื้อให้มียอดรวมอย่างน้อยตามเกณฑ์ขั้นต่ำของแต่ละคู่ค้า เพื่อความถูกต้องในการออกบิล
                </p>
              </div>

              <div className="p-3 bg-[#050505] border border-white/5">
                <h4 className="text-[10px] font-bold text-[#FF3E00] font-mono">03 / RECEIVE & CONFIRM</h4>
                <p className="text-[9px] text-neutral-500 leading-relaxed font-sans mt-1">
                  เมื่อสินค้าส่งถึงร้าน ทีมงานเชฟหรือผู้จัดการจะทำการสแกนตรวจสอบของและลงชื่อผู้รับสินค้าเข้าจริง
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Recent orders tracking list */}
        <div className="space-y-6">
          <div className="bg-[#0D0D0D] border border-white/5 p-5 flex flex-col h-full justify-between">
            <div>
              <div className="flex justify-between items-center pb-3 border-b border-white/5 mb-4">
                <h3 className="text-xs font-bold tracking-tight uppercase font-mono flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-neutral-400" />
                  RECENT PURCHASE ORDERS // บิลสั่งซื้อล่าสุด
                </h3>
              </div>

              {orders.length === 0 ? (
                <div className="py-12 text-center text-neutral-600 font-mono text-xs">
                  ยังไม่มีประวัติจัดซื้อในระบบ
                </div>
              ) : (
                <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1">
                  {orders.slice(0, 5).map(o => (
                    <div 
                      key={o.id} 
                      onClick={() => setActiveTab('orders')}
                      className="p-3 bg-[#050505] border border-white/5 hover:border-[#FF3E00]/30 cursor-pointer transition-colors text-left"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-mono font-bold text-white shrink-0">{o.id}</span>
                        <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 tracking-wider uppercase shrink-0 ${
                          o.status === 'received' 
                            ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/40' 
                            : o.status === 'cancelled'
                            ? 'bg-neutral-900 text-neutral-500 border border-white/5'
                            : 'bg-[#FF3E00]/10 text-[#FF3E00] border border-[#FF3E00]/20 animate-pulse'
                        }`}>
                          {o.status === 'received' ? '✓ รับของแล้ว' : o.status === 'cancelled' ? '✕ ยกเลิก' : '● รอตรวจรับ'}
                        </span>
                      </div>

                      <div className="flex justify-between items-end mt-3">
                        <div>
                          <p className="text-[9px] text-neutral-500 font-mono">
                            {new Date(o.createdAt).toLocaleDateString('th-TH')} {new Date(o.createdAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                          <p className="text-[10px] text-neutral-400 font-mono mt-0.5">
                            ผู้ทำรายการ: {o.customerName.split(' ')[0]}
                          </p>
                        </div>
                        <span className="text-[11px] font-black font-mono text-[#FF3E00]">
                          ฿{o.grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setActiveTab('orders')}
              className="w-full mt-4 h-9 bg-neutral-950 hover:bg-neutral-900 border border-white/10 text-neutral-400 hover:text-white text-[10px] font-mono font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              VIEW ALL PURCHASE RECORDS // ดูรายการทั้งหมด
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
