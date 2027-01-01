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
  "grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-3 text-left font-normal md:table-cell md:bg-surface md:px-3 md:py-2.5 md:align-middle md:first:rounded-l-2xl md:first:pl-4 md:last:rounded-r-2xl md:last:pr-4";

// Explicit roles keep the table readable by screen readers when CSS turns rows into cards.
export function DataTable<Row>({
  label,
  columns,
  rows,
  rowKey,
  className = "",
}: DataTableProps<Row>) {
  return (
    <div className={`relative md:overflow-x-auto md:px-1 md:pb-1 ${className}`}>
      <table
        role="table"
        aria-label={label}
        className="block w-full md:table md:min-w-230 md:border-separate md:border-spacing-x-0 md:border-spacing-y-2"
      >
        <thead role="rowgroup" className="hidden md:table-header-group">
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
        <tbody role="rowgroup" className="grid gap-3 md:table-row-group">
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              role="row"
              className="grid gap-2 rounded-panel bg-surface p-4 shadow-panel md:table-row md:bg-transparent md:p-0 md:shadow-none md:drop-shadow-xs"
            >
              {columns.map((column, index) => {
                const Cell = index === 0 ? "th" : "td";
                const layout = column.actions ? "grid-cols-1 pt-1" : "";
                const align = column.align === "end" ? "md:text-right" : "";
                return (
                  <Cell
                    key={column.key}
                    role={index === 0 ? "rowheader" : "cell"}
                    scope={index === 0 ? "row" : undefined}
                    className={`${CELL} ${layout} ${align}`}
                  >
                    {!column.actions && (
                      <span aria-hidden="true" className="text-small text-muted md:hidden">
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
