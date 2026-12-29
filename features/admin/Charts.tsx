import { Empty } from '@/components/ui';
import { t } from '@/lib/i18n';

export interface Point {
  label: string;
  value: number;
  /** What is written above the column, when the raw number is not enough. */
  text?: string;
}

/** Columns of one series, each carrying its own figure: nothing to read off an axis. */
export function Columns({ title, points }: { title: string; points: Point[] }) {
  const highest = Math.max(...points.map((p) => p.value), 0);
  if (highest === 0) return <Empty>{t.reports.empty}</Empty>;

  return (
    <ul aria-label={title} className="flex h-52 items-end gap-2">
      {points.map((point) => (
        <li key={point.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
          <span className="text-sm font-bold">{point.text ?? point.value}</span>
          <span
            aria-hidden
            className="chart-column w-full max-w-14 rounded-t-md"
            style={{ height: `${Math.max((point.value / highest) * 75, 1)}%` }}
          />
          <span className="w-full truncate text-center text-xs text-muted" title={point.label}>
            {point.label}
          </span>
        </li>
      ))}
    </ul>
  );
}
