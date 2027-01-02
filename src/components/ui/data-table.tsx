import type { ReactNode } from "react";

export type DataTableColumn<Row> = {
  key: string;
  header: string;
  cell: (row: Row) => ReactNode;
  align?: "start" | "end";
  width?: string;
  actions?: boolean;
  // Puts the actions in the top corner of the card on small screens.
  corner?: boolean;
  // Keeps the header for screen readers only.
  hiddenHeader?: boolean;
  // Leaves the column out on small laptops. Cards on phones still show it.
  wideOnly?: boolean;
};

type DataTableProps<Row> = {
  label: string;
  columns: readonly DataTableColumn<Row>[];
  rows: readonly Row[];
  rowKey: (row: Row) => string;
  className?: string;
};

const WIDE_ONLY = "lg:max-[1401px]:hidden!";

const CELL =
  "grid items-center gap-3 text-left font-normal lg:table-cell lg:bg-surface lg:px-1.5 lg:py-3 xl:px-2 lg:align-middle lg:first:rounded-l-2xl lg:first:pl-4 lg:last:rounded-r-2xl lg:last:pr-4";

// Explicit roles keep the table readable by screen readers when CSS turns rows into cards.
export function DataTable<Row>({
  label,
  columns,
  rows,
  rowKey,
  className = "",
}: DataTableProps<Row>) {
  return (
    <div className={`relative lg:overflow-x-auto lg:-mx-1 lg:px-1 lg:pb-1 ${className}`}>
      <table
        role="table"
        aria-label={label}
        className="block w-full lg:table lg:min-w-200 lg:border-separate lg:border-spacing-x-0 lg:border-spacing-y-2"
      >
        <thead role="rowgroup" className="hidden lg:table-header-group">
          <tr role="row">
            {columns.map((column) => (
              <th
                key={column.key}
                role="columnheader"
                scope="col"
                style={{ width: column.width }}
                className={`px-1.5 pb-0.5 xl:px-2 align-bottom text-small font-semibold text-table-head first:pl-4 last:pr-4 ${column.align === "end" ? "text-right" : "text-left"} ${column.wideOnly ? WIDE_ONLY : ""}`}
              >
                {column.hiddenHeader ? (
                  <span className="sr-only">{column.header}</span>
                ) : (
                  column.header
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="grid gap-3 md:grid-cols-2 lg:table-row-group">
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              role="row"
              className="relative grid gap-2 rounded-panel bg-surface p-4 shadow-panel lg:table-row lg:bg-transparent lg:p-0 lg:shadow-none lg:drop-shadow-xs"
            >
              {columns.map((column, index) => {
                const Cell = index === 0 ? "th" : "td";
                const layout = column.corner
                  ? "max-lg:absolute max-lg:top-3 max-lg:right-3"
                  : column.actions
                    ? "pt-1"
                    : "grid-cols-[7rem_minmax(0,1fr)]";
                const align = column.align === "end" ? "lg:text-right" : "";
                return (
                  <Cell
                    key={column.key}
                    role={index === 0 ? "rowheader" : "cell"}
                    scope={index === 0 ? "row" : undefined}
                    className={`${CELL} ${layout} ${align} ${column.wideOnly ? WIDE_ONLY : ""}`}
                  >
                    {!column.actions && (
                      <span aria-hidden="true" className="text-small text-muted lg:hidden">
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
