import React from 'react';

export function DataTable({ columns = [], data = [], emptyState = null, className = '' }) {
  if (!data.length && emptyState) {
    return emptyState;
  }

  return (
    <div className={`overflow-x-auto rounded-xl border border-slate-800/80 bg-[#111827] ${className}`}>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-800/80 bg-[#0D1220]">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] ${
                  col.align === 'right' ? 'text-right' : ''
                }`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/60 text-xs">
          {data.map((row, idx) => (
            <tr
              key={row.id || row._id || idx}
              className="hover:bg-[#182235]/60 transition-colors"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-4 py-3.5 text-[#F8FAFC] ${
                    col.align === 'right' ? 'text-right' : ''
                  }`}
                >
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
