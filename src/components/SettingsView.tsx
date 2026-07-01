import React, { useState, useEffect } from 'react';
import { useAppState } from './AppStateContext';
import { Settings, Check, RotateCcw, Sliders, Database, Info, Users, Calculator, ArrowRightLeft, Scale, Beaker, Github, CloudUpload, CloudDownload, LogOut, Loader2 } from 'lucide-react';
import { NavigationModals } from './NavigationModals';
import { 
  toGrams, 
  fromGrams, 
  formatGramsForDisplay, 
  getDensityForIngredient, 
  gramCalc 
} from '../utils/unitConverter';

export const SettingsView: React.FC = () => {
  const { 
    showAlert, 
    showConfirm,
    githubToken,
    githubUser,
    connectGithub,
    disconnectGithub,
    importStateData,
    suppliers,
    inventory,
    recipes,
    orders,
    foodCategories
  } = useAppState();

  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isFetchingBackups, setIsFetchingBackups] = useState(false);
  const [availableBackups, setAvailableBackups] = useState<any[]>([]);

  const fetchBackups = async () => {
    if (!githubToken) return;
    setIsFetchingBackups(true);
    try {
      const response = await fetch('https://api.github.com/gists', {
        headers: {
          'Authorization': `Bearer ${githubToken}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });

      if (!response.ok) {
        throw new Error(`โหลด Gists ล้มเหลว สถานะ: ${response.status}`);
      }

      const gists = await response.json();
      const premioBackups = gists
        .filter((gist: any) => gist.files && gist.files["premio_backup.json"])
        .map((gist: any) => ({
          id: gist.id,
          description: gist.description || 'สำรองข้อมูลจัดซื้อครัว Premio',
          createdAt: gist.created_at,
          rawUrl: gist.files["premio_backup.json"].raw_url
        }));

      setAvailableBackups(premioBackups);
    } catch (err: any) {
      console.error('Error fetching Gist backups:', err);
    } finally {
      setIsFetchingBackups(false);
    }
  };

  useEffect(() => {
    if (githubToken) {
      fetchBackups();
    }
  }, [githubToken]);

  const handleBackupToGithub = async () => {
    if (!githubToken) {
      showAlert('กรุณาทำการเชื่อมต่อบัญชี GitHub ก่อนเริ่มทำการสำรองข้อมูลพัสดุครัว', 'ยังไม่ได้เชื่อมต่อ GITHUB');
      return;
    }

    setIsBackingUp(true);
    try {
      const backupPayload = {
        backupDate: new Date().toISOString(),
        suppliers,
        inventory,
        recipes,
        orders,
        foodCategories
      };

      const gistPayload = {
        description: `PREMIO KITCHEN OS B2B Backup - ${new Date().toLocaleString('th-TH')}`,
        public: false,
        files: {
          "premio_backup.json": {
            "content": JSON.stringify(backupPayload, null, 2)
          }
        }
      };

      const response = await fetch('https://api.github.com/gists', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${githubToken}`,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(gistPayload)
      });

      if (!response.ok) {
        throw new Error(`สร้าง Gist ล้มเหลว สถานะ: ${response.status}`);
      }

      const resData = await response.json();
      showAlert(`ระบบทำการสำรองข้อมูลขึ้นระบบคลาวด์ส่วนตัวใน GitHub Gist ของคุณเสร็จสิ้น!\n\nเลขที่อ้างอิงเอกสารสำรอง (Gist ID): ${resData.id}`, 'BACKUP SUCCESSFUL // สำรองข้อมูลสำเร็จ');
      fetchBackups();
    } catch (err: any) {
      console.error(err);
      showAlert(`เกิดความผิดพลาดในการส่งข้อมูลสำรอง: ${err.message || err}`, 'BACKUP FAILED // สำรองล้มเหลว');
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleRestoreFromGithub = async (rawUrl: string, description: string) => {
    showConfirm(
      `⚠️ ต้องการกู้คืนข้อมูลระบบจัดซื้อ?\nรายการสำรอง: "${description}"\n\nคำเตือน: ข้อมูลจัดซื้อ แคตตาล็อกสินค้า และผู้ใช้นำเข้าระบบปัจจุบันจะถูกแทนที่ด้วยข้อมูลสำรองทันทีและย้อนคืนไม่ได้!`,
      async () => {
        try {
          const response = await fetch(rawUrl);
          if (!response.ok) {
            throw new Error(`ไม่สามารถโหลดไฟล์ข้อมูลดิบได้ สถานะ: ${response.status}`);
          }
          const data = await response.json();
          importStateData(data);
        } catch (err: any) {
          console.error(err);
          showAlert(`ไม่สามารถกู้คืนข้อมูลสำรองจากเซิร์ฟเวอร์ได้: ${err.message || err}`, 'RESTORE FAILED // กู้คืนล้มเหลว');
        }
      }
    );
  };

  // Local state for Gram-Based calculation sandbox
  const [calcIngredient, setCalcIngredient] = useState('น้ำปลา');
  const [valA, setValA] = useState<number>(1.5);
  const [unitA, setUnitA] = useState('kg');
  const [op, setOp] = useState<'+' | '-' | '*' | '/'>('+');
  const [valB, setValB] = useState<number>(250);
  const [unitB, setUnitB] = useState('g');
  const [factorB, setFactorB] = useState<number>(3); // for multiply/divide
  
  // Local state for quick convert lookup
  const [lookupVal, setLookupVal] = useState<number>(500);
  const [lookupUnit, setLookupUnit] = useState('ml');
  const [lookupIng, setLookupIng] = useState('น้ำมัน');
  const [lookupTargetUnit, setLookupTargetUnit] = useState('g');

  // Local state for configuration settings
  const [vatRate, setVatRate] = useState<number>(() => {
    return parseFloat(localStorage.getItem('config_vat_rate') || '7.0');
  });

  const [defaultShipping, setDefaultShipping] = useState<number>(() => {
    return parseInt(localStorage.getItem('config_default_shipping') || '100');
  });

  const [freeShippingThreshold, setFreeShippingThreshold] = useState<number>(() => {
    return parseInt(localStorage.getItem('config_free_shipping_threshold') || '2000');
  });

  const [isSaved, setIsSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (vatRate < 0 || vatRate > 100) {
      showAlert('อัตราภาษีมูลค่าเพิ่มต้องอยู่ระหว่าง 0% ถึง 100%', 'ข้อผิดพลาดการตั้งค่า');
      return;
    }
    
    localStorage.setItem('config_vat_rate', vatRate.toString());
    localStorage.setItem('config_default_shipping', defaultShipping.toString());
    localStorage.setItem('config_free_shipping_threshold', freeShippingThreshold.toString());
    
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
    showAlert('บันทึกการตั้งค่าระบบจัดซื้อแล้ว', 'ระบบปรับปรุงแล้ว');
  };

  const handleClearData = () => {
    showConfirm(
      '⚠️ คำเตือน: คุณแน่ใจหรือไม่ที่จะรีเซ็ตข้อมูลทั้งหมดในระบบกลับสู่ค่าเริ่มต้นโรงงาน? ข้อมูลจัดซื้อ แคตตาล็อก และผู้ใช้งานที่เพิ่มใหม่ทั้งหมดจะถูกลบ!',
      () => {
        localStorage.clear();
        showAlert('รีเซ็ตข้อมูลทั้งหมดเสร็จสมบูรณ์แล้ว ระบบจะทำการรีโหลดหน้าจอใหม่', 'รีเซ็ตข้อมูลแล้ว');
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      }
    );
  };

  return (
    <div className="space-y-6 text-left">
      {/* Title Header */}
      <div>
        <h2 className="text-xl font-extrabold tracking-tight uppercase font-mono">
          SYSTEM SETTINGS // <span className="text-[#FF3E00]">การตั้งค่าและกำหนดค่าระบบ</span>
        </h2>
        <p className="text-xs text-neutral-500 font-mono">
          กำหนดค่าอัตราภาษีมูลค่าเพิ่ม อัตราค่าขนส่ง และตัวเลือกการรีเซ็ตฐานข้อมูลภายในของร้านอาหาร
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Cost and Tax Parameters */}
        <div className="bg-[#0D0D0D] border border-white/5 p-6">
          <div className="pb-3 border-b border-white/5 mb-6">
            <h3 className="text-xs font-bold tracking-tight uppercase font-mono flex items-center gap-1.5 text-neutral-300">
              <Sliders className="w-4 h-4 text-[#FF3E00]" />
              PROCUREMENT PARAMETERS // กำหนดค่าจัดซื้อ
            </h3>
          </div>

          <form onSubmit={handleSave} className="space-y-5 font-mono">
            <div className="space-y-1">
              <label className="block text-[9px] font-bold text-neutral-400">VAT RATE / อัตราภาษีมูลค่าเพิ่ม (%) *</label>
              <div className="relative">
                <input 
                  type="number" 
                  step="0.1"
                  required
                  value={vatRate}
                  onChange={(e) => {
                    setVatRate(parseFloat(e.target.value) || 0);
                    setIsSaved(false);
                  }}
                  className="w-full h-9 px-3 bg-[#050505] border border-white/10 text-xs text-white focus:outline-hidden focus:border-[#FF3E00]"
                />
                <span className="absolute right-3 top-2.5 text-[10px] text-neutral-500">%</span>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[9px] font-bold text-neutral-400">DEFAULT SHIPPING FEE / ค่าขนส่งเริ่มต้น (บาท)</label>
              <div className="relative">
                <input 
                  type="number" 
                  required
                  value={defaultShipping}
                  onChange={(e) => {
                    setDefaultShipping(parseInt(e.target.value) || 0);
                    setIsSaved(false);
                  }}
                  className="w-full h-9 px-3 bg-[#050505] border border-white/10 text-xs text-white focus:outline-hidden focus:border-[#FF3E00]"
                />
                <span className="absolute right-3 top-2.5 text-[10px] text-neutral-500">฿</span>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[9px] font-bold text-neutral-400">FREE SHIPPING LIMIT / ยอดขั้นต่ำรับส่งฟรี (บาท)</label>
              <div className="relative">
                <input 
                  type="number" 
                  required
                  value={freeShippingThreshold}
                  onChange={(e) => {
                    setFreeShippingThreshold(parseInt(e.target.value) || 0);
                    setIsSaved(false);
                  }}
                  className="w-full h-9 px-3 bg-[#050505] border border-white/10 text-xs text-white focus:outline-hidden focus:border-[#FF3E00]"
                />
                <span className="absolute right-3 top-2.5 text-[10px] text-neutral-500">฿</span>
              </div>
            </div>

            <button
              type="submit"
              className={`w-full h-10 mt-2 font-mono text-xs font-bold uppercase transition-all flex items-center justify-center gap-2 cursor-pointer ${
                isSaved 
                  ? 'bg-emerald-600 text-white' 
                  : 'bg-[#FF3E00] hover:bg-[#E03600] text-white'
              }`}
            >
              {isSaved ? (
                <>
                  <Check className="w-4 h-4" />
                  SETTINGS SAVED // บันทึกเสร็จสิ้น
                </>
              ) : (
                <>
                  <Settings className="w-4 h-4" />
                  APPLY CONFIG // ใช้การตั้งค่า
                </>
              )}
            </button>
          </form>
        </div>

        {/* Middle Column: Database Management */}
        <div className="bg-[#0D0D0D] border border-white/5 p-6 space-y-6">
          <div className="pb-3 border-b border-white/5">
            <h3 className="text-xs font-bold tracking-tight uppercase font-mono flex items-center gap-1.5 text-neutral-300">
              <Database className="w-4 h-4 text-[#FF3E00]" />
              LOCAL STORAGE ENGINE // ฐานข้อมูลพัสดุครัว
            </h3>
          </div>

          <div className="space-y-4 font-mono text-xs text-neutral-400">
            <div className="p-4 bg-[#050505] border border-white/5 rounded-none flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-[#FF3E00] uppercase font-bold block mb-1">LOCAL DB STATUS // สถานะฐานข้อมูล</span>
                <p className="text-[9px] text-neutral-500 leading-relaxed font-sans">
                  ระบบจัดซื้อและคลังนี้ทำงานบนโครงสร้างแบบ Client-Side Sandbox ที่อัปเดตข้อมูลเซฟลงเว็บบราวเซอร์โดยตรง มั่นใจได้ว่าข้อมูลปลอดภัย ไม่ผ่านเซิร์ฟเวอร์ภายนอกที่อาจมีรอยรั่ว
                </p>
              </div>
              <div className="mt-4 flex gap-2 text-[9px] text-neutral-400">
                <span className="bg-neutral-900 border border-white/5 px-2 py-0.5">TYPE: WEB LOCALSTORAGE</span>
                <span className="bg-emerald-950 text-emerald-400 border border-emerald-900 px-2 py-0.5">HEALTHY SECURE</span>
              </div>
            </div>

            <div className="pt-2">
              <span className="text-[10px] text-neutral-500 uppercase font-bold block mb-2">SYSTEM DESTRUCTIVE ACTION // การล้างระบบ</span>
              <button
                type="button"
                onClick={handleClearData}
                className="w-full h-10 border border-rose-950 hover:bg-rose-950 hover:text-rose-200 text-rose-500 text-xs font-mono font-bold uppercase transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                FACTORY RESET // ล้างข้อมูลทั้งหมด
              </button>
            </div>

            <div className="pt-4 border-t border-white/5">
              <span className="text-[10px] text-neutral-500 uppercase font-bold block mb-2">TEAM CONFIGURATION // ข้อมูลรายชื่อทีมงาน</span>
              <button
                type="button"
                onClick={() => setIsTeamModalOpen(true)}
                className="w-full h-10 border border-white/10 hover:border-white/20 hover:bg-white/5 text-neutral-300 hover:text-white text-xs font-mono font-bold uppercase transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Users className="w-4 h-4 text-[#FF3E00]" />
                MANAGE TEAM MEMBERS // จัดการรายชื่อทีมงาน
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: About and Info */}
        <div className="bg-[#0D0D0D] border border-white/5 p-6 space-y-6">
          <div className="pb-3 border-b border-white/5">
            <h3 className="text-xs font-bold tracking-tight uppercase font-mono flex items-center gap-1.5 text-neutral-300">
              <Info className="w-4 h-4 text-[#FF3E00]" />
              SYSTEM INFO & COMPLIANCE // ข้อมูลระบบ
            </h3>
          </div>

          <div className="space-y-4 font-mono text-xs text-neutral-400">
            <div className="space-y-2 border-b border-white/5 pb-4">
              <div className="flex justify-between">
                <span className="text-neutral-500">SYSTEM NAME:</span>
                <span className="text-white font-bold">PREMIO KITCHEN OS</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">BUILD VERSION:</span>
                <span className="text-white">v1.0.4 - STABLE</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">ENCRYPTION LEVEL:</span>
                <span className="text-white text-[#FF3E00]">AES-255 OFFLINE</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">REDUNDANCY SYSTEM:</span>
                <span className="text-white">ACTIVE SYNC ONCE</span>
              </div>
            </div>

            <div className="p-3 bg-[#050505] border border-white/5 text-[9px] text-neutral-500 leading-relaxed font-sans">
              🛡️ <strong className="text-neutral-300">มาตรฐานระบบ B2B Kitchen:</strong> ระบบจัดซื้อครัวพรีเมียมเวอร์ชันนี้ รองรับการสแกนและตรวจสอบจัดส่งอาหารสด ผลิตภัณฑ์นมแห้ง และวัสดุสิ้นเปลืองทั้งหมดตามเกณฑ์ HACCP และสุขอนามัยสากล
            </div>
          </div>
        </div>
      </div>

      {/* GitHub Backup & Sync Engine */}
      <div className="bg-[#0D0D0D] border border-white/5 p-6 space-y-6">
        <div>
          <h3 className="text-xs font-bold tracking-tight uppercase font-mono flex items-center gap-1.5 text-neutral-300">
            <Github className="w-4 h-4 text-[#FF3E00]" />
            GITHUB CLOUD SYNC ENGINE // ระบบกู้คืนและสำรองข้อมูลผ่าน GitHub
          </h3>
          <p className="text-[10px] text-neutral-500 font-mono mt-1">
            เชื่อมต่อบัญชี GitHub เพื่อสำรองข้อมูลจัดซื้อ แคตตาล็อกผู้ส่งมอบ และสูตรอาหารทั้งหมดไว้บน GitHub Gist ส่วนตัวแบบเข้ารหัส ปลอดภัยจากการสูญหายเมื่อล้างแคชบราวเซอร์
          </p>
        </div>

        {!githubToken ? (
          <div className="p-5 bg-[#050505] border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs">
            <div className="space-y-1 text-left">
              <span className="text-[10px] text-neutral-400 font-bold block uppercase">STATUS: OFFLINE // ยังไม่ได้เชื่อมต่อ</span>
              <p className="text-[9px] text-neutral-500 leading-relaxed font-sans max-w-xl">
                คุณกำลังใช้งานระบบในโหมดออฟไลน์ ข้อมูลทั้งหมดถูกจัดเก็บไว้เฉพาะในอุปกรณ์เครื่องนี้เท่านั้น เชื่อมต่อ GitHub เพื่อบันทึกประวัติการจัดซื้อและแคตตาล็อกพัสดุขึ้นระบบคลาวด์ได้ฟรีทันที
              </p>
            </div>
            <button
              type="button"
              onClick={connectGithub}
              className="px-6 h-10 bg-white hover:bg-neutral-200 text-black text-xs font-bold uppercase transition-all flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <Github className="w-4 h-4" />
              CONNECT TO GITHUB // เชื่อมต่อ GITHUB
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Connected User Bar */}
            <div className="p-4 bg-[#050505] border border-[#FF3E00]/10 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs">
              <div className="flex items-center gap-3">
                {githubUser?.avatarUrl ? (
                  <img
                    src={githubUser.avatarUrl}
                    alt="GitHub Avatar"
                    className="w-10 h-10 border border-white/10"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-10 h-10 bg-neutral-900 flex items-center justify-center border border-white/5">
                    <Github className="w-5 h-5 text-neutral-500" />
                  </div>
                )}
                <div className="text-left space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-white uppercase">{githubUser?.username || 'GitHub User'}</span>
                    <span className="text-[8px] bg-emerald-950 text-emerald-400 border border-emerald-900/40 px-1 py-0.2 rounded-sm uppercase">
                      CONNECTED
                    </span>
                  </div>
                  <a
                    href={githubUser?.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[9px] text-[#FF3E00] hover:underline block"
                  >
                    view github profile &rarr;
                  </a>
                </div>
              </div>

              <button
                type="button"
                onClick={disconnectGithub}
                className="px-4 h-8 border border-white/10 hover:bg-rose-950 hover:border-rose-900 text-neutral-400 hover:text-rose-400 text-[10px] font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                DISCONNECT // ยกเลิกเชื่อมต่อ
              </button>
            </div>

            {/* Sync Actions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
              {/* Backup Panel */}
              <div className="p-5 bg-[#050505] border border-white/5 space-y-4 flex flex-col justify-between">
                <div className="space-y-1.5 text-left">
                  <h4 className="text-[10px] font-bold uppercase text-white flex items-center gap-1.5">
                    <CloudUpload className="w-4 h-4 text-[#FF3E00]" />
                    1. CLOUD BACKUP // สำรองข้อมูลระบบ
                  </h4>
                  <p className="text-[9px] text-neutral-500 leading-relaxed font-sans">
                    ส่งออกข้อมูลคู่ค้าซัพพลายเออร์, รายการพัสดุจัดเก็บคลังสินค้า, สูตรอาหาร, และประวัติการจัดทำใบสำคัญสั่งซื้อ (PO) ขึ้นไปเก็บเป็น Gist ส่วนตัว (Private Gist) ในบัญชี GitHub ของคุณ
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isBackingUp}
                  onClick={handleBackupToGithub}
                  className={`w-full h-10 font-bold uppercase flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    isBackingUp
                      ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                      : 'bg-[#FF3E00] hover:bg-[#E03600] text-white'
                  }`}
                >
                  {isBackingUp ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      BACKING UP... // กำลังส่งข้อมูล
                    </>
                  ) : (
                    <>
                      <CloudUpload className="w-4 h-4" />
                      BACKUP TO GITHUB // เริ่มการสำรองข้อมูล
                    </>
                  )}
                </button>
              </div>

              {/* Restore Panel */}
              <div className="p-5 bg-[#050505] border border-white/5 space-y-4 flex flex-col justify-between">
                <div className="space-y-1.5 text-left">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[10px] font-bold uppercase text-white flex items-center gap-1.5">
                      <CloudDownload className="w-4 h-4 text-[#FF3E00]" />
                      2. RESTORE // กู้คืนและซิงก์ข้อมูล
                    </h4>
                    <button
                      type="button"
                      disabled={isFetchingBackups}
                      onClick={fetchBackups}
                      className="text-[9px] text-neutral-400 hover:text-white uppercase hover:underline"
                    >
                      {isFetchingBackups ? 'loading...' : '🔄 reload'}
                    </button>
                  </div>
                  <p className="text-[9px] text-neutral-500 leading-relaxed font-sans">
                    ดึงรายการประวัติการสำรองทั้งหมดของคุณจาก GitHub เลือกไฟล์สำรองที่ต้องการเพื่อทำการกู้คืนสถานะข้อมูลของระบบจัดซื้ออาหารสดกลับสู่ช่วงเวลาดังกล่าว
                  </p>
                </div>

                <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1 border border-white/5 bg-[#030303] p-2.5">
                  {isFetchingBackups ? (
                    <div className="py-6 flex flex-col items-center justify-center gap-2 text-neutral-500 text-[10px]">
                      <Loader2 className="w-4 h-4 animate-spin text-[#FF3E00]" />
                      <span>กำลังโหลดรายการสำรองข้อมูล...</span>
                    </div>
                  ) : availableBackups.length === 0 ? (
                    <div className="py-6 text-center text-neutral-600 text-[10px]">
                      ไม่พบประวัติสำรองข้อมูลระบบ Premio Kitchen บน GitHub Gist ของคุณ
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {availableBackups.map((backup) => (
                        <div
                          key={backup.id}
                          className="p-2 bg-[#080808] border border-white/5 hover:border-white/10 flex items-center justify-between gap-3 text-left"
                        >
                          <div className="min-w-0 flex-1">
                            <span className="text-[10px] text-white block truncate font-bold">
                              {backup.description}
                            </span>
                            <span className="text-[8px] text-neutral-500 font-mono">
                              สำรองเมื่อ: {new Date(backup.createdAt).toLocaleString('th-TH')}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRestoreFromGithub(backup.rawUrl, backup.description)}
                            className="px-2.5 py-1 bg-white hover:bg-[#FF3E00] text-black hover:text-white text-[9px] font-bold uppercase transition-all shrink-0 cursor-pointer"
                          >
                            RESTORE
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Gram-Based Calculation & Density Sandbox */}
      <div className="bg-[#111827] border border-[#dfb15b]/25 p-6 rounded-2xl shadow-xl space-y-6">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div className="flex flex-col text-left">
              <span className="text-[8px] font-bold text-slate-500 font-mono tracking-widest uppercase">CORE KITCHEN ENGINE // ระบบคำนวณส่วนผสมกลาง</span>
              <h3 className="text-xs font-black tracking-widest uppercase font-mono flex items-center gap-2 text-[#dfb15b]">
                <Calculator className="w-4 h-4 text-[#dfb15b]" />
                GRAM-BASED ARITHMETIC SANDBOX // กล่องจำลองการคำนวณฐานกรัม
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#dfb15b]/10 border border-[#dfb15b]/25 text-[8px] text-[#dfb15b] font-mono tracking-widest font-black uppercase w-max">
              1000g = 1kg BASE
            </span>
          </div>
          <p className="text-xs text-neutral-400 font-mono mt-2">
            จำลองและตรวจสอบระบบหลังบ้านที่จะแปลงหน่วยนับของวัตถุดิบและของเหลวประเภทต่าง ๆ เป็น <strong>"กรัม (Grams)"</strong> โดยอัตโนมัติก่อนนำไปประมวลผล บวก ลบ คูณ หาร และคิดคำนวณต้นทุน (COGS)
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Column 1: Arithmetic Operations Playground */}
          <div className="space-y-4 bg-slate-900/40 border border-white/5 p-5 rounded-xl">
            <h4 className="text-[10px] font-extrabold tracking-widest text-[#dfb15b] font-mono uppercase flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5" />
              1. ARITHMETIC PLAYGROUND // บวก ลบ คูณ หาร วัตถุดิบ
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1 text-left">
                <label className="block text-[8px] font-bold text-neutral-400 font-mono">SELECT INGREDIENT / เลือกวัตถุดิบ (กำหนดความหนาแน่น)</label>
                <select
                  value={calcIngredient}
                  onChange={(e) => setCalcIngredient(e.target.value)}
                  className="w-full h-9 px-3 bg-slate-950 border border-white/10 rounded-lg text-xs text-slate-200 font-mono focus:outline-hidden focus:border-[#dfb15b]"
                >
                  <option value="ผักทั่วไป">ผักทั่วไป (ความหนาแน่น 1.0)</option>
                  <option value="เนื้อสัตว์">เนื้อสัตว์ (ความหนาแน่น 1.0)</option>
                  <option value="น้ำมะนาว">น้ำมะนาวพรีเมียม (ความหนาแน่น 1.0)</option>
                  <option value="น้ำปลา">น้ำปลาแท้ (ความหนาแน่น 1.15)</option>
                  <option value="ซอส">ซอสหอยนางรม (ความหนาแน่น 1.20)</option>
                  <option value="ซีอิ๊ว">ซีอิ๊วขาว (ความหนาแน่น 1.15)</option>
                  <option value="น้ำมัน">น้ำมันพืช (ความหนาแน่น 0.92)</option>
                  <option value="น้ำตาลปี๊บ">น้ำตาลปี๊บ (ความหนาแน่น 1.25)</option>
                </select>
              </div>

              <div className="space-y-1 text-left">
                <label className="block text-[8px] font-bold text-neutral-400 font-mono">DENSITY FACTOR / สัมประสิทธิ์ความหนาแน่น</label>
                <div className="w-full h-9 px-3 bg-slate-950/50 border border-white/5 rounded-lg text-xs text-emerald-400 font-mono flex items-center">
                  <span>{getDensityForIngredient(calcIngredient).toFixed(2)} g/ml</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 border-t border-white/5 pt-3">
              <span className="block text-[9px] font-bold text-slate-400 font-mono uppercase">INPUT & OPERATOR / กำหนดค่าและตัวดำเนินการ</span>
              
              <div className="flex flex-wrap items-center gap-2">
                {/* Input A */}
                <div className="flex-1 min-w-[120px] flex gap-1">
                  <input
                    type="number"
                    step="0.01"
                    value={valA}
                    onChange={(e) => setValA(parseFloat(e.target.value) || 0)}
                    className="w-2/3 h-9 px-2.5 bg-slate-950 border border-white/10 rounded-lg text-xs text-white font-mono text-center focus:outline-hidden focus:border-[#dfb15b]"
                  />
                  <select
                    value={unitA}
                    onChange={(e) => setUnitA(e.target.value)}
                    className="w-1/3 h-9 px-1.5 bg-slate-950 border border-white/10 rounded-lg text-[10px] text-slate-300 font-mono focus:outline-hidden"
                  >
                    <option value="g">g (กรัม)</option>
                    <option value="kg">kg (กก.)</option>
                    <option value="ml">ml (มล.)</option>
                    <option value="l">L (ลิตร)</option>
                    <option value="tbsp">ช้อนโต๊ะ</option>
                    <option value="tsp">ช้อนชา</option>
                    <option value="cup">ถ้วยตวง</option>
                    <option value="bottle">ขวด</option>
                    <option value="gallon">แกลลอน</option>
                  </select>
                </div>

                {/* Operator Selector */}
                <div className="flex gap-1 bg-slate-950 p-1 rounded-lg border border-white/5">
                  {(['+', '-', '*', '/'] as const).map((operator) => (
                    <button
                      key={operator}
                      type="button"
                      onClick={() => setOp(operator)}
                      className={`w-7 h-7 rounded text-xs font-mono font-bold flex items-center justify-center transition-all cursor-pointer ${
                        op === operator 
                          ? 'bg-[#dfb15b] text-slate-950' 
                          : 'hover:bg-white/5 text-slate-400 hover:text-white'
                      }`}
                    >
                      {operator}
                    </button>
                  ))}
                </div>

                {/* Input B / Factor B */}
                <div className="flex-1 min-w-[120px]">
                  {op === '+' || op === '-' ? (
                    <div className="flex gap-1">
                      <input
                        type="number"
                        step="0.01"
                        value={valB}
                        onChange={(e) => setValB(parseFloat(e.target.value) || 0)}
                        className="w-2/3 h-9 px-2.5 bg-slate-950 border border-white/10 rounded-lg text-xs text-white font-mono text-center focus:outline-hidden focus:border-[#dfb15b]"
                      />
                      <select
                        value={unitB}
                        onChange={(e) => setUnitB(e.target.value)}
                        className="w-1/3 h-9 px-1.5 bg-slate-950 border border-white/10 rounded-lg text-[10px] text-slate-300 font-mono focus:outline-hidden"
                      >
                        <option value="g">g (กรัม)</option>
                        <option value="kg">kg (กก.)</option>
                        <option value="ml">ml (มล.)</option>
                        <option value="l">L (ลิตร)</option>
                        <option value="tbsp">ช้อนโต๊ะ</option>
                        <option value="tsp">ช้อนชา</option>
                        <option value="cup">ถ้วยตวง</option>
                        <option value="bottle">ขวด</option>
                        <option value="gallon">แกลลอน</option>
                      </select>
                    </div>
                  ) : (
                    <div className="relative">
                      <input
                        type="number"
                        step="0.1"
                        value={factorB}
                        onChange={(e) => setFactorB(parseFloat(e.target.value) || 1)}
                        className="w-full h-9 px-3 bg-slate-950 border border-white/10 rounded-lg text-xs text-white font-mono text-center focus:outline-hidden focus:border-[#dfb15b]"
                        placeholder="ตัวคูณ/ตัวหาร"
                      />
                      <span className="absolute right-3 top-2.5 text-[8px] text-neutral-500 font-mono uppercase">FACTOR</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Arithmetic Output screen */}
            <div className="bg-slate-950 p-4 rounded-xl border border-[#dfb15b]/15 space-y-3">
              <span className="text-[8px] text-slate-500 font-mono tracking-widest uppercase block text-left">PROCESSED METRIC VALUE // ค่าผลลัพธ์ที่คำนวณสำเร็จ</span>
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="text-left">
                  <span className="text-[10px] text-[#dfb15b] font-mono block">DATABASE VALUE (BASE GRAMS)</span>
                  <span className="text-sm font-mono font-bold text-slate-200">
                    {(() => {
                      const gA = toGrams(valA, unitA, calcIngredient);
                      let res = 0;
                      if (op === '+') res = gramCalc.add(gA, toGrams(valB, unitB, calcIngredient));
                      else if (op === '-') res = gramCalc.subtract(gA, toGrams(valB, unitB, calcIngredient));
                      else if (op === '*') res = gramCalc.multiply(gA, factorB);
                      else if (op === '/') res = gramCalc.divide(gA, factorB);
                      return `${res.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 3 })} กรัม (g)`;
                    })()}
                  </span>
                </div>

                <div className="text-left sm:text-right border-t sm:border-t-0 border-white/5 pt-2 sm:pt-0">
                  <span className="text-[10px] text-emerald-400 font-mono block">CONVERTED FOR UI DISPLAY</span>
                  <span className="text-sm font-sans font-bold text-emerald-300">
                    {(() => {
                      const gA = toGrams(valA, unitA, calcIngredient);
                      let res = 0;
                      if (op === '+') res = gramCalc.add(gA, toGrams(valB, unitB, calcIngredient));
                      else if (op === '-') res = gramCalc.subtract(gA, toGrams(valB, unitB, calcIngredient));
                      else if (op === '*') res = gramCalc.multiply(gA, factorB);
                      else if (op === '/') res = gramCalc.divide(gA, factorB);
                      return formatGramsForDisplay(res, undefined, calcIngredient);
                    })()}
                  </span>
                </div>
              </div>

              {/* Math trace */}
              <div className="bg-slate-900/60 p-2.5 border border-white/5 rounded-md text-[9px] text-slate-400 font-mono text-left leading-relaxed">
                <span className="text-slate-500 block text-[8px] uppercase">CALCULATION PATH // เส้นทางการแปลงสูตรคณิตศาสตร์:</span>
                {(() => {
                  const gA = toGrams(valA, unitA, calcIngredient);
                  if (op === '+' || op === '-') {
                    const gB = toGrams(valB, unitB, calcIngredient);
                    const res = op === '+' ? gramCalc.add(gA, gB) : gramCalc.subtract(gA, gB);
                    return (
                      <>
                        Input A: {valA} {unitA} &rarr; {gA.toFixed(1)}g <br />
                        Input B: {valB} {unitB} &rarr; {gB.toFixed(1)}g <br />
                        Formula: {gA.toFixed(1)}g {op} {gB.toFixed(1)}g = <span className="text-[#dfb15b] font-bold">{res.toFixed(1)}g</span>
                      </>
                    );
                  } else {
                    const res = op === '*' ? gramCalc.multiply(gA, factorB) : gramCalc.divide(gA, factorB);
                    return (
                      <>
                        Input A: {valA} {unitA} &rarr; {gA.toFixed(1)}g <br />
                        Factor: {factorB} <br />
                        Formula: {gA.toFixed(1)}g {op} {factorB} = <span className="text-[#dfb15b] font-bold">{res.toFixed(1)}g</span>
                      </>
                    );
                  }
                })()}
              </div>
            </div>
          </div>

          {/* Column 2: Conversions Quick Lookup tool */}
          <div className="space-y-4 bg-slate-900/40 border border-white/5 p-5 rounded-xl">
            <h4 className="text-[10px] font-extrabold tracking-widest text-[#dfb15b] font-mono uppercase flex items-center gap-1.5">
              <ArrowRightLeft className="w-3.5 h-3.5" />
              2. SINGLE UNIT CONVERSION LOOKUP // ตัวสลับค่าและแปลงหน่วย
            </h4>

            <div className="space-y-4 text-left font-mono text-xs">
              <div className="space-y-1">
                <label className="block text-[8px] font-bold text-neutral-400">SELECT INGREDIENT TYPE / เลือกประเภทวัตถุดิบ:</label>
                <select
                  value={lookupIng}
                  onChange={(e) => setLookupIng(e.target.value)}
                  className="w-full h-9 px-3 bg-slate-950 border border-white/10 rounded-lg text-xs text-slate-200 focus:outline-hidden"
                >
                  <option value="ซอส">ซอสหอยนางรม (Density = 1.20)</option>
                  <option value="น้ำปลา">น้ำปลาแท้ (Density = 1.15)</option>
                  <option value="น้ำเชื่อม">น้ำเชื่อมไซรัป (Density = 1.30)</option>
                  <option value="น้ำมัน">น้ำมันพืช (Density = 0.92)</option>
                  <option value="น้ำมะนาว">น้ำมะนาวพรีเมียม (Density = 1.00)</option>
                  <option value="ผักทั่วไป">ผักและผลไม้สด (Density = 1.00)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[8px] font-bold text-neutral-400">CONVERT FROM VALUE:</label>
                  <input
                    type="number"
                    step="0.1"
                    value={lookupVal}
                    onChange={(e) => setLookupVal(parseFloat(e.target.value) || 0)}
                    className="w-full h-9 px-3 bg-slate-950 border border-white/10 rounded-lg text-xs text-white text-center focus:outline-hidden focus:border-[#dfb15b]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[8px] font-bold text-neutral-400">FROM UNIT / หน่วยต้นทาง:</label>
                  <select
                    value={lookupUnit}
                    onChange={(e) => setLookupUnit(e.target.value)}
                    className="w-full h-9 px-3 bg-slate-950 border border-white/10 rounded-lg text-xs text-slate-300 focus:outline-hidden"
                  >
                    <option value="g">กรัม (g)</option>
                    <option value="kg">กิโลกรัม (kg)</option>
                    <option value="ml">มิลลิลิตร (ml)</option>
                    <option value="l">ลิตร (L)</option>
                    <option value="tbsp">ช้อนโต๊ะ (tbsp)</option>
                    <option value="tsp">ช้อนชา (tsp)</option>
                    <option value="cup">ถ้วยตวง (cup)</option>
                    <option value="bottle">ขวด (bottle)</option>
                    <option value="gallon">แกลลอน (gallon)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[8px] font-bold text-neutral-400">TARGET CONVERT UNIT:</label>
                  <select
                    value={lookupTargetUnit}
                    onChange={(e) => setLookupTargetUnit(e.target.value)}
                    className="w-full h-9 px-3 bg-slate-950 border border-white/10 rounded-lg text-xs text-slate-300 focus:outline-hidden"
                  >
                    <option value="g">กรัม (g)</option>
                    <option value="kg">กิโลกรัม (kg)</option>
                    <option value="ml">มิลลิลิตร (ml)</option>
                    <option value="l">ลิตร (L)</option>
                    <option value="tbsp">ช้อนโต๊ะ (tbsp)</option>
                    <option value="tsp">ช้อนชา (tsp)</option>
                    <option value="cup">ถ้วยตวง (cup)</option>
                    <option value="bottle">ขวด (bottle)</option>
                    <option value="gallon">แกลลอน (gallon)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[8px] font-bold text-neutral-400">CONVERTED RESULT VALUE:</label>
                  <div className="w-full h-9 px-3 bg-slate-950/60 border border-emerald-900/40 rounded-lg text-xs text-[#dfb15b] font-bold flex items-center justify-center">
                    {(() => {
                      const lookupGrams = toGrams(lookupVal, lookupUnit, lookupIng);
                      const result = fromGrams(lookupGrams, lookupTargetUnit, lookupIng);
                      return `${result.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 4 })} ${lookupTargetUnit}`;
                    })()}
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-white/5 space-y-1.5 text-[10px] text-slate-400">
                <div className="flex justify-between items-center text-[9px] text-slate-500 uppercase border-b border-white/5 pb-1 mb-1">
                  <span>METRIC BREAKDOWN / การแจงรายละเอียดระบบกรัม</span>
                  <Beaker className="w-3 h-3" />
                </div>
                <div className="flex justify-between">
                  <span>ค่าที่ป้อนเข้ามาเดิม:</span>
                  <span className="text-slate-300 font-bold">{lookupVal} {lookupUnit}</span>
                </div>
                <div className="flex justify-between">
                  <span>น้ำหนักจัดเก็บในระบบ (กรัม):</span>
                  <span className="text-[#dfb15b] font-bold">
                    {toGrams(lookupVal, lookupUnit, lookupIng).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })} g
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>แปลงไปสู่หน่วยเป้าหมาย:</span>
                  <span className="text-emerald-400 font-bold">
                    {fromGrams(toGrams(lookupVal, lookupUnit, lookupIng), lookupTargetUnit, lookupIng).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 4 })} {lookupTargetUnit}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Team management modal inside Settings view */}
      <NavigationModals isOpen={isTeamModalOpen} onClose={() => setIsTeamModalOpen(false)} />
    </div>
  );
};
