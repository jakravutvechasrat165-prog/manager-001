import React, { useState } from 'react';
import { useAppState } from './AppStateContext';
import { X, UserPlus, Trash2, Edit2, Check } from 'lucide-react';

interface NavigationModalsProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NavigationModals: React.FC<NavigationModalsProps> = ({ isOpen, onClose }) => {
  const { teamMembers, addTeamMember, updateTeamMember, deleteTeamMember, showConfirm } = useAppState();
  
  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add');
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  if (!isOpen) return null;

  const handleOpenAdd = () => {
    setName('');
    setRole('พนักงานจัดซื้อ');
    setPhone('');
    setPassword('1234');
    setFormMode('add');
    setIsFormOpen(true);
  };

  const handleOpenEdit = (id: string) => {
    const member = teamMembers.find(t => t.id === id);
    if (!member) return;
    setName(member.name);
    setRole(member.role);
    setPhone(member.phone);
    setPassword(member.password || '1234');
    setEditingId(id);
    setFormMode('edit');
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !role) return;

    if (formMode === 'add') {
      addTeamMember(name, role, phone, password);
    } else if (formMode === 'edit' && editingId) {
      updateTeamMember(editingId, { name, role, phone, password });
    }

    setIsFormOpen(false);
    setName('');
    setRole('');
    setPhone('');
    setPassword('');
    setEditingId(null);
  };

  const handleDelete = (id: string, nameStr: string) => {
    showConfirm(
      `⚠️ คุณแน่ใจหรือไม่ที่จะลบข้อมูลผู้ใช้นี้ออกจากฐานข้อมูล: ${nameStr}?`,
      () => {
        deleteTeamMember(id);
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4 animate-fade-in">
      <div className="bg-[#0A0A0A] border border-white/10 w-full max-w-lg p-6 relative flex flex-col max-h-[90vh]">
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-1 hover:bg-white/5 text-neutral-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="mb-6">
          <h2 className="text-base font-bold tracking-tight uppercase font-mono">
            TEAM MANAGEMENT // <span className="text-[#FF3E00]">บัญชีรายชื่อทีมงาน</span>
          </h2>
          <p className="text-[10px] text-neutral-500 font-mono tracking-wide">
            จัดการบัญชีรายชื่อพนักงานจัดซื้อและพ่อครัวเพื่อระบบเซ็นรับของและใบสั่งซื้อด่วน
          </p>
        </div>

        {/* Main List & Form Area */}
        <div className="space-y-4 overflow-y-auto flex-1 pr-1">
          {isFormOpen ? (
            <form onSubmit={handleSubmit} className="p-4 border border-[#FF3E00]/30 bg-[#121212] space-y-3.5">
              <h3 className="text-xs font-bold font-mono text-[#FF3E00] uppercase">
                {formMode === 'add' ? 'ADD NEW MEMBER // เพิ่มทีมงานใหม่' : 'EDIT MEMBER // แก้ไขข้อมูลทีมงาน'}
              </h3>
              
              <div className="space-y-1">
                <label className="block text-[9px] font-bold text-neutral-400 font-mono">ชื่อ-นามสกุล *</label>
                <input 
                  type="text" 
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="เช่น นายสมบูรณ์ สั่งเก่ง"
                  className="w-full h-9 px-3 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[9px] font-bold text-neutral-400 font-mono">ตำแหน่ง/บทบาท *</label>
                  <select 
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full h-9 px-3 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                  >
                    <option value="ผู้จัดการร้าน">ผู้จัดการร้าน</option>
                    <option value="หัวหน้าพ่อครัว">หัวหน้าพ่อครัว</option>
                    <option value="พนักงานจัดซื้อ">พนักงานจัดซื้อ</option>
                    <option value="ผู้ตรวจรับสินค้า">ผู้ตรวจรับสินค้า</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[9px] font-bold text-neutral-400 font-mono">เบอร์โทรศัพท์</label>
                  <input 
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="เช่น 089-999-9999"
                    className="w-full h-9 px-3 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[9px] font-bold text-neutral-400 font-mono">รหัสผ่านเข้าใช้ระบบ * (LOGIN PASSWORD)</label>
                <input 
                  type="text"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="เช่น 1234"
                  className="w-full h-9 px-3 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button 
                  type="button" 
                  onClick={() => setIsFormOpen(false)}
                  className="px-3 h-8 bg-neutral-900 border border-white/10 text-[10px] text-neutral-400 font-mono hover:text-white cursor-pointer"
                >
                  CANCEL // ยกเลิก
                </button>
                <button 
                  type="submit" 
                  className="px-4 h-8 bg-[#FF3E00] text-white text-[10px] font-mono font-bold hover:bg-[#E03600] cursor-pointer flex items-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" /> SAVE // บันทึก
                </button>
              </div>
            </form>
          ) : (
            <div className="flex justify-between items-center pb-2 border-b border-white/5">
              <span className="text-[10px] font-mono text-neutral-400 font-bold uppercase">
                {teamMembers.length} Members listed // สมาชิกทั้งหมด
              </span>
              <button
                onClick={handleOpenAdd}
                className="px-3 py-1 bg-white text-black hover:bg-neutral-200 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" /> ADD MEMBER // เพิ่มรายชื่อ
              </button>
            </div>
          )}

          <div className="space-y-2 max-h-[40vh] overflow-y-auto pr-1">
            {teamMembers.map((member) => (
              <div 
                key={member.id} 
                className="p-3 bg-neutral-900/50 border border-white/5 flex items-center justify-between gap-4 hover:border-white/10 transition-colors"
              >
                <div className="text-left">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{member.name}</span>
                    <span className="px-1.5 py-0.5 bg-neutral-800 text-[8px] text-neutral-400 font-mono uppercase tracking-wider font-bold">
                      {member.role}
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:gap-4 mt-0.5 text-[10px] text-neutral-500 font-mono">
                    <span>โทร: {member.phone || 'ไม่ระบุ'}</span>
                    <span className="text-[#FF3E00]/80">รหัสผ่าน: {member.password || '1234'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleOpenEdit(member.id)}
                    className="p-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white transition-colors cursor-pointer"
                    title="แก้ไขข้อมูล"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(member.id, member.name)}
                    className="p-1.5 bg-neutral-850 hover:bg-rose-950 hover:text-rose-400 text-neutral-500 transition-colors cursor-pointer"
                    title="ลบข้อมูล"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
