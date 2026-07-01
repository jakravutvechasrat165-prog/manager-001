import React, { useState, useMemo } from 'react';
import { useAppState } from './AppStateContext';
import { 
  Trash2, 
  ShoppingCart, 
  Plus, 
  Minus, 
  AlertTriangle, 
  CheckCircle2, 
  Phone, 
  MapPin, 
  User,
  FileDown,
  Printer
} from 'lucide-react';

export const CheckoutView: React.FC = () => {
  const { 
    cart, 
    removeCartItem, 
    updateCartItemQty, 
    completeOrder, 
    suppliers,
    teamMembers,
    currentUserId,
    setActiveTab,
    showAlert
  } = useAppState();

  const activeUser = teamMembers.find(t => t.id === currentUserId) || teamMembers[0];

  // Delivery details form state
  const [fullName, setFullName] = useState(activeUser?.name || '');
  const [phone, setPhone] = useState(activeUser?.phone || '');
  const [address, setAddress] = useState('ร้านอาหารเพลินจิต สุขุมวิท 24 กรุงเทพฯ');
  const [customShipping, setCustomShipping] = useState<number | null>(null);

  // Group cart items by supplier
  const cartBySupplier = useMemo(() => {
    const groups: Record<string, typeof cart> = {};
    cart.forEach(item => {
      const supplierKey = item.supplier || 'ทั่วไป';
      if (!groups[supplierKey]) {
        groups[supplierKey] = [];
      }
      groups[supplierKey].push(item);
    });
    return groups;
  }, [cart]);

  // Calculate totals per supplier
  const supplierTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    cart.forEach(item => {
      const supplierKey = item.supplier || 'ทั่วไป';
      totals[supplierKey] = (totals[supplierKey] || 0) + item.price * item.quantity;
    });
    return totals;
  }, [cart]);

  // Check if any supplier fails the minimum order threshold
  const supplierValidation = useMemo(() => {
    const validations: Record<string, {
      isValid: boolean;
      minOrder: number;
      total: number;
      deficit: number;
    }> = {};

    Object.keys(cartBySupplier).forEach((supplierName) => {
      const total = supplierTotals[supplierName] || 0;
      
      // Look up supplier minimum order
      const supplierObj = suppliers.find(s => s.name === supplierName);
      const minOrder = supplierObj ? (supplierObj.minOrder ?? 0) : 0;
      const deficit = minOrder > total ? Number(minOrder) - Number(total) : 0;

      validations[supplierName] = {
        isValid: deficit <= 0,
        minOrder,
        total,
        deficit
      };
    });

    return validations;
  }, [cartBySupplier, supplierTotals, suppliers]);

  // Master checkout validation - is everything valid?
  const isCheckoutAllowed = useMemo(() => {
    if (cart.length === 0) return false;
    return Object.values(supplierValidation).every(v => v.isValid);
  }, [cart, supplierValidation]);

  // Overall sums
  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cart]);

  const shippingCost = customShipping !== null ? customShipping : (subtotal > 2000 ? 0 : 100);
  const taxAmount = Math.round(subtotal * 0.07 * 100) / 100;
  const grandTotal = subtotal + shippingCost + taxAmount;

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCheckoutAllowed) {
      showAlert('⚠️ ไม่สามารถจัดทำเอกสารได้ เนื่องจากมียอดซื้อซัพพลายเออร์บางเจ้าไม่ถึงเกณฑ์ขั้นต่ำ! กรุณาสั่งเพิ่ม', 'VALIDATION ERROR // ข้อผิดพลาด');
      return;
    }

    if (!fullName || !phone) {
      showAlert('กรุณากรอกชื่อและเบอร์โทรศัพท์ผู้ทำรายการ', 'REQUIRED FIELD // จำเป็น');
      return;
    }

    completeOrder({
      customerName: fullName,
      phone,
      address,
      shippingCost
    });
  };

  // Helper to quickly browse supplier catalog
  const handleBrowseSupplierCatalog = (supplierName: string) => {
    const matchedSup = suppliers.find(s => s.name === supplierName);
    if (matchedSup) {
      // Set active supplier view and switch tab
      // In a real app we would pass state, we can let user browse via the Suppliers tab
      showAlert(`กรุณาเลือกซื้อวัตถุดิบเพิ่มเติมจากคู่ค้า "${supplierName}" ในแถบ "ซัพพลายเออร์" เพื่อให้ครบยอดขั้นต่ำ`, 'CATALOG EXPLORE // สั่งเพิ่ม');
      setActiveTab('suppliers');
    }
  };

  const handleExportCSV = () => {
    if (cart.length === 0) {
      showAlert('ไม่มีสินค้าในตะกร้าสำหรับส่งออกข้อมูล', 'EXPORT FAILED // สั่งซื้อว่างเปล่า');
      return;
    }

    // CSV header with UTF-8 BOM so Thai characters render properly in Excel
    const BOM = '\uFEFF';
    let csvContent = 'ซัพพลายเออร์ (Supplier),รหัสสินค้า (SKU),รายการวัตถุดิบ (Product Name),จำนวน (Quantity),หน่วย (Unit),ราคาต่อหน่วย (Unit Price),ยอดรวม (Line Total)\n';

    cart.forEach(item => {
      const lineTotal = item.price * item.quantity;
      // Escape strings containing commas
      const escapedName = `"${item.name.replace(/"/g, '""')}"`;
      const escapedSupplier = `"${item.supplier.replace(/"/g, '""')}"`;
      csvContent += `${escapedSupplier},${item.sku},${escapedName},${item.quantity},${item.unit},${item.price},${lineTotal}\n`;
    });

    // Add summary rows at the bottom for accountant
    csvContent += `\n`;
    csvContent += `,,,,,ราคารวมดิบ (Subtotal),${subtotal}\n`;
    csvContent += `,,,,,ค่าขนส่ง (Shipping),${shippingCost}\n`;
    csvContent += `,,,,,ภาษีมูลค่าเพิ่ม (VAT 7%),${taxAmount}\n`;
    csvContent += `,,,,,ยอดรวมทั้งสิ้น (Grand Total),${grandTotal}\n`;

    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `purchase_draft_accounting_${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showAlert('ส่งออกข้อมูลไฟล์ CSV สำหรับฝ่ายบัญชีเรียบร้อยแล้ว!', 'SUCCESS // ส่งออก CSV สำเร็จ');
  };

  const handleExportPDF = () => {
    if (cart.length === 0) {
      showAlert('ไม่มีสินค้าในตะกร้าสำหรับออกใบเสนอซื้อ', 'EXPORT FAILED // สั่งซื้อว่างเปล่า');
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      showAlert('ไม่สามารถเปิดหน้าต่างพิมพ์ได้ กรุณาอนุญาตให้เบราว์เซอร์เปิดหน้าต่างป๊อปอัป (Pop-ups) สำหรับหน้านี้', 'BLOCKED POPUP // ป๊อปอัปถูกบล็อก');
      return;
    }

    // Format current date
    const todayStr = new Date().toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    // Generate table content grouped by supplier
    let supplierHtml = '';
    Object.entries(cartBySupplier).forEach(([supplierName, items]) => {
      let itemsRows = '';
      items.forEach((item, index) => {
        itemsRows += `
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 8px; text-align: center; font-family: monospace;">${index + 1}</td>
            <td style="padding: 8px; font-family: monospace;">${item.sku}</td>
            <td style="padding: 8px;">${item.name}</td>
            <td style="padding: 8px; text-align: right; font-family: monospace;">${item.quantity}</td>
            <td style="padding: 8px; text-align: center;">${item.unit}</td>
            <td style="padding: 8px; text-align: right; font-family: monospace;">฿${Number(item.price).toFixed(2)}</td>
            <td style="padding: 8px; text-align: right; font-family: monospace; font-weight: bold;">฿${Number(item.price * item.quantity).toFixed(2)}</td>
          </tr>
        `;
      });

      supplierHtml += `
        <div style="margin-bottom: 24px; break-inside: avoid;">
          <h3 style="font-size: 14px; margin-bottom: 8px; padding-bottom: 4px; border-bottom: 2px solid #334155; color: #1e293b; text-transform: uppercase; font-weight: bold;">
            ซัพพลายเออร์ (Supplier): ${supplierName}
          </h3>
          <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
            <thead>
              <tr style="background-color: #f1f5f9; border-bottom: 1px solid #cbd5e1; font-weight: bold;">
                <th style="padding: 8px; text-align: center; width: 5%;">#</th>
                <th style="padding: 8px; text-align: left; width: 15%;">รหัส SKU</th>
                <th style="padding: 8px; text-align: left; width: 45%;">รายการวัตถุดิบ</th>
                <th style="padding: 8px; text-align: right; width: 10%;">จำนวน</th>
                <th style="padding: 8px; text-align: center; width: 10%;">หน่วย</th>
                <th style="padding: 8px; text-align: right; width: 15%;">ราคา/หน่วย</th>
                <th style="padding: 8px; text-align: right; width: 15%;">ยอดรวม</th>
              </tr>
            </thead>
            <tbody>
              ${itemsRows}
            </tbody>
          </table>
        </div>
      `;
    });

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>ใบเสนอความต้องการจัดสั่งซื้อสินค้า - ${fullName || 'แบบร่าง'}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@400;500;700;800&family=JetBrains+Mono:wght@400;700&display=swap');
          body {
            font-family: 'Sarabun', sans-serif;
            color: #1e293b;
            margin: 0;
            padding: 40px;
            background-color: #ffffff;
            line-height: 1.5;
          }
          .header-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
          }
          .title {
            font-size: 20px;
            font-weight: 800;
            text-transform: uppercase;
            color: #0f172a;
            letter-spacing: -0.025em;
            margin: 0;
          }
          .subtitle {
            font-size: 12px;
            color: #ff3e00;
            font-weight: 700;
            margin-top: 4px;
            text-transform: uppercase;
          }
          .doc-info {
            text-align: right;
            font-size: 11px;
            color: #475569;
          }
          .divider {
            height: 1px;
            background-color: #e2e8f0;
            margin: 20px 0;
          }
          .meta-section {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 30px;
            font-size: 11px;
          }
          .meta-box {
            background-color: #f8fafc;
            border: 1px solid #f1f5f9;
            padding: 12px;
          }
          .meta-title {
            font-weight: 700;
            font-size: 10px;
            color: #64748b;
            text-transform: uppercase;
            margin-bottom: 6px;
          }
          .totals-table {
            width: 320px;
            margin-left: auto;
            border-collapse: collapse;
            font-size: 12px;
            margin-top: 20px;
            break-inside: avoid;
          }
          .totals-table td {
            padding: 6px 12px;
          }
          .grand-total {
            background-color: #0f172a;
            color: #ffffff;
            font-weight: bold;
          }
          .signatures {
            margin-top: 60px;
            display: grid;
            grid-template-columns: 1fr 1fr 1fr;
            gap: 30px;
            text-align: center;
            font-size: 11px;
            break-inside: avoid;
          }
          .sig-line {
            border-bottom: 1px solid #94a3b8;
            margin-bottom: 8px;
            height: 40px;
          }
          @media print {
            body {
              padding: 0;
            }
            .no-print {
              display: none;
            }
          }
        </style>
      </head>
      <body>
        <table class="header-table">
          <tr>
            <td>
              <h1 class="title">PURCHASE REQUISITION</h1>
              <div class="subtitle">ใบขออนุมัติสั่งซื้อวัตถุดิบสแตนดาร์ด</div>
            </td>
            <td class="doc-info">
              <div><strong>วันที่เอกสาร:</strong> ${todayStr}</div>
              <div><strong>สถานะเอกสาร:</strong> แบบร่างจัดเตรียม (Draft REQ)</div>
            </td>
          </tr>
        </table>

        <div class="meta-section">
          <div class="meta-box">
            <div class="meta-title">ข้อมูลผู้จัดทำจัดซื้อ (Purchasing Requester)</div>
            <div><strong>ชื่อผู้สั่งซื้อ:</strong> ${fullName || '-'}</div>
            <div><strong>เบอร์ติดต่อ:</strong> ${phone || '-'}</div>
          </div>
          <div class="meta-box">
            <div class="meta-title">สถานที่จัดส่งเป้าหมาย (Delivery Destination)</div>
            <div><strong>ครัวสาขาหลัก:</strong> ${address || '-'}</div>
          </div>
        </div>

        ${supplierHtml}

        <table class="totals-table">
          <tr>
            <td>รวมยอดราคารวมดิบ (Subtotal):</td>
            <td style="text-align: right; font-family: monospace;">฿${Number(subtotal).toFixed(2)}</td>
          </tr>
          <tr>
            <td>ค่าขนส่งกระจายสินค้า (Shipping):</td>
            <td style="text-align: right; font-family: monospace;">${shippingCost === 0 ? 'ฟรี (Free)' : `฿${Number(shippingCost).toFixed(2)}`}</td>
          </tr>
          <tr>
            <td>ภาษีมูลค่าเพิ่ม (VAT 7%):</td>
            <td style="text-align: right; font-family: monospace;">฿${Number(taxAmount).toFixed(2)}</td>
          </tr>
          <tr class="grand-total">
            <td style="padding: 10px 12px;">ยอดรวมทั้งสิ้น (GRAND TOTAL):</td>
            <td style="text-align: right; font-family: monospace; font-size: 14px; padding: 10px 12px;">฿${Number(grandTotal).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
          </tr>
        </table>

        <div class="signatures">
          <div>
            <div class="sig-line"></div>
            <div><strong>ผู้จัดเตรียมเอกสาร (Prepared By)</strong></div>
            <div style="color: #64748b; margin-top: 4px;">วันที่: _____/_____/_________</div>
          </div>
          <div>
            <div class="sig-line"></div>
            <div><strong>ผู้ตรวจสอบ / เชฟหัวหน้าครัว (Reviewed By)</strong></div>
            <div style="color: #64748b; margin-top: 4px;">วันที่: _____/_____/_________</div>
          </div>
          <div>
            <div class="sig-line"></div>
            <div><strong>ผู้อนุมัติสั่งจ่าย / ผู้จัดการร้าน (Approved By)</strong></div>
            <div style="color: #64748b; margin-top: 4px;">วันที่: _____/_____/_________</div>
          </div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 300);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight uppercase font-mono">
            PURCHASE CART // <span className="text-[#FF3E00]">ร่างรายการใบสั่งซื้อ</span>
          </h2>
          <p className="text-xs text-neutral-500 font-mono">
            จัดกลุ่มรายการแยกตามซัพพลายเออร์อัตโนมัติ พร้อมตรวจเช็คความสอดคล้องของยอดสั่งซื้อขั้นต่ำ
          </p>
        </div>

        {cart.length > 0 && (
          <div className="flex items-center gap-2 self-stretch sm:self-auto">
            <button
              onClick={handleExportCSV}
              className="flex-1 sm:flex-none h-9 px-3.5 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-white/10 text-[10px] font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              title="ส่งออกบัญชีเป็นไฟล์ CSV"
            >
              <FileDown className="w-3.5 h-3.5 text-emerald-500" />
              EXPORT CSV // ไฟล์บัญชี
            </button>
            <button
              onClick={handleExportPDF}
              className="flex-1 sm:flex-none h-9 px-3.5 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-white/10 text-[10px] font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              title="สั่งพิมพ์หรือพิมพ์เอกสารเป็น PDF"
            >
              <Printer className="w-3.5 h-3.5 text-sky-400" />
              EXPORT PDF // ใบเสนอซื้อ
            </button>
          </div>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="border border-dashed border-white/10 p-12 text-center flex flex-col items-center justify-center gap-4">
          <ShoppingCart className="w-12 h-12 text-neutral-600" />
          <div className="space-y-1">
            <h3 className="text-sm font-bold font-mono uppercase text-neutral-400">YOUR CART IS EMPTY // บิลสั่งซื้อยังว่างเปล่า</h3>
            <p className="text-xs text-neutral-500">
              กรุณาเลือกซื้อวัตถุดิบจากระบบสต็อกหรือสูตรอาหารเพื่อสร้างรายการสั่งซื้อพรีเมียม
            </p>
          </div>
          <button
            onClick={() => setActiveTab('inventory')}
            className="mt-2 px-4 h-9 bg-white text-black hover:bg-[#FF3E00] hover:text-white text-xs font-mono font-bold transition-all cursor-pointer"
          >
            BROWSE INVENTORY // ไปหน้าคลังวัตถุดิบ
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Cart Items Grouped by Supplier */}
          <div className="lg:col-span-2 space-y-6">
            {Object.entries(cartBySupplier).map(([supplierName, items]) => {
              const validation = supplierValidation[supplierName];
              const isSupplierValid = validation?.isValid ?? true;
              const minAmt = validation?.minOrder ?? 0;
              const totalAmt = validation?.total ?? 0;
              const deficitAmt = validation?.deficit ?? 0;

              return (
                <div 
                  key={supplierName} 
                  className={`bg-[#0D0D0D] border p-5 ${
                    isSupplierValid ? 'border-white/5' : 'border-rose-950/70 shadow-lg shadow-rose-950/5'
                  }`}
                >
                  {/* Supplier section header */}
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-3.5 border-b border-white/5 mb-4 gap-2">
                    <div className="text-left">
                      <h3 className="text-xs font-bold text-white uppercase font-mono tracking-tight flex items-center gap-1.5">
                        <span className="w-2 h-2 bg-[#FF3E00]"></span>
                        คู่ค้า: {supplierName}
                      </h3>
                      <p className="text-[10px] text-neutral-500 font-mono mt-0.5">
                        ยอดซื้อขั้นต่ำกำหนด: ฿{Number(minAmt).toLocaleString()}
                      </p>
                    </div>

                    <div className="text-right flex items-center gap-3 self-stretch md:self-auto justify-between md:justify-end">
                      <div className="text-right font-mono text-[11px]">
                        <span className="text-neutral-500">ยอดรวมขณะนี้: </span>
                        <span className={`font-black ${isSupplierValid ? 'text-emerald-400' : 'text-rose-500 animate-pulse'}`}>
                          ฿{Number(totalAmt).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>

                      {isSupplierValid ? (
                        <span className="bg-emerald-950/40 text-emerald-400 border border-emerald-900/30 text-[9px] font-mono px-2 py-0.5 font-bold uppercase shrink-0">
                          ✓ ครบเกณฑ์ขั้นต่ำ
                        </span>
                      ) : (
                        <span className="bg-rose-950/40 text-rose-500 border border-rose-900/30 text-[9px] font-mono px-2 py-0.5 font-bold uppercase shrink-0">
                          ✕ ยอดไม่ถึงขั้นต่ำ
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Supplier minimum error block */}
                  {!isSupplierValid && (
                    <div className="mb-4 p-3 bg-rose-950/20 border border-rose-900/40 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-rose-400">
                      <div className="flex items-start gap-2 text-left">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">บังคับเกณฑ์ซัพพลายเออร์ขั้นต่ำ!</p>
                          <p className="text-[10px] text-rose-500 font-mono">
                            ยอดสั่งซื้อขาดอีก <span className="font-black text-rose-400">฿{Number(deficitAmt).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span> จึงจะสามารถทำเอกสารจัดซื้อบิลนี้ได้
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleBrowseSupplierCatalog(supplierName)}
                        className="px-2.5 py-1 bg-rose-500 hover:bg-rose-600 text-white font-mono text-[10px] font-bold shrink-0 cursor-pointer transition-colors"
                      >
                        ADD MORE ITEMS // เลือกสั่งเพิ่ม +
                      </button>
                    </div>
                  )}

                  {/* Items list for supplier */}
                  <div className="divide-y divide-white/5">
                    {items.map(item => (
                      <div key={item.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="text-left">
                          <p className="text-xs font-bold text-white">{item.name}</p>
                          <p className="text-[9px] text-neutral-500 font-mono mt-0.5">
                            รหัส SKU: {item.sku} • ราคาต่อหน่วย: ฿{Number(item.price).toFixed(2)} / {item.unit}
                          </p>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-6">
                          {/* Quantity adjustments */}
                          <div className="flex items-center gap-2 bg-[#050505] border border-white/10 px-1 py-0.5">
                            <button
                              onClick={() => updateCartItemQty(item.id, item.quantity - 1)}
                              className="p-1 hover:bg-neutral-900 text-neutral-400 hover:text-white cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-8 text-center font-mono text-xs font-bold text-white">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateCartItemQty(item.id, item.quantity + 1)}
                              className="p-1 hover:bg-neutral-900 text-neutral-400 hover:text-white cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="text-right w-24 shrink-0">
                            <span className="text-[10px] text-neutral-500 font-mono block">ราคารวม</span>
                            <span className="text-xs font-mono font-bold text-white">
                              ฿{Number(item.price * item.quantity).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                          </div>

                          <button
                            onClick={() => removeCartItem(item.id)}
                            className="p-1.5 hover:bg-rose-950 hover:text-rose-400 text-neutral-600 transition-colors cursor-pointer"
                            title="ลบรายการ"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column - Billing Summaries and Checkout Form */}
          <div className="space-y-6 text-left">
            {/* Delivery / Purchaser form info */}
            <div className="bg-[#0D0D0D] border border-white/5 p-5">
              <div className="pb-3 border-b border-white/5 mb-4">
                <h3 className="text-xs font-bold tracking-tight uppercase font-mono text-neutral-300">
                  DELIVERY & USER STAMP // ข้อมูลจัดส่ง & ผู้สั่งซื้อ
                </h3>
              </div>

              <form onSubmit={handleCheckoutSubmit} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="block text-[9px] font-bold text-neutral-400 font-mono">ผู้ทำรายการสั่งซื้อ (Purchaser Name) *</label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="กรุณากรอกชื่อ-สกุล"
                      className="w-full h-9 pl-9 pr-3 bg-[#050505] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[9px] font-bold text-neutral-400 font-mono">เบอร์โทรศัพท์ติดต่อ *</label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="เช่น 089-999-9999"
                      className="w-full h-9 pl-9 pr-3 bg-[#050505] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[9px] font-bold text-neutral-400 font-mono">สถานที่จัดส่งครัวหลัก *</label>
                  <div className="relative">
                    <MapPin className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-3" />
                    <textarea
                      required
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="ที่อยู่ร้านอาหาร..."
                      className="w-full p-3 pl-9 bg-[#050505] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00] resize-none"
                    />
                  </div>
                </div>

                {/* Grand Total Pricing Summary Panel */}
                <div className="bg-[#050505] border border-white/5 p-4 mt-4 space-y-2.5">
                  <div className="flex justify-between items-center text-xs text-neutral-400">
                    <span className="font-mono">ยอดราคารวมดิบ (Subtotal)</span>
                    <span className="font-mono">฿{Number(subtotal).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>

                  <div className="flex justify-between items-center text-xs text-neutral-400 gap-4">
                    <span className="font-mono">ค่าขนส่งกระจายสินค้า (Shipping Cost) *</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-neutral-500 font-mono">฿</span>
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={customShipping !== null ? customShipping : shippingCost}
                        onChange={(e) => setCustomShipping(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-24 h-7 px-1.5 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono text-right focus:outline-hidden focus:border-[#FF3E00]"
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-xs text-neutral-400">
                    <span className="font-mono">ภาษีมูลค่าเพิ่ม (VAT 7%)</span>
                    <span className="font-mono">฿{Number(taxAmount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>

                  <div className="h-px bg-white/5 my-2"></div>

                  <div className="flex justify-between items-end text-white">
                    <span className="text-[10px] font-black tracking-widest text-neutral-400 uppercase font-mono">
                      GRAND TOTAL // ยอดรวมทั้งสิ้น
                    </span>
                    <span className="text-lg font-black font-mono text-[#FF3E00]">
                      ฿{Number(grandTotal).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>

                {/* Checkout Trigger Button */}
                <button
                  type="submit"
                  disabled={!isCheckoutAllowed}
                  className={`w-full h-11 text-xs font-mono font-bold uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg ${
                    isCheckoutAllowed 
                      ? 'bg-[#FF3E00] text-white hover:bg-[#E03600]' 
                      : 'bg-neutral-900 text-neutral-500 border border-white/5 cursor-not-allowed'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  GENERATE DOCUMENTS // ออกเอกสารใบสั่งซื้อ
                </button>

                {/* Status Notice */}
                {!isCheckoutAllowed && (
                  <p className="text-[9px] text-rose-500 font-mono text-center leading-normal mt-2">
                    * บันทึกเอกสารจัดซื้อถูกล็อกไว้ เนื่องจากมียอดคู่ค้าไม่ถึงยอดจัดสั่งขั้นต่ำ กรุณาสั่งเพิ่มให้เรียบร้อย
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
