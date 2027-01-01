'use client';

import { useId, useState, type ReactNode } from 'react';
import { fill, t } from '@/lib/i18n';
import { Button } from './index';

export const pageSizes = ['5', '10', '15', '20', '25', '50', '100', 'all'] as const;

/** What a list asks of the server: it sorts and pages, the table only shows. */
export function useListState() {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState('10');
  const [order, setOrder] = useState<{ key: string; dir: 'asc' | 'desc' } | null>(null);

  return {
    page,
    perPage,
    order,
    setPage,
    /** Chosen at once, where there are no column headers to click. */
    sortBy: (next: { key: string; dir: 'asc' | 'desc' } | null) => {
      setOrder(next);
      setPage(1);
    },
    setPerPage: (value: string) => {
      setPerPage(value);
      setPage(1);
    },
    /** Ascending, then descending, then the order of the server again. */
    toggle: (key: string) => {
      setOrder((current) => {
        if (current?.key !== key) return { key, dir: 'asc' };
        return current.dir === 'asc' ? { key, dir: 'desc' } : null;
      });
      setPage(1);
    },
    query: { page, per_page: perPage, ...(order ? { sort: order.key, dir: order.dir } : {}) },
  };
}

export type ListState = ReturnType<typeof useListState>;

export interface Row {
  key: string;
  cells: ReactNode[];
}

/** Compact striped table, one line per row, with its sortable columns and its pages. */
export function DataTable({
  label,
  headers,
  sortKeys = [],
  rows,
  list,
  meta,
}: {
  label: string;
  headers: readonly string[];
  /** By column; a column without a key cannot be sorted on. */
  sortKeys?: readonly (string | null)[];
  rows: Row[];
  list: ListState;
  meta?: { total: number; per_page: number };
}) {
  const id = useId();
  const total = meta?.total ?? rows.length;
  const pages = meta ? Math.max(1, Math.ceil(meta.total / meta.per_page)) : 1;

  return (
    <div className="space-y-2">
      {/* On a phone the rows are cards: this takes the place of the column headers. */}
      {sortKeys.some(Boolean) && (
        <label className="flex items-center gap-2 text-sm md:hidden">
          {t.common.sortBy}
          <select
            className="min-h-11 min-w-0 flex-1 rounded-full border border-muted/60 bg-background px-3"
            value={list.order ? `${list.order.key}:${list.order.dir}` : ''}
            onChange={(e) => {
              const [key, dir] = e.target.value.split(':');
              list.sortBy(key ? { key, dir: dir === 'desc' ? 'desc' : 'asc' } : null);
            }}
          >
            <option value="">{t.common.defaultOrder}</option>
            {headers.flatMap((header, index) => {
              const key = sortKeys[index];
              return key
                ? [
                    <option key={`${key}:asc`} value={`${key}:asc`}>
                      {header} ▲
                    </option>,
                    <option key={`${key}:desc`} value={`${key}:desc`}>
                      {header} ▼
                    </option>,
                  ]
                : [];
            })}
          </select>
        </label>
      )}
      <div
        className="overflow-x-auto rounded-xl border border-muted/25 shadow-md"
        role="region"
        aria-label={label}
        tabIndex={0}
      >
        <table className="data-table">
          <thead>
            <tr>
              {headers.map((header, index) => {
                const key = sortKeys[index];
                const dir = key && list.order?.key === key ? list.order.dir : null;
                return (
                  <th
                    key={header}
                    scope="col"
                    aria-sort={dir === 'asc' ? 'ascending' : dir === 'desc' ? 'descending' : undefined}
                  >
                    {key ? (
                      <button type="button" className="flex items-center gap-1" onClick={() => list.toggle(key)}>
                        {header}
                        <span aria-hidden className={dir ? '' : 'opacity-60'}>
                          {dir === 'asc' ? '▲' : dir === 'desc' ? '▼' : '↕'}
                        </span>
                      </button>
                    ) : (
                      header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key}>
                {row.cells.map((cell, index) => (
                  <td key={index} data-label={headers[index]}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="flex items-center gap-2">
          <label htmlFor={id}>{t.common.perPage}</label>
          <select
            id={id}
            className="min-h-9 rounded-full border border-muted/60 bg-background px-3"
            value={list.perPage}
            onChange={(e) => list.setPerPage(e.target.value)}
          >
            {pageSizes.map((size) => (
              <option key={size} value={size}>
                {size === 'all' ? t.common.everything : size}
              </option>
            ))}
          </select>
          <span className="text-muted">{fill(t.common.total, { count: total })}</span>
        </span>
        <nav className="flex items-center gap-2" aria-label={t.bookings.pages}>
          <Button
            variant="secondary"
            className="btn-sm"
            disabled={list.page <= 1}
            onClick={() => list.setPage(list.page - 1)}
          >
            {t.common.previous}
          </Button>
          <span className="text-muted">{fill(t.common.page, { page: list.page, pages })}</span>
          <Button
            variant="secondary"
            className="btn-sm"
            disabled={list.page >= pages}
            onClick={() => list.setPage(list.page + 1)}
          >
            {t.common.next}
          </Button>
        </nav>
      </div>
    </div>
  );
}
