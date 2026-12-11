import { useEffect, useState } from 'react';
import { FlaskConical, LayoutDashboard, Users, FilePlus2, ClipboardList, BookText } from 'lucide-react';
import Dashboard from '@/views/Dashboard';
import Patients from '@/views/Patients';
import NewOrder from '@/views/NewOrder';
import Orders from '@/views/Orders';
import TestCatalog from '@/views/TestCatalog';
import ReportView from '@/views/ReportView';

type View = 'dashboard' | 'patients' | 'new-order' | 'orders' | 'tests' | 'report';

const NAV: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'new-order', label: 'New Order', icon: FilePlus2 },
  { id: 'orders', label: 'Orders', icon: ClipboardList },
  { id: 'patients', label: 'Patients', icon: Users },
  { id: 'tests', label: 'Test Catalog', icon: BookText },
];

export default function App() {
  const [view, setView] = useState<View>('dashboard');
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  function openReport(orderId: string) {
    setActiveOrderId(orderId);
    setView('report');
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-teal-900 text-white shadow-md print:hidden">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-700 ring-1 ring-teal-500/50">
              <FlaskConical className="h-6 w-6" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-semibold tracking-wide">PR LIFE LABS</p>
              <p className="text-xs text-teal-200">Diagnostic Laboratory, Phagwara</p>
            </div>
          </div>
          <nav className="ml-auto flex items-center gap-1 overflow-x-auto">
            {NAV.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setView(id)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  view === id || (view === 'report' && id === 'orders')
                    ? 'bg-white/15 text-white'
                    : 'text-teal-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 print:max-w-none print:p-0">
        {view === 'dashboard' && (
          <Dashboard
            onNewOrder={() => setView('new-order')}
            onOpenReport={openReport}
          />
        )}
        {view === 'patients' && <Patients />}
        {view === 'new-order' && (
          <NewOrder
            onCreated={(orderId) => {
              setView('orders');
              void orderId;
            }}
          />
        )}
        {view === 'orders' && <Orders onOpenReport={openReport} />}
        {view === 'tests' && <TestCatalog />}
        {view === 'report' && activeOrderId && (
          <ReportView orderId={activeOrderId} onBack={() => setView('orders')} />
        )}
      </main>
    </div>
  );
}
