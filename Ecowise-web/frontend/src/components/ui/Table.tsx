import type { HTMLAttributes, ReactNode } from "react";
import { Check, X } from "lucide-react";
import { cn } from "../../lib/utils";

export function DataTable({
  className,
  headers,
  rows
}: HTMLAttributes<HTMLDivElement> & {
  headers: string[];
  rows: ReactNode[][];
}) {
  return (
    <div className={cn("ui-table-wrap", className)}>
      <table className="ui-table">
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ComparisonTable({
  className,
  columns,
  rows,
  highlightedColumn
}: HTMLAttributes<HTMLDivElement> & {
  columns: string[];
  rows: Array<{ label: string; values: Array<boolean | ReactNode> }>;
  highlightedColumn?: number;
}) {
  return (
    <div className={cn("ui-table-wrap", className)}>
      <table className="ui-table ui-table--comparison">
        <thead>
          <tr>
            <th>Criteria</th>
            {columns.map((column, index) => (
              <th key={column} className={cn(highlightedColumn === index && "is-highlighted")}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              <td>{row.label}</td>
              {row.values.map((value, valueIndex) => (
                <td key={valueIndex} className={cn(highlightedColumn === valueIndex && "is-highlighted")}>
                  {typeof value === "boolean" ? (
                    value ? <Check size={16} className="ui-table__icon is-yes" /> : <X size={16} className="ui-table__icon is-no" />
                  ) : (
                    value
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
