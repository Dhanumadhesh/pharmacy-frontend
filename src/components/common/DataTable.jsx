import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { EmptyState } from './States.jsx';

/**
 * columns: { key, header, value?(row), render?(row), sortable?, align? }
 * filters: { key, label, options, match?(row, selected) }
 */
export default function DataTable({ columns, rows, searchKeys, searchPlaceholder = 'Search…', filters = [], pageSize = 10, initialSort, toolbar, emptyText, initialQuery = '' }) {
  const [query, setQuery] = useState(initialQuery);
  const [selected, setSelected] = useState({});
  const [sort, setSort] = useState(initialSort ?? null);
  const [page, setPage] = useState(1);

  const valueOf = (row, key) => {
    const col = columns.find((c) => c.key === key);
    return col?.value ? col.value(row) : row[key];
  };

  const q = query.trim().toLowerCase();
  const filtered = rows.filter((row) =>
    (!q || searchKeys?.some((k) => String(typeof k === 'function' ? k(row) : row[k]).toLowerCase().includes(q))) &&
    filters.every((f) => !selected[f.key] || (f.match ? f.match(row, selected[f.key]) : String(row[f.key]) === selected[f.key])),
  );
  const sorted = useMemo(() => {
    if (!sort) return filtered;
    return [...filtered].sort((a, b) => {
      const x = valueOf(a, sort.key) ?? '';
      const y = valueOf(b, sort.key) ?? '';
      const r = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
      return sort.dir === 'asc' ? r : -r;
    });
  }, [filtered, sort]); // eslint-disable-line react-hooks/exhaustive-deps

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const current = Math.min(page, pages);
  const visible = sorted.slice((current - 1) * pageSize, current * pageSize);
  const toggleSort = (key) => setSort((s) => ({ key, dir: s?.key === key && s.dir === 'asc' ? 'desc' : 'asc' }));

  return (
    <div className="card">
      {(searchKeys || filters.length > 0 || toolbar) && (
        <div className="toolbar">
          {searchKeys && (
            <label className="search"><Search size={16} />
              <input value={query} placeholder={searchPlaceholder} aria-label={searchPlaceholder}
                onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
            </label>
          )}
          {filters.map((f) => (
            <select key={f.key} aria-label={f.label} value={selected[f.key] ?? ''}
              onChange={(e) => { setSelected((s) => ({ ...s, [f.key]: e.target.value })); setPage(1); }}>
              <option value="">{f.label}: All</option>
              {f.options.map((o) => (typeof o === 'string' ? <option key={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>))}
            </select>
          ))}
          {toolbar}
        </div>
      )}
      {visible.length === 0 ? (
        <EmptyState title="No matching records" text={emptyText ?? 'Try a different search or filter.'} />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {columns.map((c) => (
                  <th key={c.key} className={c.align === 'right' ? 'right' : ''}
                    aria-sort={sort?.key === c.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}>
                    {c.sortable === false || !c.header ? c.header : (
                      <button className="th-btn" onClick={() => toggleSort(c.key)}>
                        {c.header}
                        {sort?.key !== c.key ? <ArrowUpDown size={12} className="faint" /> : sort.dir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                      </button>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <tr key={row.id}>
                  {columns.map((c) => (
                    <td key={c.key} data-label={c.header} className={c.align === 'right' ? 'right' : ''}>
                      {c.render ? c.render(row) : valueOf(row, c.key)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="pager">
        <span>{sorted.length ? `${(current - 1) * pageSize + 1}–${Math.min(current * pageSize, sorted.length)} of ${sorted.length}` : '0 records'}</span>
        <div>
          <button className="icon-btn" aria-label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)}><ChevronLeft size={17} /></button>
          <span>Page {current} of {pages}</span>
          <button className="icon-btn" aria-label="Next page" disabled={current === pages} onClick={() => setPage(current + 1)}><ChevronRight size={17} /></button>
        </div>
      </div>
    </div>
  );
}
