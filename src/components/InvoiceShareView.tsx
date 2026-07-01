import React, { useState } from 'react';
import { useAppState } from './AppStateContext';
import { 
  FileText, 
  CheckCircle2, 
  XCircle, 
  Share2, 
  User, 
  MapPin, 
  Calendar, 
  ClipboardCheck,
  Award
} from 'lucide-react';

export const InvoiceShareView: React.FC = () => {
  const { 
    orders, 
    confirmReceiveOrder, 
    cancelOrder, 
    teamMembers, 
    currentUserId, 
    showConfirm
  } = useAppState();
  
  const [activeOrderId, setActiveOrderId] = useState<string | null>(orders[0]?.id || null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeUser = teamMembers.find(t => t.id === currentUserId) || teamMembers[0];
  const activeOrder = orders.find(o => o.id === activeOrderId) || orders[0];

  const handleShareLink = (id: string) => {
    const url = `${window.location.origin}/share/order/${id}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2500);
    }).catch(err => {
      console.error('Failed to copy text: ', err);
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column - List of Completed and Pending POs */}
      <div className="space-y-4 text-left">
        <div className="bg-[#0D0D0D] border border-white/5 p-4 flex flex-col h-full">
          <div className="pb-3 border-b border-white/10 mb-4">
            <h3 className="text-xs font-bold tracking-tight uppercase font-mono flex items-center gap-1.5 text-neutral-300">
              <FileText className="w-4 h-4 text-[#FF3E00]" />
              PURCHASE ORDER REGISTERS // สมุดลงทะเบียนจัดซื้อ
            </h3>
          </div>

          <div className="space-y-2 overflow-y-auto max-h-[550px]">
            {orders.length === 0 ? (
              <div className="py-8 text-center text-neutral-600 font-mono text-xs">
                ไม่มีข้อมูลเอกสารจัดซื้อในขณะนี้
              </div>
            ) : (
              orders.map(o => (
                <div
                  key={o.id}
                  onClick={() => setActiveOrderId(o.id)}
                  className={`p-3.5 border text-left cursor-pointer transition-all ${
                    activeOrderId === o.id 
                      ? 'border-[#FF3E00] bg-[#FF3E00]/5' 
                      : 'border-white/5 bg-[#050505] hover:border-white/10'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-xs font-mono font-bold text-white shrink-0">{o.id}</span>
                    <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 tracking-wider uppercase shrink-0 ${
                      o.status === 'received' 
                        ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/40' 
                        : o.status === 'cancelled'
                        ? 'bg-neutral-900 text-neutral-500 border border-white/5'
                        : 'bg-[#FF3E00]/10 text-[#FF3E00] border border-[#FF3E00]/20 animate-pulse'
                    }`}>
                      {o.status === 'received' ? '✓ รับคลังแล้ว' : o.status === 'cancelled' ? '✕ ยกเลิก' : '● รอตรวจรับ'}
                    </span>
                  </div>

                  <div className="flex justify-between items-end mt-4">
                    <div>
                      <p className="text-[9px] text-neutral-500 font-mono">
                        {new Date(o.createdAt).toLocaleDateString('th-TH')} {new Date(o.createdAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      <p className="text-[10px] text-neutral-400 font-mono mt-0.5 truncate max-w-[120px]">
                        คู่ค้า: {o.items[0]?.supplier || 'ทั่วไป'} {o.items.length > 1 ? `และคนอื่นๆ...` : ''}
                      </p>
                    </div>
                    <span className="text-xs font-black font-mono text-white">
                      ฿{o.grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Center & Right Column - PO detail View & Receiving Goods */}
      <div className="lg:col-span-2 text-left">
        {activeOrder ? (
          <div className="space-y-6">
            {/* Status actions / Quick links */}
            <div className="bg-[#0D0D0D] border border-white/5 p-5">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="text-left">
                  <span className="text-[9px] font-black tracking-widest text-neutral-500 font-mono uppercase">
                    ACTIVE PO SPECIFICATION // รายละเอียดข้อมูลเอกสารจัดสั่ง
                  </span>
                  <h3 className="text-base font-mono font-bold text-white mt-1.5">{activeOrder.id}</h3>
                </div>

                <div className="flex items-center gap-1.5 self-stretch md:self-auto justify-between md:justify-end">
                  {/* Share link button */}
                  <button
                    onClick={() => handleShareLink(activeOrder.id)}
                    className="px-3.5 h-8 border border-white/10 hover:border-[#FF3E00]/50 bg-neutral-950 text-[10px] text-neutral-400 hover:text-white font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all shrink-0"
                  >
                    {copiedId === activeOrder.id ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> COPIED // คัดลอกสำเร็จ!
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5" /> SHARE PO // แชร์ลิงก์
                      </>
                    )}
                  </button>

                  {/* Cancel PO button if pending */}
                  {activeOrder.status === 'pending' && (
                    <button
                      onClick={() => {
                        showConfirm(
                          'คุณต้องการยกเลิกบิลจัดสั่งซื้อนี้ถาวร ใช่หรือไม่?',
                          () => cancelOrder(activeOrder.id)
                        );
                      }}
                      className="px-3 h-8 border border-white/10 hover:border-rose-800 bg-neutral-950 hover:bg-rose-950/20 text-[10px] text-neutral-500 hover:text-rose-400 font-mono font-bold flex items-center justify-center gap-1 cursor-pointer transition-all"
                    >
                      <XCircle className="w-3.5 h-3.5" /> VOID PO // ยกเลิกบิล
                    </button>
                  )}
                </div>
              </div>

              {/* Secure receive goods action widget for chefs */}
              {activeOrder.status === 'pending' && (
                <div className="mt-5 p-4 border border-[#FF3E00]/30 bg-[#FF3E00]/5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="text-left space-y-0.5">
                    <p className="text-xs font-bold text-white flex items-center gap-1.5">
                      <ClipboardCheck className="w-4 h-4 text-[#FF3E00]" />
                      WAITING FOR CHEF'S GOODS AUDIT // รอรับวัตถุดิบเข้าคลัง
                    </p>
                    <p className="text-[10px] text-neutral-400">
                      เมื่อของจัดส่งมาถึงครัวหลัก กรุณาคลิกปุ่มเพื่อบันทึกวัตถุดิบลงในฐานระบบสต็อกอัตโนมัติ
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      showConfirm(
                        `✓ ยืนยันว่าตรวจสอบของเสร็จสิ้นและต้องการนำรายการเข้าคลังจริง โดยผู้เซ็นรับคือ: "${activeUser?.name || 'พนักงาน'}"`,
                        () => confirmReceiveOrder(activeOrder.id)
                      );
                    }}
                    className="w-full md:w-auto px-4 py-2 bg-[#FF3E00] hover:bg-[#E03600] text-white text-[10px] font-mono font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                  >
                    ✓ CONFIRM & RECEIVE GOODS // บันทึกรับเข้าคลัง
                  </button>
                </div>
              )}
            </div>

            {/* Document layout */}
            <div className="bg-[#0D0D0D] border border-white/5 p-6 space-y-6 text-left relative overflow-hidden">
              {/* Seal Background Accent for Received orders */}
              {activeOrder.status === 'received' && (
                <div className="absolute right-6 top-6 border-2 border-emerald-500/30 text-emerald-500/30 font-mono font-black text-[10px] uppercase tracking-widest px-4 py-1.5 flex items-center gap-1 rotate-12 select-none">
                  <Award className="w-4 h-4" /> COMPLETED // เซ็นรับแล้ว
                </div>
              )}

              {/* Invoice header */}
              <div className="flex flex-col md:flex-row justify-between pb-5 border-b border-white/10 gap-4">
                <div className="space-y-1.5">
                  <h4 className="text-sm font-black font-mono tracking-tight uppercase">PREMIO RESTO GROUP</h4>
                  <p className="text-[10px] text-neutral-400 font-mono">
                    120/4 สุขุมวิท 24 แขวงคลองเตย เขตคลองเตย กรุงเทพฯ 10110
                  </p>
                  <p className="text-[10px] text-neutral-500 font-mono">เลขประจำตัวผู้เสียภาษี: 0-1055-66000-12-4</p>
                </div>

                <div className="text-left md:text-right space-y-1 font-mono text-[10px]">
                  <p className="text-white font-bold text-xs uppercase text-[#FF3E00]">PURCHASE ORDER INVOICE</p>
                  <p className="text-neutral-400">เลขเอกสาร: {activeOrder.id}</p>
                  <p className="text-neutral-400">
                    วันที่สร้าง: {new Date(activeOrder.createdAt).toLocaleDateString('th-TH')}
                  </p>
                  {activeOrder.receivedAt && (
                    <p className="text-emerald-400 font-bold">
                      วันที่เซ็นรับ: {new Date(activeOrder.receivedAt).toLocaleDateString('th-TH')} {new Date(activeOrder.receivedAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  )}
                </div>
              </div>

              {/* Parties Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* Ship to */}
                <div className="p-3 bg-[#050505] border border-white/5 space-y-2">
                  <p className="text-[9px] font-bold text-neutral-500 font-mono uppercase tracking-widest flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#FF3E00]" /> SHIP TO // ผู้ลงนามจัดส่งปลายทาง
                  </p>
                  <div>
                    <p className="font-bold text-white">{activeOrder.customerName}</p>
                    <p className="text-neutral-400 font-mono text-[11px]">โทร: {activeOrder.phone}</p>
                    {activeOrder.address && (
                      <p className="text-neutral-500 text-[10px] font-mono mt-1 flex items-start gap-1">
                        <MapPin className="w-3 h-3 shrink-0 mt-0.5" />
                        {activeOrder.address}
                      </p>
                    )}
                  </div>
                </div>

                {/* Audit details / Status stamps */}
                <div className="p-3 bg-[#050505] border border-white/5 space-y-2">
                  <p className="text-[9px] font-bold text-neutral-500 font-mono uppercase tracking-widest flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-neutral-400" /> STATUS & SECURITY // สถานะ & ตรวจสอบ
                  </p>
                  <div className="space-y-1 font-mono text-[11px]">
                    <p className="text-neutral-400">
                      สถานะใบสำคัญ: <span className={`font-bold ${
                        activeOrder.status === 'received' ? 'text-emerald-400' : activeOrder.status === 'cancelled' ? 'text-neutral-500' : 'text-[#FF3E00]'
                      }`}>
                        {activeOrder.status === 'received' ? 'รับของแล้ว' : activeOrder.status === 'cancelled' ? 'ยกเลิกแล้ว' : 'อยู่ระหว่างดำเนินการ'}
                      </span>
                    </p>
                    {activeOrder.status === 'received' && (
                      <p className="text-neutral-400">
                        ผู้ตรวจเซ็นรับ: <span className="text-white font-bold">{activeOrder.signatureName}</span>
                      </p>
                    )}
                    <p className="text-neutral-500 text-[10px] leading-relaxed">
                      * เอกสารจัดซื้อดิจิทัล ปลอดภัย และบันทึกประวัติความเคลื่อนไหวลงฐานเซิร์ฟเวอร์เรียบร้อย
                    </p>
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div className="border border-white/5">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 bg-[#050505] text-[8px] font-black uppercase tracking-widest text-neutral-500 font-mono">
                      <th className="py-2 px-3">ซัพพลายเออร์ (Supplier)</th>
                      <th className="py-2 px-3">รหัส SKU</th>
                      <th className="py-2 px-3">วัตถุดิบสั่ง (Description)</th>
                      <th className="py-2 px-3 text-right">ราคาหน่วย</th>
                      <th className="py-2 px-3 text-center">จำนวนที่สั่ง</th>
                      <th className="py-2 px-3 text-right">ยอดรวมย่อย</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-[11px] font-mono">
                    {activeOrder.items.map(item => (
                      <tr key={item.id} className="hover:bg-white/[0.01]">
                        <td className="py-2.5 px-3 font-sans font-medium text-neutral-400">{item.supplier}</td>
                        <td className="py-2.5 px-3 text-neutral-500">{item.sku}</td>
                        <td className="py-2.5 px-3 font-sans text-white">{item.name}</td>
                        <td className="py-2.5 px-3 text-right text-neutral-400">฿{item.price.toFixed(2)}</td>
                        <td className="py-2.5 px-3 text-center text-white">{item.quantity} {item.unit}</td>
                        <td className="py-2.5 px-3 text-right text-white font-bold">฿{(item.price * item.quantity).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Billing totals section */}
              <div className="flex justify-end pt-2">
                <div className="w-full max-w-xs space-y-2 text-xs font-mono">
                  <div className="flex justify-between text-neutral-500">
                    <span>ราคารวมวัตถุดิบหลัก:</span>
                    <span>฿{activeOrder.subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between text-neutral-500">
                    <span>ค่าขนส่งและบริการ:</span>
                    <span>{activeOrder.shippingCost === 0 ? 'ฟรี (Free)' : `฿${activeOrder.shippingCost.toFixed(2)}`}</span>
                  </div>
                  <div className="flex justify-between text-neutral-500">
                    <span>ภาษีมูลค่าเพิ่ม (VAT 7%):</span>
                    <span>฿{activeOrder.taxAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="h-px bg-white/10 my-1"></div>
                  <div className="flex justify-between text-white font-bold text-sm">
                    <span className="text-[#FF3E00]">ยอดสุทธิทั้งสิ้น:</span>
                    <span className="text-[#FF3E00]">฿{activeOrder.grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-64 border border-dashed border-white/10 flex items-center justify-center text-neutral-500 font-mono text-xs">
            ไม่มีเอกสารจัดซื้อใบสั่งใดๆ ถูกเลือกสรร
          </div>
        )}
      </div>
    </div>
  );
};
