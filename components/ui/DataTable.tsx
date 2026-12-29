'use client';

import { useState, type ReactNode } from 'react';
import { fill, t } from '@/lib/i18n';
import { Button } from './index';

export function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (page: number) => void }) {
  return (
    <nav className="flex items-center justify-end gap-2" aria-label={t.bookings.pages}>
      <Button variant="secondary" className="btn-sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        {t.common.previous}
      </Button>
      <span className="text-sm text-muted">{fill(t.common.page, { page, pages: Math.max(pages, 1) })}</span>
      <Button variant="secondary" className="btn-sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>
        {t.common.next}
      </Button>
    </nav>
  );
}

export interface Row {
  key: string;
  cells: ReactNode[];
}

/**
 * Compact striped table, one line per row. It pages the rows itself, unless the
 * server already did: give no page size then, and put a Pager under it.
 */
export function DataTable({
  label,
  headers,
  rows,
  pageSize,
}: {
  label: string;
  headers: readonly string[];
  rows: Row[];
  pageSize?: number;
}) {
  const [wanted, setPage] = useState(1);
  const pages = pageSize ? Math.max(1, Math.ceil(rows.length / pageSize)) : 1;
  const page = Math.min(wanted, pages);
  const shown = pageSize ? rows.slice((page - 1) * pageSize, page * pageSize) : rows;

  return (
    <div className="space-y-2">
      <div className="overflow-x-auto rounded-xl border border-muted/25" role="region" aria-label={label} tabIndex={0}>
        <table className="data-table">
          <thead>
            <tr>
              {headers.map((header) => (
                <th key={header} scope="col">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.key}>
                {row.cells.map((cell, index) => (
                  <td key={index}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && <Pager page={page} pages={pages} onPage={setPage} />}
    </div>
  );
}
