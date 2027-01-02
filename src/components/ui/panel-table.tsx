import type { ComponentType, CSSProperties, ReactNode } from "react";
import { ChevronRightIcon } from "@/components/icons";
import { IconTile } from "@/components/ui/icon-tile";

export type PanelTableColumn<Row> = {
  key: string;
  header: string;
  cell: (row: Row) => ReactNode;
  // A grid track, such as "2fr".
  width?: string;
  align?: "start" | "end";
  // Where the cell sits on small screens, such as "col-start-3 row-start-1".
  narrow: string;
};

type PanelTableProps<Row> = {
  label: string;
  Icon: ComponentType<{ className?: string }>;
  // The first column names the row and opens it.
  columns: readonly PanelTableColumn<Row>[];
  rows: readonly Row[];
  rowKey: (row: Row) => string;
  onOpen: (row: Row) => void;
};

const ROW = "lg:grid-cols-[2.25rem_var(--columns)_1.125rem] lg:gap-4 lg:px-4 lg:py-2";

// One white panel where every row opens something. Use DataTable when rows have their own buttons.
// Explicit roles keep the table readable by screen readers when CSS changes its layout.
export function PanelTable<Row>({
  label,
  Icon,
  columns,
  rows,
  rowKey,
  onOpen,
}: PanelTableProps<Row>) {
  const style = {
    "--columns": columns.map(({ width = "1fr" }) => `minmax(0,${width})`).join(" "),
  } as CSSProperties;

  return (
    <div className="rounded-panel bg-surface p-2 shadow-panel">
      <table role="table" aria-label={label} style={style} className="block">
        <thead role="rowgroup" className="hidden lg:block">
          <tr role="row" className={`grid border-b border-border text-small text-muted ${ROW}`}>
            {columns.map(({ key, header, align }, index) => (
              <th
                key={key}
                role="columnheader"
                scope="col"
                className={`font-normal ${index === 0 ? "col-start-2" : ""} ${align === "end" ? "text-right" : "text-left"}`}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block divide-y divide-border lg:divide-y-0">
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              role="row"
              className={`relative grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-3 py-3 transition-colors hover:bg-background lg:min-h-14 lg:rounded-xl ${ROW}`}
            >
              {columns.map(({ key, cell, align, narrow }, index) => {
                const Cell = index === 0 ? "th" : "td";
                return (
                  <Cell
                    key={key}
                    role={index === 0 ? "rowheader" : "cell"}
                    scope={index === 0 ? "row" : undefined}
                    className={`min-w-0 font-normal lg:col-auto lg:row-auto lg:self-center ${narrow} ${align === "end" ? "text-right" : "text-left"}`}
                  >
                    {index === 0 ? (
                      <button
                        type="button"
                        onClick={() => onOpen(row)}
                        className="block w-full cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary"
                      >
                        {cell(row)}
                      </button>
                    ) : (
                      cell(row)
                    )}
                  </Cell>
                );
              })}
              <td aria-hidden="true" className="col-start-1 row-start-1 self-start lg:self-center">
                <IconTile Icon={Icon} />
              </td>
              <td aria-hidden="true" className="hidden text-border-input lg:block">
                <ChevronRightIcon className="size-4.5" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
