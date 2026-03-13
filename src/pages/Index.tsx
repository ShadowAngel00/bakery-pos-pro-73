import { useState } from 'react';
import { POSScreen } from '@/components/pos/POSScreen';
import { SalesHistory } from '@/components/pos/SalesHistory';
import { Statistics } from '@/components/pos/Statistics';
import { DailyReport } from '@/components/pos/DailyReport';
import { ProductManagement } from '@/components/pos/ProductManagement';
import { SuppliersList } from '@/components/pos/SuppliersList';
import { usePOS } from '@/context/POSContext';
import {
  Monitor, BarChart3, FileText, Package, Truck, Clock, LogOut,
} from 'lucide-react';

type View = 'pos' | 'history' | 'stats' | 'daily' | 'products' | 'suppliers';

const navItems: { id: View; label: string; icon: typeof Monitor }[] = [
  { id: 'pos', label: 'Cassa', icon: Monitor },
  { id: 'daily', label: 'Giornata', icon: Clock },
  { id: 'history', label: 'Archivio', icon: FileText },
  { id: 'stats', label: 'Statistiche', icon: BarChart3 },
  { id: 'products', label: 'Prodotti', icon: Package },
  { id: 'suppliers', label: 'Fornitori', icon: Truck },
];

export default function Index() {
  const [view, setView] = useState<View>('pos');
  const { closeRegister, register } = usePOS();

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <div className="w-16 lg:w-48 flex-shrink-0 flex flex-col bg-card border-r border-border">
        <div className="p-3 lg:p-4 border-b border-border">
          <h1 className="hidden lg:block text-sm font-bold text-primary">Bakery ECFoP</h1>
          <span className="lg:hidden text-lg font-bold text-primary block text-center">B</span>
        </div>
        <nav className="flex-1 py-2">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center gap-3 px-3 lg:px-4 py-2.5 text-sm transition-colors ${
                view === item.id
                  ? 'bg-primary/10 text-primary border-r-2 border-primary font-semibold'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
              }`}
            >
              <item.icon className="w-4 h-4 flex-shrink-0 mx-auto lg:mx-0" />
              <span className="hidden lg:inline">{item.label}</span>
            </button>
          ))}
        </nav>
        {register.isOpen && (
          <div className="p-2 border-t border-border">
            <button
              onClick={closeRegister}
              className="w-full flex items-center justify-center lg:justify-start gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-destructive hover:bg-destructive/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden lg:inline">Chiudi Cassa</span>
            </button>
          </div>
        )}
      </div>

      {/* Main content */}
      <div className="flex-1 min-w-0 overflow-hidden">
        {view === 'pos' && <POSScreen />}
        {view === 'history' && <SalesHistory />}
        {view === 'stats' && <Statistics />}
        {view === 'daily' && <DailyReport />}
        {view === 'products' && <ProductManagement />}
        {view === 'suppliers' && <SuppliersList />}
      </div>
    </div>
  );
}
