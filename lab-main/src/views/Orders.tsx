import { useEffect, useState } from 'react';
import { LoaderCircle, FileText, Search, ChevronDown } from 'lucide-react';
import { listOrders, updateOrderStatus } from '@/lib/api';
import type { OrderStatus, OrderWithDetails } from '@/lib/types';
import { formatINR, formatDateTime } from '@/lib/format';
import { StatusBadge } from '@/components/ui';

interface Props {
  onOpenReport: (orderId: string) => void;
}

const STATUSES: OrderStatus[] = ['pending', 'sample_collected', 'in_progress', 'completed'];

export default function Orders({ onOpenReport }: Props) {
  const [orders, setOrders] = useState<OrderWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [expanded, setExpanded] = useState<string | null>(null);

  async function load() {
    try {
      setOrders(await listOrders());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function changeStatus(order: OrderWithDetails, status: OrderStatus) {
    setError(null);
    try {
      await updateOrderStatus(order.id, status);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update status');
    }
  }

  const filtered = orders.filter((o) => {
    if (statusFilter !== 'all' && o.status !== statusFilter) return false;
    const q = query.toLowerCase();
    return (
      o.order_no.toLowerCase().includes(q) ||
      o.patient.name.toLowerCase().includes(q) ||
      o.patient.lab_id.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Orders</h1>
          <p className="text-sm text-slate-500">Track sample collection, testing and reports</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | OrderStatus)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
          >
            <option value="all">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
              </option>
            ))}
          </select>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search order or patient"
              className="w-56 rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-24 text-slate-400">
          <LoaderCircle className="h-8 w-8 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-12 text-center text-sm text-slate-500 shadow-sm">
          {query || statusFilter !== 'all' ? 'No orders match your filters.' : 'No orders yet. Create one from the New Order page.'}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((o) => (
            <div key={o.id} className="rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center gap-4 px-5 py-4">
                <button
                  onClick={() => setExpanded(expanded === o.id ? null : o.id)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${expanded === o.id ? 'rotate-180' : ''}`}
                  />
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900">
                      {o.patient.name}{' '}
                      <span className="font-mono text-xs font-normal text-teal-800">{o.order_no}</span>
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatDateTime(o.created_at)} - {o.tests?.length ?? 0} test(s) - {formatINR(Number(o.total_amount))}
                    </p>
                  </div>
                </button>
                <div className="flex items-center gap-2">
                  <StatusBadge status={o.status} />
                  <select
                    value={o.status}
                    onChange={(e) => void changeStatus(o, e.target.value as OrderStatus)}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => onOpenReport(o.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-teal-800"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    {o.status === 'completed' ? 'View Report' : 'Enter Results'}
                  </button>
                </div>
              </div>
              {expanded === o.id && (
                <div className="border-t border-slate-100 bg-slate-50 px-5 py-4">
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {(o.tests ?? []).map((ot) => (
                      <div key={ot.id} className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                        <p className="text-sm font-medium text-slate-900">{ot.test.name}</p>
                        <p className="text-xs text-slate-500">
                          {ot.test.code} - {ot.test.sample_type} - {formatINR(Number(ot.price))}
                        </p>
                      </div>
                    ))}
                  </div>
                  {o.notes && <p className="mt-3 text-xs text-slate-500">Notes: {o.notes}</p>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
