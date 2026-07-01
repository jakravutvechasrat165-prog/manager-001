import React from 'react';
import { useAppState } from './AppStateContext';
import { Home, User, Settings } from 'lucide-react';
import { motion } from 'motion/react';

export const BottomNavigation: React.FC = () => {
  const { activeTab, setActiveTab } = useAppState();

  const navItems = [
    {
      id: 'dashboard',
      label: 'หน้าหลัก',
      subLabel: 'HOME',
      icon: Home,
    },
    {
      id: 'profile',
      label: 'โปรไฟล์',
      subLabel: 'PROFILE',
      icon: User,
    },
    {
      id: 'settings',
      label: 'การตั้งค่า',
      subLabel: 'SETTINGS',
      icon: Settings,
    },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#070707]/95 backdrop-blur-md border-t border-white/10 h-16 md:h-18 shadow-2xl shadow-black/80 flex items-center justify-around px-6 transition-all duration-300">
      <div className="max-w-xl w-full flex items-center justify-between mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = 
            item.id === 'dashboard' 
              ? activeTab === 'dashboard' || activeTab === 'inventory' || activeTab === 'recipes' || activeTab === 'suppliers' || activeTab === 'checkout' || activeTab === 'orders'
              : activeTab === item.id;

          // If the item is profile, check if activeTab is profile. Same for settings.
          const isDirectActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => {
                // If dashboard is clicked, send to 'dashboard'
                setActiveTab(item.id);
              }}
              className="relative flex flex-col items-center justify-center py-1.5 px-6 rounded-lg transition-all cursor-pointer group text-center select-none outline-hidden min-w-[80px]"
              id={`bottom-nav-${item.id}`}
            >
              {/* Highlight background on active */}
              {isDirectActive && (
                <motion.div
                  layoutId="activeBottomTabBg"
                  className="absolute inset-0 bg-[#dfb15b]/10 border-t-2 border-[#dfb15b] rounded-none -mt-[9px]"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}

              {/* Icon with interactive animations */}
              <div className="relative z-10 flex flex-col items-center">
                <Icon 
                  className={`w-5 h-5 transition-transform duration-300 ${
                    isActive 
                      ? 'text-[#dfb15b] scale-110' 
                      : 'text-neutral-500 group-hover:text-neutral-300 group-hover:scale-105'
                  }`} 
                />
                
                {/* Visual marker/dot below active icons */}
                {isActive && (
                  <span className="w-1 h-1 rounded-full bg-[#dfb15b] mt-1 block animate-pulse" />
                )}
              </div>

              {/* Dual-language Labels */}
              <span 
                className={`text-[10px] font-medium tracking-tight font-sans mt-0.5 z-10 transition-colors duration-200 ${
                  isActive ? 'text-white font-bold' : 'text-neutral-500 group-hover:text-neutral-300'
                }`}
              >
                {item.label}
              </span>
              <span 
                className={`text-[7px] font-mono tracking-widest z-10 transition-colors duration-200 ${
                  isActive ? 'text-[#dfb15b]' : 'text-neutral-600'
                }`}
              >
                {item.subLabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
