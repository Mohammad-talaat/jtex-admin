import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { flexRender, getCoreRowModel, getSortedRowModel, useLegacyTable, } from '@tanstack/react-table/legacy';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
export function DataTable({ data, columns, onRowClick, empty, }) {
    const [sorting, setSorting] = useState([]);
    const table = useLegacyTable({
        data,
        columns,
        state: { sorting },
        onSortingChange: setSorting,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getRowId: (row) => row.id,
    });
    return (_jsx("div", { className: "overflow-hidden rounded-xl border bg-white", children: _jsxs(Table, { children: [_jsx(TableHeader, { children: table.getHeaderGroups().map((group) => (_jsx(TableRow, { className: "hover:bg-transparent", children: group.headers.map((header) => {
                            const sorted = header.column.getIsSorted();
                            return (_jsx(TableHead, { children: header.isPlaceholder ? null : (_jsxs("button", { type: "button", className: "inline-flex items-center gap-1 text-start", onClick: header.column.getToggleSortingHandler(), children: [flexRender(header.column.columnDef.header, header.getContext()), sorted === 'asc' ? (_jsx(ArrowUp, { className: "size-3.5" })) : sorted === 'desc' ? (_jsx(ArrowDown, { className: "size-3.5" })) : (_jsx(ArrowUpDown, { className: "size-3.5 opacity-40" }))] })) }, header.id));
                        }) }, group.id))) }), _jsx(TableBody, { children: table.getRowModel().rows.length === 0 ? (_jsx(TableRow, { children: _jsx(TableCell, { colSpan: columns.length, className: "h-24 text-center text-muted-foreground", children: empty }) })) : (table.getRowModel().rows.map((row) => (_jsx(TableRow, { className: onRowClick ? 'cursor-pointer' : undefined, onClick: () => onRowClick?.(row.original), children: row.getVisibleCells().map((cell) => (_jsx(TableCell, { children: flexRender(cell.column.columnDef.cell, cell.getContext()) }, cell.id))) }, row.id)))) })] }) }));
}
