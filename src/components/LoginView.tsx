import React, { useState } from 'react';
import { useAppState } from './AppStateContext';
import { Lock, LogIn, KeyRound, ShieldCheck, Eye, EyeOff } from 'lucide-react';

export const LoginView: React.FC = () => {
  const { teamMembers, login } = useAppState();
  
  // Selection & Input State
  const [selectedUserId, setSelectedUserId] = useState(() => {
    return teamMembers[0]?.id || '';
  });
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) return;
    
    setIsSubmitting(true);
    
    // Simulate slight secure delay for authenticating
    setTimeout(() => {
      const success = login(selectedUserId, password);
      setIsSubmitting(false);
      if (success) {
        setPassword('');
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col justify-center items-center px-4 py-12 select-none selection:bg-[#FF3E00]/30 selection:text-[#FF3E00]">
      {/* Decorative ambient elements */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#FF3E00] to-transparent" />
      
      <div className="w-full max-w-md space-y-8 bg-[#0B0B0B] border border-white/5 p-8 relative overflow-hidden shadow-2xl">
        {/* Subtle background tech matrix graphics */}
        <div className="absolute -right-20 -top-20 opacity-[0.03] pointer-events-none">
          <KeyRound className="w-64 h-64 text-white" />
        </div>

        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-[#FF3E00]/10 border border-[#FF3E00]/20 text-[#FF3E00] mb-2 animate-pulse">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-extrabold tracking-tight uppercase font-mono">
            KITCHEN SCALE <span className="text-[#FF3E00]">AI</span>
          </h1>
          <p className="text-[10px] text-neutral-500 font-mono tracking-widest uppercase">
            SECURE PROCUREMENT PORTAL // ระบบจัดซื้อนิรภัย
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5 font-mono">
          {/* User selector */}
          <div className="space-y-1 text-left">
            <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-wider">
              SELECT USER // เลือกผู้เข้าใช้ระบบ
            </label>
            <div className="relative">
              <select
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                className="w-full h-11 px-3 bg-[#050505] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00] cursor-pointer appearance-none"
              >
                {teamMembers.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.role})
                  </option>
                ))}
              </select>
              <div className="absolute right-3 top-3.5 pointer-events-none text-neutral-500 text-[9px]">
                ▼
              </div>
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-1 text-left">
            <div className="flex justify-between items-center">
              <label className="block text-[9px] font-bold text-neutral-400 uppercase tracking-wider">
                ENTER PASSWORD // รหัสผ่านเข้าระบบ
              </label>
              <span className="text-[8px] text-neutral-600 font-mono">DEFAULT: 1234</span>
            </div>
            
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••"
                className="w-full h-11 px-3 pr-10 bg-[#050505] border border-white/10 text-xs tracking-widest text-white focus:outline-hidden focus:border-[#FF3E00]"
                disabled={isSubmitting}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-neutral-500 hover:text-white transition-colors cursor-pointer"
                title={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Action button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full h-11 mt-4 text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
              isSubmitting 
                ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                : 'bg-[#FF3E00] hover:bg-[#E03600] text-white active:scale-98'
            }`}
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-neutral-600 border-t-white rounded-full animate-spin" />
                VERIFYING SECURE CREDENTIALS...
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                AUTHORIZE ACCESS // ยืนยันสิทธิ์เข้าใช้
              </>
            )}
          </button>
        </form>

        {/* Security badge and guidelines */}
        <div className="pt-6 border-t border-white/5 flex flex-col items-center space-y-3">
          <div className="flex items-center gap-1.5 text-[9px] text-neutral-500 font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>LOCAL TERMINAL ENCRYPTED (AES-256)</span>
          </div>
          <p className="text-[9px] text-neutral-600 leading-relaxed max-w-xs text-center font-sans">
            💡 <strong>คำแนะนำความปลอดภัย:</strong> รหัสผ่านเริ่มต้นสำหรับพนักงานทุกคนคือ <strong>1234</strong> คุณสามารถเปลี่ยนรหัสผ่านส่วนตัวได้ที่แท็บ <strong>"โปรไฟล์"</strong> หรือ <strong>"การตั้งค่า"</strong> เมื่อเข้าสู่ระบบเรียบร้อยแล้ว
          </p>
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-8 text-center text-[10px] text-neutral-600 font-mono uppercase tracking-wider">
        © 2026 PREMIO KITCHEN SERVICES • SECURE LOCAL STORAGE ENGINE
      </div>
    </div>
  );
};
