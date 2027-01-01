import type { ReactNode } from "react";

export type DataTableColumn<Row> = {
  key: string;
  header: string;
  cell: (row: Row) => ReactNode;
  align?: "start" | "end";
  width?: string;
  actions?: boolean;
};

type DataTableProps<Row> = {
  label: string;
  columns: readonly DataTableColumn<Row>[];
  rows: readonly Row[];
  rowKey: (row: Row) => string;
  className?: string;
};

const CELL =
  "grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-3 text-left font-normal xl:table-cell xl:bg-surface xl:px-3 xl:py-2.5 xl:align-middle xl:first:rounded-l-2xl xl:first:pl-4 xl:last:rounded-r-2xl xl:last:pr-4";

// Explicit roles keep the table readable by screen readers when CSS turns rows into cards.
export function DataTable<Row>({
  label,
  columns,
  rows,
  rowKey,
  className = "",
}: DataTableProps<Row>) {
  return (
    <div className={`relative xl:overflow-x-auto xl:px-1 xl:pb-1 ${className}`}>
      <table
        role="table"
        aria-label={label}
        className="block w-full xl:table xl:min-w-230 xl:border-separate xl:border-spacing-x-0 xl:border-spacing-y-2"
      >
        <thead role="rowgroup" className="hidden xl:table-header-group">
          <tr role="row">
            {columns.map((column) => (
              <th
                key={column.key}
                role="columnheader"
                scope="col"
                style={{ width: column.width }}
                className={`px-3 pb-0.5 align-bottom text-small font-semibold text-foreground-soft first:pl-4 last:pr-4 ${column.align === "end" ? "text-right" : "text-left"}`}
              >
                {column.actions ? <span className="sr-only">{column.header}</span> : column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="grid gap-3 md:grid-cols-2 xl:table-row-group">
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              role="row"
              className="grid gap-2 rounded-panel bg-surface p-4 shadow-panel xl:table-row xl:bg-transparent xl:p-0 xl:shadow-none xl:drop-shadow-xs"
            >
              {columns.map((column, index) => {
                const Cell = index === 0 ? "th" : "td";
                const layout = column.actions ? "grid-cols-1 pt-1" : "";
                const align = column.align === "end" ? "xl:text-right" : "";
                return (
                  <Cell
                    key={column.key}
                    role={index === 0 ? "rowheader" : "cell"}
                    scope={index === 0 ? "row" : undefined}
                    className={`${CELL} ${layout} ${align}`}
                  >
                    {!column.actions && (
                      <span aria-hidden="true" className="text-small text-muted xl:hidden">
                        {column.header}
                      </span>
                    )}
                    <div className="min-w-0">{column.cell(row)}</div>
                  </Cell>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
