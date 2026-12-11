
import { useEffect, useMemo, useState } from 'react';
import { LoaderCircle, Plus, X, Check, Search } from 'lucide-react';
import { createOrder, listPatients, listTests } from '@/lib/api';
import type { Patient, TestCatalogItem } from '@/lib/types';
import { formatINR } from '@/lib/format';

interface Props {
  onCreated: (orderId: string) => void;
}

export default function NewOrder({ onCreated }: Props) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [tests, setTests] = useState<TestCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [patientId, setPatientId] = useState('');
  const [patientQuery, setPatientQuery] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [notes, setNotes] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [testQuery, setTestQuery] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [p, t] = await Promise.all([listPatients(), listTests()]);
        setPatients(p);
        setTests(t);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load data');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(tests.map((t) => t.category)))],
    [tests]
  );

  const visiblePatients = patients.filter((p) => {
    const query = patientQuery.trim().toLowerCase();

    // Keep the currently selected patient visible.
    if (p.id === patientId) return true;
    if (!query) return true;

    return (
      p.name.toLowerCase().includes(query) ||
      p.lab_id.toLowerCase().includes(query) ||
      (p.phone || '').toLowerCase().includes(query)
    );
  });

  const visibleTests = tests.filter(
    (t) =>
      (categoryFilter === 'All' || t.category === categoryFilter) &&
      (t.name.toLowerCase().includes(testQuery.toLowerCase()) ||
        t.code.toLowerCase().includes(testQuery.toLowerCase()))
  );

  const selectedTests = tests.filter((t) => selected.has(t.id));
  const total = selectedTests.reduce((s, t) => s + Number(t.price), 0);

  function toggleTest(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!patientId || selected.size === 0) return;

    setSaving(true);
    setError(null);

    try {
      const order = await createOrder({
        patient_id: patientId,
        test_ids: Array.from(selected),
        notes: notes || undefined,
      });
      onCreated(order.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create order');
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-400">
        <LoaderCircle className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">New Test Order</h1>
        <p className="text-sm text-slate-500">
          Register a patient visit and select tests
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {patients.length === 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          No patients registered yet. Please register a patient first from the Patients page.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-semibold text-slate-900">
              1. Select Patient
            </h2>

            {/* Patient search */}
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={patientQuery}
                onChange={(e) => setPatientQuery(e.target.value)}
                placeholder="Search patient by name, Lab ID or phone..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              />
              {patientQuery && (
                <button
                  type="button"
                  onClick={() => setPatientQuery('')}
                  aria-label="Clear patient search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <select
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
            >
              <option value="">Choose a registered patient...</option>
              {visiblePatients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.lab_id}) - {p.age} yrs / {p.gender === 'male' ? 'M' : p.gender === 'female' ? 'F' : 'O'} - {p.phone || 'no phone'}
                </option>
              ))}
            </select>

            {patientQuery && visiblePatients.length === 0 && (
              <p className="mt-2 text-center text-sm text-slate-500">
                No patients found matching "{patientQuery}".
              </p>
            )}

            {patientId && (
              <p className="mt-2 text-xs text-teal-700">
                Patient selected: {patients.find((p) => p.id === patientId)?.name}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-semibold text-slate-900">
              2. Select Tests
            </h2>

            <div className="mb-4 flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategoryFilter(c)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    categoryFilter === c
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <input
              value={testQuery}
              onChange={(e) => setTestQuery(e.target.value)}
              placeholder="Search tests..."
              className="mb-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
            />

            <div className="max-h-96 space-y-1.5 overflow-y-auto pr-1">
              {visibleTests.map((t) => {
                const isSel = selected.has(t.id);

                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleTest(t.id)}
                    className={`flex w-full items-center justify-between rounded-lg border px-4 py-2.5 text-left text-sm transition ${
                      isSel
                        ? 'border-teal-600 bg-teal-50 ring-1 ring-teal-600'
                        : 'border-slate-200 hover:border-teal-400 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <p className="font-medium text-slate-900">{t.name}</p>
                      <p className="text-xs text-slate-500">
                        {t.code} - {t.category} - {t.sample_type}
                      </p>
                    </div>

                    <div className="ml-4 flex items-center gap-3">
                      <span className="font-semibold text-slate-900">
                        {formatINR(Number(t.price))}
                      </span>
                      {isSel ? (
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-teal-700 text-white">
                          <Check className="h-4 w-4" />
                        </span>
                      ) : (
                        <Plus className="h-4 w-4 text-slate-400" />
                      )}
                    </div>
                  </button>
                );
              })}

              {visibleTests.length === 0 && (
                <p className="py-6 text-center text-sm text-slate-500">
                  No tests match your search.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 className="font-semibold text-slate-900">3. Bill Summary</h2>
              {selected.size > 0 && (
                <button
                  type="button"
                  onClick={() => setSelected(new Set())}
                  className="text-xs font-medium text-red-600 hover:text-red-700"
                >
                  Clear all
                </button>
              )}
            </div>

            {selectedTests.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-500">
                Select tests from the list to build the order.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 px-5">
                {selectedTests.map((t) => (
                  <li
                    key={t.id}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <div className="mr-2">
                      <p className="font-medium text-slate-900">{t.name}</p>
                      <p className="text-xs text-slate-500">{t.code}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="tabular-nums text-slate-700">
                        {formatINR(Number(t.price))}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleTest(t.id)}
                        className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="border-t border-slate-200 px-5 py-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-600">
                  Total Payable
                </span>
                <span className="text-xl font-bold text-slate-900 tabular-nums">
                  {formatINR(total)}
                </span>
              </div>

              <label className="mt-4 block text-sm">
                <span className="mb-1 block font-medium text-slate-700">
                  Notes (optional)
                </span>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder="Fasting sample, urgent, etc."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
                />
              </label>

              <button
                type="submit"
                disabled={saving || !patientId || selected.size === 0}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {saving && <LoaderCircle className="h-4 w-4 animate-spin" />}
                Create Order
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
