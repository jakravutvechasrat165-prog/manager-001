import React from 'react';
import { AppStateProvider, useAppState } from './components/AppStateContext';
import { Navigation } from './components/Navigation';
import { DashboardView } from './components/DashboardView';
import { InventoryView } from './components/InventoryView';
import { RecipesView } from './components/RecipesView';
import { SuppliersView } from './components/SuppliersView';
import { CheckoutView } from './components/CheckoutView';
import { InvoiceShareView } from './components/InvoiceShareView';
import { ProfileView } from './components/ProfileView';
import { SettingsView } from './components/SettingsView';
import { BottomNavigation } from './components/BottomNavigation';
import { LoginView } from './components/LoginView';
import { motion, AnimatePresence } from 'motion/react';

const MainAppContent: React.FC = () => {
  const { activeTab, isAuthenticated } = useAppState();

  if (!isAuthenticated) {
    return <LoginView />;
  }

  // Map active tab to component
  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'inventory':
        return <InventoryView />;
      case 'recipes':
        return <RecipesView />;
      case 'suppliers':
        return <SuppliersView />;
      case 'checkout':
        return <CheckoutView />;
      case 'orders':
        return <InvoiceShareView />;
      case 'profile':
        return <ProfileView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-[#e2e8f0] flex flex-col selection:bg-[#dfb15b]/30 selection:text-[#dfb15b] pb-20 md:pb-24">
      {/* Navigation Header */}
      <Navigation />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="w-full"
            id={`tab-pane-${activeTab}`}
          >
            {renderTabContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer copyright info */}
      <footer className="border-t border-white/5 py-6 bg-[#0f172a] text-center text-[10px] text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p>© 2026 PREMIO KITCHEN SERVICES. ALL RIGHTS RESERVED.</p>
          <div className="flex gap-4">
            <span className="hover:text-slate-400 cursor-help" title="ระบบจัดซื้อวัตถุดิบครัวพรีเมียม">PREMIO HUB v1.0.4</span>
            <span>•</span>
            <span className="text-[#dfb15b] font-bold">OFFLINE PERSISTENT SECURE</span>
          </div>
        </div>
      </footer>

      {/* Sticky Bottom Navigation Bar */}
      <BottomNavigation />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AppStateProvider>
      <MainAppContent />
    </AppStateProvider>
  );
};

export default App;
