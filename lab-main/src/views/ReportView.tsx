
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Printer,
  LoaderCircle,
  Save,
  CheckCircle2,
  Home,
  MapPin,
  Clock,
} from 'lucide-react';

import {
  getOrder,
  getParametersForTests,
  getResultsForOrder,
  saveResults,
  updateOrderStatus,
} from '@/lib/api';

import type {
  LabResult,
  OrderWithDetails,
  ResultFlag,
  TestParameter,
} from '@/lib/types';

import {
  classifyValue,
  formatDateTime,
  formatDate,
} from '@/lib/format';

import { LAB_INFO } from '@/lib/labInfo';
import { StatusBadge } from '@/components/ui';

interface Props {
  orderId: string;
  onBack: () => void;
}

interface Row {
  param: TestParameter;
  value: string;
  flag: ResultFlag | null;
}

export default function ReportView({ orderId, onBack }: Props) {
  const [order, setOrder] = useState<OrderWithDetails | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const o = await getOrder(orderId);

        if (!o) {
          setError('Order not found');
          return;
        }

        setOrder(o);

        const testIds = (o.tests ?? []).map((ot) => ot.test.id);

        const [params, existing] = await Promise.all([
          getParametersForTests(testIds),
          getResultsForOrder(orderId),
        ]);

        const existingMap = new Map<string, LabResult>(
          existing.map((r) => [r.parameter_id, r])
        );

        setRows(
          params.map((param) => {
            const ex = existingMap.get(param.id);

            return {
              param,
              value: ex?.value_text ?? '',
              flag: ex?.flag ?? null,
            };
          })
        );
      } catch (e) {
        setError(
          e instanceof Error ? e.message : 'Failed to load report'
        );
      } finally {
        setLoading(false);
      }
    })();
  }, [orderId]);

  function setRowValue(paramId: string, raw: string) {
    setRows((prev) =>
      prev.map((r) => {
        if (r.param.id !== paramId) return r;

        const isNumeric =
          raw.trim() !== '' && !isNaN(parseFloat(raw));

        if (!isNumeric) {
          return {
            ...r,
            value: raw,
            flag: raw.trim() ? 'abnormal' : null,
          };
        }

        const ref =
          r.param.ref_male && r.param.ref_female
            ? order?.patient.gender === 'male'
              ? r.param.ref_male
              : r.param.ref_female
            : r.param.ref_general;

        return {
          ...r,
          value: raw,
          flag: classifyValue(raw, ref),
        };
      })
    );

    setSaved(false);
  }

  async function handleSave(print: boolean) {
    if (!order) return;

    setSaving(true);
    setError(null);

    try {
      const entries = rows
        .filter((r) => r.value.trim() !== '')
        .map((r) => ({
          parameter_id: r.param.id,
          value_text: r.value.trim(),
          flag: r.flag,
        }));

      await saveResults(order.id, entries);

      if (order.status !== 'completed') {
        await updateOrderStatus(order.id, 'completed');

        setOrder({
          ...order,
          status: 'completed',
        });
      }

      setSaved(true);

      if (print) {
        setTimeout(() => window.print(), 150);
      }
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Failed to save results'
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-400 print:hidden">
        <LoaderCircle className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="space-y-4 print:hidden">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-teal-700 hover:text-teal-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Orders
        </button>

        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      </div>
    );
  }

  if (!order) return null;

  const patient = order.patient;

  const genderSuffix =
    patient.gender === 'male'
      ? 'M'
      : patient.gender === 'female'
        ? 'F'
        : 'O';

  const grouped = (order.tests ?? []).map((ot) => ({
    test: ot.test,
    price: ot.price,
    rows: rows.filter(
      (r) => r.param.test_id === ot.test.id
    ),
  }));

  return (
    <>
      {/* Inline print CSS */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm;
          }

          html,
          body {
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            background: white !important;
          }

          body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          /* Hide everything outside the report */
          body * {
            visibility: hidden;
          }

          .report-sheet,
          .report-sheet * {
            visibility: visible;
          }

          .report-sheet {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;

            width: 100% !important;
            max-width: none !important;
            min-height: 277mm !important;
            height: auto !important;

            margin: 0 !important;
            padding: 0 !important;

            border: none !important;
            border-radius: 0 !important;
            box-shadow: none !important;

            display: flex !important;
            flex-direction: column !important;
          }

          /* Push disclaimer footer to bottom */
          .report-footer {
            margin-top: auto !important;
            flex-shrink: 0 !important;

            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }

          /* Avoid unnecessary page breaks */
          .report-sheet table {
            page-break-inside: auto;
            break-inside: auto;
          }

          .report-sheet tr {
            page-break-inside: avoid;
            break-inside: avoid;
          }

          .report-sheet h2 {
            page-break-after: avoid;
            break-after: avoid;
          }

          .report-sheet input {
            border: none !important;
            outline: none !important;
            box-shadow: none !important;
            background: transparent !important;
            padding: 0 !important;
            font-size: inherit !important;
            color: inherit !important;
          }

          .report-sheet {
            overflow: visible !important;
          }

          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>

      <div className="space-y-4 print:space-y-0">

        {/* Action buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-teal-700 hover:text-teal-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Orders
          </button>

          <div className="flex items-center gap-3">
            {saved && (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                Saved
              </span>
            )}

            <StatusBadge status={order.status} />

            <button
              onClick={() => void handleSave(false)}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg border border-teal-700 px-4 py-2 text-sm font-semibold text-teal-700 transition hover:bg-teal-50 disabled:opacity-50"
            >
              {saving ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Results
            </button>

            <button
              onClick={() => void handleSave(true)}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-50"
            >
              <Printer className="h-4 w-4" />
              Save &amp; Print
            </button>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 print:hidden">
            {error}
          </div>
        )}

        {/* Printable report */}
        <div className="report-sheet mx-auto flex max-w-4xl flex-col rounded-xl border border-slate-300 bg-white p-8 shadow-sm print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">

          {/* Header */}
          <div className="flex items-start justify-between border-b-2 border-teal-800 pb-4">

            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-800 text-white print:bg-white print:text-teal-800 print:ring-2 print:ring-teal-800">
                <svg
                  viewBox="0 0 24 24"
                  className="h-9 w-9"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2" />
                  <path d="M8.5 2h7" />
                  <path d="M7 16h10" />
                </svg>
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-wide text-teal-900">
                  {LAB_INFO.name}
                </h1>

                <p className="text-xs font-medium text-slate-700">
                  {LAB_INFO.tagline}
                </p>

                <p className="mt-1 text-xs text-slate-600">
                  {LAB_INFO.address}, {LAB_INFO.city}
                </p>

                <p className="text-xs text-slate-600">
                  Phone: {LAB_INFO.phone} | Email: {LAB_INFO.email}
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="inline-block rounded bg-teal-800 px-3 py-1 text-xs font-bold uppercase tracking-widest text-white print:bg-white print:text-teal-800 print:ring-1 print:ring-teal-800">
                Pathology Report
              </p>

              <div className="mt-3 text-right text-xs text-slate-600">
                <p className="flex items-center justify-end gap-1">
                  <Home className="h-3 w-3" />
                  {LAB_INFO.homeCollection}
                </p>

                <p className="mt-1 flex items-center justify-end gap-1">
                  <MapPin className="h-3 w-3" />
                  Daddal Mohalla, Phagwara
                </p>

                <p className="mt-1 flex items-center justify-end gap-1">
                  <Clock className="h-3 w-3" />
                  {LAB_INFO.timings}
                </p>
              </div>
            </div>
          </div>

          {/* Patient Information */}
          <div className="grid grid-cols-2 gap-x-8 gap-y-1 border-b border-slate-300 py-4 text-sm sm:grid-cols-4">

            <div>
              <p className="text-xs text-slate-500">Patient Name</p>
              <p className="font-semibold text-slate-900">
                {patient.name}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Lab ID</p>
              <p className="font-semibold text-slate-900">
                {patient.lab_id}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Age / Gender</p>
              <p className="font-semibold text-slate-900">
                {patient.age} Yrs / {genderSuffix}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Report Date</p>
              <p className="font-semibold text-slate-900">
                {formatDate(new Date().toISOString())}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Referred By</p>
              <p className="font-semibold text-slate-900">
                {patient.referred_by || 'Self'}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Order / Sample No.</p>
              <p className="font-semibold text-slate-900">
                {order.order_no}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Sample Collected On</p>
              <p className="font-semibold text-slate-900">
                {formatDateTime(order.created_at)}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Patient Phone</p>
              <p className="font-semibold text-slate-900">
                {patient.phone || '-'}
              </p>
            </div>
          </div>

          {/* Test Results */}
          <div className="py-4">

            {grouped.map(({ test, rows: testRows }) => (
              <div
                key={test.id}
                className="mb-6 last:mb-0"
              >
                <h2 className="mb-2 bg-teal-50 px-3 py-1.5 text-sm font-bold uppercase tracking-wide text-teal-900 print:bg-slate-100">
                  {test.name}{' '}
                  <span className="font-normal text-slate-500">
                    ({test.code})
                  </span>
                </h2>

                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-300 text-left text-xs uppercase text-slate-500">
                      <th className="px-3 py-1.5 font-medium">
                        Investigation
                      </th>

                      <th className="px-3 py-1.5 text-right font-medium">
                        Result
                      </th>

                      <th className="px-3 py-1.5 font-medium">
                        Unit
                      </th>

                      <th className="px-3 py-1.5 font-medium print:hidden">
                        Flag
                      </th>

                      <th className="px-3 py-1.5 font-medium">
                        Reference
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {testRows.map(({ param, value, flag }) => {
                      const ref =
                        param.ref_male && param.ref_female
                          ? patient.gender === 'male'
                            ? param.ref_male
                            : param.ref_female
                          : param.ref_general;

                      const flagStyle =
                        flag === 'high' || flag === 'low'
                          ? 'text-red-600 font-bold'
                          : flag === 'abnormal'
                            ? 'text-amber-600 font-semibold'
                            : 'text-slate-700';

                      return (
                        <tr
                          key={param.id}
                          className="border-b border-slate-100 last:border-0"
                        >
                          <td className="px-3 py-1.5 text-slate-800">
                            {param.name}
                          </td>

                          <td className={`px-3 py-1.5 text-right tabular-nums ${flagStyle}`}>
                            <input
                              value={value}
                              onChange={(e) =>
                                setRowValue(param.id, e.target.value)
                              }
                              placeholder="-"
                              className="w-28 rounded border border-slate-200 px-2 py-0.5 text-right text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600 print:rounded-none print:border-0 print:bg-transparent print:px-0 print:font-inherit"
                            />
                          </td>

                          <td className="px-3 py-1.5 text-slate-600">
                            {param.unit}
                          </td>

                          <td className="px-3 py-1.5 text-xs print:hidden">
                            {flag === 'high' && (
                              <span className="font-bold text-red-600">
                                HIGH
                              </span>
                            )}

                            {flag === 'low' && (
                              <span className="font-bold text-red-600">
                                LOW
                              </span>
                            )}

                            {flag === 'abnormal' && (
                              <span className="font-semibold text-amber-600">
                                Review
                              </span>
                            )}

                            {(!flag || flag === 'normal') && (
                              <span className="text-slate-400">-</span>
                            )}
                          </td>

                          <td className="px-3 py-1.5 text-slate-600">
                            {ref || '-'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ))}
          </div>

          {/* Footer - Disclaimer only, no signature */}
          <div className="report-footer mt-auto border-t border-slate-300 pt-5">
            <div className="text-[11px] leading-relaxed text-slate-500">
              <p>
                * Results pertain only to the sample tested and are subject to laboratory disclaimers.
              </p>

              <p>
                * Interpretation and clinical correlation by the treating physician is advised.
              </p>
            </div>
          </div>

          {/* Hidden during printing */}
          <p className="mt-4 text-center text-[11px] text-slate-400 print:hidden">
            Report generated on{' '}
            {formatDateTime(new Date().toISOString())}{' '}
            by PR LIFE LABS Clinical Laboratory System
          </p>

        </div>
      </div>
    </>
  );
}
