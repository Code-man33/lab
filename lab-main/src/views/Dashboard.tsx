import { useEffect, useState } from 'react';
import { CalendarDays, Users, ClipboardList, IndianRupee, Plus, FileText, LoaderCircle } from 'lucide-react';
import { listOrders, listPatients, listTests } from '@/lib/api';
import type { OrderWithDetails } from '@/lib/types';
import { formatINR, formatDate } from '@/lib/format';
import { StatusBadge } from '@/components/ui';

interface Props {
  onNewOrder: () => void;
  onOpenReport: (orderId: string) => void;
}

export default function Dashboard({ onNewOrder, onOpenReport }: Props) {
  const [orders, setOrders] = useState<OrderWithDetails[]>([]);
  const [patientCount, setPatientCount] = useState(0);
  const [testCount, setTestCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [o, p, t] = await Promise.all([listOrders(), listPatients(), listTests()]);
        setOrders(o);
        setPatientCount(p.length);
        setTestCount(t.length);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load data');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const today = new Date().toDateString();
  const todaysOrders = orders.filter((o) => new Date(o.created_at).toDateString() === today);
  const todayRevenue = todaysOrders.reduce((s, o) => s + Number(o.total_amount), 0);
  const pending = orders.filter((o) => o.status !== 'completed').length;

  const stats = [
    { label: "Today's Orders", value: String(todaysOrders.length), icon: CalendarDays, tint: 'bg-teal-50 text-teal-700' },
    { label: "Today's Revenue", value: formatINR(todayRevenue), icon: IndianRupee, tint: 'bg-emerald-50 text-emerald-700' },
    { label: 'Pending Reports', value: String(pending), icon: ClipboardList, tint: 'bg-amber-50 text-amber-700' },
    { label: 'Total Patients', value: String(patientCount), icon: Users, tint: 'bg-sky-50 text-sky-700' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500">Overview of laboratory activity</p>
        </div>
        <button
          onClick={onNewOrder}
          className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
        >
          <Plus className="h-4 w-4" /> New Patient Order
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-24 text-slate-400">
          <LoaderCircle className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map(({ label, value, icon: Icon, tint }) => (
              <div key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg ${tint}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <p className="text-2xl font-bold text-slate-900">{value}</p>
                <p className="text-sm text-slate-500">{label}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="font-semibold text-slate-900">Recent Orders</h2>
            </div>
            {orders.length === 0 ? (
              <div className="px-5 py-12 text-center text-sm text-slate-500">
                No orders yet. Create your first patient order to get started.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                      <th className="px-5 py-3 font-medium">Order No.</th>
                      <th className="px-5 py-3 font-medium">Patient</th>
                      <th className="px-5 py-3 font-medium">Date</th>
                      <th className="px-5 py-3 font-medium">Tests</th>
                      <th className="px-5 py-3 font-medium">Amount</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 8).map((o) => (
                      <tr key={o.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                        <td className="px-5 py-3 font-mono text-xs font-medium text-teal-800">{o.order_no}</td>
                        <td className="px-5 py-3">
                          <p className="font-medium text-slate-900">{o.patient.name}</p>
                          <p className="text-xs text-slate-500">{o.patient.lab_id}</p>
                        </td>
                        <td className="px-5 py-3 text-slate-600">{formatDate(o.created_at)}</td>
                        <td className="px-5 py-3 text-slate-600">{o.tests?.length ?? 0}</td>
                        <td className="px-5 py-3 font-medium text-slate-900">{formatINR(Number(o.total_amount))}</td>
                        <td className="px-5 py-3"><StatusBadge status={o.status} /></td>
                        <td className="px-5 py-3 text-right">
                          <button
                            onClick={() => onOpenReport(o.id)}
                            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-teal-700 hover:bg-teal-50"
                          >
                            <FileText className="h-3.5 w-3.5" /> Report
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
