import React, { useState } from 'react';
import { useAppState } from './AppStateContext';
import { User, Phone, Briefcase, Award, ArrowLeftRight, Check, Save, UserCheck, Shield, FileSpreadsheet, LogOut } from 'lucide-react';

export const ProfileView: React.FC = () => {
  const { 
    teamMembers, 
    currentUserId, 
    setCurrentUserId, 
    updateTeamMember, 
    orders,
    logout,
    showAlert 
  } = useAppState();

  const activeUser = teamMembers.find(m => m.id === currentUserId) || teamMembers[0];

  // Form editing states
  const [name, setName] = useState(activeUser?.name || '');
  const [role, setRole] = useState(activeUser?.role || '');
  const [phone, setPhone] = useState(activeUser?.phone || '');
  const [password, setPassword] = useState(activeUser?.password || '1234');
  const [isSaved, setIsSaved] = useState(false);

  // Sync state if active user changes
  React.useEffect(() => {
    if (activeUser) {
      setName(activeUser.name);
      setRole(activeUser.role);
      setPhone(activeUser.phone);
      setPassword(activeUser.password || '1234');
      setIsSaved(false);
    }
  }, [activeUser]);

  // Calculate stats for the active user
  const userOrders = orders.filter(o => 
    o.customerName === activeUser?.name || 
    o.signatureName === activeUser?.name
  );
  
  const pendingCount = userOrders.filter(o => o.status === 'pending').length;
  const receivedCount = userOrders.filter(o => o.status === 'received').length;
  const totalValue = userOrders.reduce((sum, o) => sum + o.grandTotal, 0);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role.trim()) {
      showAlert('กรุณากรอกชื่อและบทบาทให้ครบถ้วน', 'ข้อมูลไม่ครบถ้วน');
      return;
    }
    if (!password.trim()) {
      showAlert('รหัสผ่านต้องไม่เป็นค่าว่าง', 'ข้อมูลไม่ถูกต้อง');
      return;
    }
    
    updateTeamMember(activeUser.id, {
      name: name.trim(),
      role: role.trim(),
      phone: phone.trim(),
      password: password.trim()
    });

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
    showAlert('บันทึกการแก้ไขโปรไฟล์และรหัสผ่านเสร็จสิ้น', 'ปรับปรุงข้อมูลแล้ว');
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div>
        <h2 className="text-xl font-extrabold tracking-tight uppercase font-mono">
          USER PROFILE // <span className="text-[#FF3E00]">ข้อมูลส่วนบุคคล & บทบาทหน้าที่</span>
        </h2>
        <p className="text-xs text-neutral-500 font-mono">
          จัดการโปรไฟล์การเข้าใช้ระบบ ตรวจสอบประวัติการเซ็นรับพัสดุและรายการจัดสั่งของเชฟ
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Profile Card */}
        <div className="bg-[#0D0D0D] border border-white/5 p-6 text-left flex flex-col justify-between relative overflow-hidden">
          {/* Decorative background logo */}
          <div className="absolute -right-10 -bottom-10 opacity-[0.02] pointer-events-none">
            <User className="w-64 h-64 text-white" />
          </div>

          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div className="p-4 bg-[#FF3E00]/10 border border-[#FF3E00]/20 text-[#FF3E00]">
                <UserCheck className="w-8 h-8" />
              </div>
              <span className="bg-neutral-900 border border-white/5 px-2.5 py-1 text-[9px] font-mono font-bold tracking-wider text-neutral-400 uppercase">
                ID: {activeUser?.id}
              </span>
            </div>

            <div>
              <h3 className="text-lg font-bold text-white font-sans">{activeUser?.name || 'ไม่มีรายชื่อ'}</h3>
              <p className="text-xs text-[#FF3E00] font-mono uppercase tracking-wider font-bold mt-1 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" />
                {activeUser?.role || 'ไม่ระบุตำแหน่ง'}
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-white/5 text-xs font-mono text-neutral-400">
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-neutral-600 shrink-0" />
                <span>เบอร์โทร: {activeUser?.phone || 'ไม่ระบุ'}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Briefcase className="w-4 h-4 text-neutral-600 shrink-0" />
                <span>สิทธิ์ระบบ: CHEF & PURCHASER LEVEL</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Award className="w-4 h-4 text-neutral-600 shrink-0" />
                <span>สถานะระบบ: ACTIVE SECURE SESSION</span>
              </div>
            </div>
          </div>

          {/* Quick switcher */}
          <div className="mt-8 pt-6 border-t border-white/5 space-y-3">
            <label className="block text-[10px] font-bold text-neutral-400 font-mono uppercase flex items-center gap-1.5">
              <ArrowLeftRight className="w-3.5 h-3.5 text-[#FF3E00]" />
              SWITCH PROFILE // สลับผู้ใช้งานด่วน
            </label>
            <select
              value={currentUserId}
              onChange={(e) => setCurrentUserId(e.target.value)}
              className="w-full h-10 px-3 bg-[#050505] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00] cursor-pointer"
            >
              {teamMembers.map(m => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.role})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Middle Column: Activity Stats */}
        <div className="bg-[#0D0D0D] border border-white/5 p-6 text-left space-y-6">
          <div className="pb-3 border-b border-white/5">
            <h3 className="text-xs font-bold tracking-tight uppercase font-mono flex items-center gap-1.5 text-neutral-300">
              <FileSpreadsheet className="w-4 h-4 text-[#FF3E00]" />
              WORK ACTIVITY METRICS // ประวัติการปฏิบัติงาน
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-4 font-mono">
            <div className="p-4 bg-[#050505] border border-white/5">
              <span className="text-[9px] text-neutral-500 uppercase block">Pending Orders // บิลรอตรวจ</span>
              <span className="text-2xl font-bold text-amber-500 block mt-2">{pendingCount} บิล</span>
            </div>
            
            <div className="p-4 bg-[#050505] border border-white/5">
              <span className="text-[9px] text-neutral-500 uppercase block">Received POs // เซ็นรับแล้ว</span>
              <span className="text-2xl font-bold text-emerald-500 block mt-2">{receivedCount} บิล</span>
            </div>

            <div className="p-4 bg-[#050505] border border-white/5 col-span-2">
              <span className="text-[9px] text-neutral-500 uppercase block">Total Procurement Value // มูลค่าจัดซื้อรวม</span>
              <span className="text-xl font-bold text-white block mt-2">฿{totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          </div>

          <div className="p-3 bg-neutral-900/50 border border-white/5 text-[10px] text-neutral-500 leading-relaxed font-sans">
            💡 <strong className="text-neutral-300">ระเบียบปฏิบัติด้านความปลอดภัย:</strong> โปรไฟล์ของคุณใช้สำหรับสร้างลายเซ็นอิเล็กทรอนิกส์เมื่อตรวจสอบรับสินค้าเข้าจริง และผูกกับการออกเอกสารจัดสั่งซื้อ กรุณารักษารหัสเข้าใช้งานระบบเพื่อความโปร่งใสของข้อมูลพัสดุครัว
          </div>
        </div>

        {/* Right Column: Edit Profile Details */}
        <div className="bg-[#0D0D0D] border border-white/5 p-6 text-left">
          <div className="pb-3 border-b border-white/5 mb-6">
            <h3 className="text-xs font-bold tracking-tight uppercase font-mono flex items-center gap-1.5 text-neutral-300">
              <User className="w-4 h-4 text-[#FF3E00]" />
              EDIT PERSONAL INFO // แก้ไขข้อมูลส่วนบุคคล
            </h3>
          </div>

          <form onSubmit={handleSave} className="space-y-4 font-mono">
            <div className="space-y-1">
              <label className="block text-[9px] font-bold text-neutral-400">FULL NAME / ชื่อ-นามสกุล *</label>
              <input 
                type="text" 
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setIsSaved(false);
                }}
                className="w-full h-9 px-3 bg-[#050505] border border-white/10 text-xs text-white focus:outline-hidden focus:border-[#FF3E00]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[9px] font-bold text-neutral-400">ROLE / บทบาทหน้าที่ *</label>
              <select 
                value={role}
                onChange={(e) => {
                  setRole(e.target.value);
                  setIsSaved(false);
                }}
                className="w-full h-9 px-3 bg-[#050505] border border-white/10 text-xs text-white focus:outline-hidden focus:border-[#FF3E00]"
              >
                <option value="ผู้จัดการร้าน">ผู้จัดการร้าน</option>
                <option value="หัวหน้าพ่อครัว">หัวหน้าพ่อครัว</option>
                <option value="พนักงานจัดซื้อ">พนักงานจัดซื้อ</option>
                <option value="ผู้ตรวจรับสินค้า">ผู้ตรวจรับสินค้า</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[9px] font-bold text-neutral-400">PHONE NUMBER / เบอร์โทรศัพท์</label>
              <input 
                type="text" 
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setIsSaved(false);
                }}
                placeholder="08X-XXX-XXXX"
                className="w-full h-9 px-3 bg-[#050505] border border-white/10 text-xs text-white focus:outline-hidden focus:border-[#FF3E00]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[9px] font-bold text-neutral-400 uppercase">LOGIN PASSWORD / รหัสผ่านเข้าระบบ *</label>
              <input 
                type="text" 
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setIsSaved(false);
                }}
                placeholder="กรอกรหัสผ่านเข้าระบบ"
                className="w-full h-9 px-3 bg-[#050505] border border-white/10 text-xs text-white focus:outline-hidden focus:border-[#FF3E00] tracking-widest font-bold"
              />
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
                  SAVED SUCCESSFULLY // บันทึกเสร็จแล้ว
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  SAVE CHANGES // บันทึกการแก้ไข
                </>
              )}
            </button>

            <div className="pt-4 border-t border-white/5 mt-4">
              <button
                type="button"
                onClick={logout}
                className="w-full h-10 border border-white/10 hover:border-[#FF3E00] bg-transparent hover:bg-[#FF3E00]/10 text-neutral-400 hover:text-white font-mono text-xs font-bold uppercase transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-[#FF3E00]" />
                LOGOUT FROM SESSION // ออกจากระบบ
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
