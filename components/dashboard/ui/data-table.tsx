import type { ReactNode } from "react";

type DataTableProps = {
  headers: string[];
  emptyText: string;
  hasRows: boolean;
  children: ReactNode;
};

export default function DataTable({ headers, emptyText, hasRows, children }: DataTableProps) {
  return (
    <div className="-mx-1 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 px-1 shadow-sm dark:border-slate-800 dark:bg-slate-900/40 sm:mx-0 sm:px-0">
      <table className="w-full min-w-[640px] text-center text-sm">
        <thead className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/90">
          <tr>
            {headers.map((header) => (
              <th
                key={header}
                className="whitespace-nowrap px-3 py-3 text-center text-xs font-semibold text-slate-600 dark:text-slate-400 sm:px-4 sm:text-sm"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&_td]:align-middle [&_td]:text-center [&_td_.flex]:justify-center">
          {hasRows ? (
            children
          ) : (
            <tr>
              <td
                colSpan={headers.length}
                className="px-4 py-14 text-center text-sm leading-relaxed text-slate-500 dark:text-slate-400 sm:text-base"
              >
                {emptyText}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
