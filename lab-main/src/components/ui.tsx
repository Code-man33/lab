import { formatINR } from '@/lib/format';

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: 'bg-amber-50 text-amber-700 ring-amber-200',
    sample_collected: 'bg-sky-50 text-sky-700 ring-sky-200',
    in_progress: 'bg-violet-50 text-violet-700 ring-violet-200',
    completed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  };
  const labels: Record<string, string> = {
    pending: 'Pending',
    sample_collected: 'Sample Collected',
    in_progress: 'In Progress',
    completed: 'Completed',
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${styles[status] ?? styles.pending}`}>
      {labels[status] ?? status}
    </span>
  );
}

export function Price({ amount }: { amount: number }) {
  return <span className="tabular-nums">{formatINR(Number(amount))}</span>;
}
