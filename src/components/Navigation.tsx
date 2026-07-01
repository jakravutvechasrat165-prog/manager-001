import React from 'react';
import { useAppState } from './AppStateContext';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  BookOpen, 
  Users, 
  ShoppingCart, 
  Receipt,
  UserCheck,
  Settings,
  LogOut
} from 'lucide-react';

interface NavigationProps {}

export const Navigation: React.FC<NavigationProps> = () => {
  const { activeTab, setActiveTab, teamMembers, currentUserId, logout, cart } = useAppState();

  const activeUser = teamMembers.find(m => m.id === currentUserId) || teamMembers[0];

  const tabs = [
    { id: 'dashboard', label: 'แดชบอร์ด', icon: LayoutDashboard },
    { id: 'inventory', label: 'ระบบจัดซื้อรวม', icon: ShoppingBag },
    { id: 'recipes', label: 'สูตรอาหาร', icon: BookOpen },
    { id: 'suppliers', label: 'ซัพพลายเออร์', icon: Users },
    { id: 'checkout', label: 'บิลจัดสั่งซื้อ', icon: ShoppingCart, badge: cart.length > 0 ? cart.length : undefined },
    { id: 'orders', label: 'ประวัติ & ตรวจรับ', icon: Receipt },
  ];

  return (
    <header className="border-b border-white/10 bg-[#0A0A0A] sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo / Branding */}
        <div className="flex items-center gap-2.5">
          <div className="bg-[#dfb15b] w-2.5 h-8 rounded-sm"></div>
          <div>
            <h1 className="text-sm font-bold tracking-tight uppercase font-mono text-slate-100">
              PREMIO KITCHEN <span className="text-[#dfb15b]">OS</span>
            </h1>
            <p className="text-[9px] text-slate-400 font-mono tracking-widest uppercase">
              Purchasing & Supply Hub
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <nav className="hidden md:flex items-center h-full">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 h-16 text-xs font-medium border-b-2 transition-all relative ${
                  isActive 
                    ? 'border-[#dfb15b] text-[#dfb15b] bg-slate-800/40 font-bold' 
                    : 'border-transparent text-slate-400 hover:text-white hover:bg-slate-800/20'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#dfb15b]' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span className="bg-[#dfb15b] text-slate-950 font-mono text-[9px] font-black h-4 px-1.5 flex items-center justify-center rounded-full shrink-0">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Switcher / User Profile */}
        <div className="flex items-center gap-2">
          {/* User selector */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 gap-2.5">
            <div 
              onClick={() => setActiveTab('profile')}
              className={`text-left cursor-pointer hover:opacity-80 transition-opacity flex items-center gap-2 ${activeTab === 'profile' ? 'text-[#dfb15b]' : ''}`}
              title="ดูโปรไฟล์ส่วนตัว"
            >
              <UserCheck className={`w-3.5 h-3.5 ${activeTab === 'profile' ? 'text-[#dfb15b]' : 'text-slate-400'}`} />
              <div>
                <p className="text-[10px] font-black leading-tight text-slate-200">{activeUser?.name || 'ไม่มีชื่อ'}</p>
                <p className="text-[8px] font-mono text-slate-400 uppercase tracking-wider">{activeUser?.role || 'บทบาท'}</p>
              </div>
            </div>
            
            <button
              onClick={logout}
              className="border-l border-slate-800 pl-2.5 text-[10px] text-slate-400 hover:text-[#dfb15b] font-mono flex items-center gap-1 transition-colors cursor-pointer"
              title="ออกจากระบบ"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden sm:inline text-rose-400 hover:text-rose-300">LOGOUT</span>
            </button>
          </div>

          <button
            onClick={() => setActiveTab('settings')}
            className={`p-2 rounded-lg border transition-all cursor-pointer ${
              activeTab === 'settings' 
                ? 'border-[#dfb15b] bg-[#dfb15b]/10 text-[#dfb15b]' 
                : 'border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white'
            }`}
            title="การตั้งค่าระบบจัดซื้อ"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mobile Navigation bar */}
      <div className="md:hidden flex overflow-x-auto border-t border-slate-800 bg-slate-900 scrollbar-none">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center gap-1 min-w-[70px] flex-1 py-2 text-[10px] transition-all ${
                isActive ? 'text-[#dfb15b] bg-slate-800/40 font-bold' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <div className="relative">
                <Icon className="w-4 h-4" />
                {tab.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2 bg-[#dfb15b] text-slate-950 font-mono text-[8px] font-black h-3 px-1 flex items-center justify-center rounded-full shrink-0">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="font-medium text-[8px] truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
