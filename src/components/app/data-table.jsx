import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';

export function DataTable({ columns, rows, empty, rowKey = 'id' }) {
  if (!rows || rows.length === 0) return empty;

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <div className="max-h-[620px] overflow-auto">
        <Table>
          <TableHead>
            <tr>{columns.map((column) => <TableHeader key={column.key}>{column.header}</TableHeader>)}</tr>
          </TableHead>
          <TableBody>
            {rows.map((row, index) => (
              <TableRow key={row[rowKey] ?? `${rowKey}-${index}`}>
                {columns.map((column) => <TableCell key={column.key}>{column.render ? column.render(row) : row[column.key]}</TableCell>)}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
