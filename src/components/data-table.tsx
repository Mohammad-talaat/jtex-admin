import { useState } from 'react'
import { flexRender } from '@tanstack/react-table'
import type { RowData, SortingState } from '@tanstack/table-core'
import {
  getCoreRowModel,
  getSortedRowModel,
  useLegacyTable,
  type LegacyColumnDef,
} from '@tanstack/react-table/legacy'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

type DataTableProps<T extends RowData> = {
  data: T[]
  columns: LegacyColumnDef<T>[]
  onRowClick?: (row: T) => void
  empty: string
}

function isCentered(meta: unknown) {
  return Boolean(meta && typeof meta === 'object' && 'align' in meta && meta.align === 'center')
}

export function DataTable<T extends RowData & { id: string }>({
  data,
  columns,
  onRowClick,
  empty,
}: DataTableProps<T>) {
  const [sorting, setSorting] = useState<SortingState>([])
  const table = useLegacyTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getRowId: (row) => row.id,
  })

  return (
    <div className="overflow-hidden rounded-xl border bg-white">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id} className="hover:bg-transparent">
              {group.headers.map((header) => {
                const sorted = header.column.getIsSorted()
                const centered = isCentered(header.column.columnDef.meta)
                return (
                  <TableHead key={header.id} className={centered ? 'text-center' : undefined}>
                    {header.isPlaceholder ? null : (
                      <button
                        type="button"
                        className={
                          centered
                            ? 'inline-flex w-full items-center justify-center gap-1'
                            : 'inline-flex items-center gap-1 text-start'
                        }
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {centered ? <span className="size-3.5 shrink-0" aria-hidden /> : null}
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {sorted === 'asc' ? (
                          <ArrowUp className="size-3.5" />
                        ) : sorted === 'desc' ? (
                          <ArrowDown className="size-3.5" />
                        ) : (
                          <ArrowUpDown className="size-3.5 opacity-40" />
                        )}
                      </button>
                    )}
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                {empty}
              </TableCell>
            </TableRow>
          ) : (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                className={onRowClick ? 'cursor-pointer' : undefined}
                onClick={() => onRowClick?.(row.original)}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={isCentered(cell.column.columnDef.meta) ? 'text-center' : undefined}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
