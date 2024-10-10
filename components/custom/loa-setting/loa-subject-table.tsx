"use client"

import { CSSProperties } from "react"
import * as React from "react"
import {
  CaretSortIcon,
  ChevronDownIcon,
  DotsHorizontalIcon,
  MoveIcon
} from "@radix-ui/react-icons"
import {
  ColumnDef,
  ColumnFiltersState,
  Row,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { X_SUBJECT_LOA_LIST } from "@prisma/client"
import { IOracleUser } from "@/lib/oracle-mapping"
import { Skeleton } from "@/components/ui/skeleton"
import { useEffect, useState } from "react"
// needed for table body level scope DnD setup
import {
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  type DragEndEvent,
  type UniqueIdentifier,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'

// needed for row & cell level scope DnD setup
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

// Cell Component
const RowDragHandleCell = ({ rowId }: { rowId: string }) => {
  const { attributes, listeners } = useSortable({
    id: rowId,
  })
  return (
    // Alternatively, you could set these attributes on the rows themselves
    <Button  {...attributes} {...listeners} variant="outline" size="icon">
      <MoveIcon className="h-4 w-4" />
    </Button>
  )
}

// Row Component
const DraggableRow = ({ row }: { row: Row<(X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })> }) => {
  const { transform, transition, setNodeRef, isDragging } = useSortable({
    id: row.original.LOA_ID || '',
  })

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform), //let dnd-kit do its thing
    transition: transition,
    opacity: isDragging ? 0.8 : 1,
    zIndex: isDragging ? 1 : 0,
    position: 'relative',
  }
  return (
    // connect row ref to dnd-kit, apply important styles
    <TableRow ref={setNodeRef} style={style}>
      {row.getVisibleCells().map(cell => (
        <TableCell key={cell.id} style={{ width: cell.column.getSize() }}>
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
    </TableRow>
  )
}


export const columnsLoa: ColumnDef<(X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })>[] = [
  {
    accessorKey: "LOA_STAGE",
    header: () => <div className="ml-5">Stage.</div>,
    cell: ({ row }) => (
      <div className="ml-5">{row.getValue("LOA_STAGE")}</div>
    ),
  },
  {
    accessorKey: "FULL_NAME",
    header: "ชื่อนาม-นามสกุล",
    cell: ({ row }) => (
      <div className={`${!row.original.oracle_user.full_name && row.index == 0 ? 'text-emerald-400' : ''}`}>
        {!row.original.oracle_user.full_name && row.index == 0
          ? 'Line OA'
          : row.original.oracle_user.full_name}
      </div>
    ),
  },
  {
    accessorKey: "USERNAME",
    header: "Username",
    cell: ({ row }) => <div >{row.original.LOA_ID}</div>,
  },
]

export const columnsLoaEdit: ColumnDef<(X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })>[] = [
  ...columnsLoa,
  {
    id: 'drag-handle',
    header: 'Move',
    cell: ({ row }) => <RowDragHandleCell rowId={row.id} />,
    size: 60,
  },
  {
    id: "actions",
    enableHiding: true,
    cell: ({ row }) => {
      const payment = row.original

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <DotsHorizontalIcon className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(payment.LOA_ID ?? '-')}
            >
              Copy payment ID
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>View customer</DropdownMenuItem>
            <DropdownMenuItem>View payment details</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  }
]

interface LoaSubjectTableProps {
  data: (X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[],
  index: number,
  isEdit: boolean,
  onClose: (
    close: boolean,
    status: 'success' | 'error' | 'close',
    message: string,
    index: number
  ) => void
}

export function LoaSubjectTable(
  {
    data,
    index,
    isEdit,
    onClose
  }: LoaSubjectTableProps
) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})

  // Store the original data (this will not change)
  const [originalData] = useState<(X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[]>(data)

  const [tempDataTable, setTempDataTable] = useState<(X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[]>(data)
  const [isDataEdit, setIsDataEdit] = useState(false)
  const dataIds = React.useMemo<UniqueIdentifier[]>(
    () => tempDataTable?.map(({ LOA_ID }) => LOA_ID ?? ''),
    [tempDataTable]
  )

  useEffect(() => {
    setTempDataTable(data)
  }, [])

  // Detect changes to the tempDataTable to toggle the edit state
  useEffect(() => {
    if (JSON.stringify(data) !== JSON.stringify(tempDataTable)) {
      setIsDataEdit(true)
    } else {
      setIsDataEdit(false)
    }
  }, [tempDataTable])

  const table = useReactTable({
    data: tempDataTable,
    columns: isEdit ? columnsLoaEdit : columnsLoa,
    getRowId: row => row.LOA_ID ?? '',
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  })

  // reorder rows after drag & drop
  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (active && over && active.id !== over.id) {
      setTempDataTable(data => {
        const oldIndex = dataIds.indexOf(active.id)
        const newIndex = dataIds.indexOf(over.id)
        return arrayMove(data, oldIndex, newIndex) //this is just a splice util
      })
    }
  }

  // Handle reset when clicking "ยกเลิก"
  function handleCancel() {
    // Reset to the original data
    setTempDataTable(originalData)
    setIsDataEdit(false)
    onClose(true, 'close', 'close', index)
  }

  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {})
  )

  return (
    <DndContext
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis]}
      onDragEnd={handleDragEnd}
      sensors={sensors}
    >
      <div className="w-full mt-5">
        {isEdit && (
          <div className="flex space-x-4 py-4 mt-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="ml-auto">
                  Columns <ChevronDownIcon className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {table
                  .getAllColumns()
                  .filter((column) => column.getCanHide())
                  .map((column) => {
                    return (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        className="capitalize"
                        checked={column.getIsVisible()}
                        onCheckedChange={(value) =>
                          column.toggleVisibility(!!value)
                        }
                      >
                        {column.id}
                      </DropdownMenuCheckboxItem>
                    )
                  })}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button>
              Test
            </Button>
          </div>
        )}
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                      </TableHead>
                    )
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                isEdit ? (
                  // Use DnD Context and Sortable Context when isEdit is true
                  <SortableContext
                    items={dataIds}
                    strategy={verticalListSortingStrategy}
                  >
                    {table.getRowModel().rows.map((row) => (
                      <DraggableRow key={row.id} row={row} />
                    ))}
                  </SortableContext>
                ) : (
                  // Regular rendering when not in edit mode
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && "selected"}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                )
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={isEdit ? columnsLoaEdit.length : columnsLoa.length}
                    className="h-24 text-center"
                  >
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {/* <pre>{JSON.stringify(tempDataTable, null, 2)}</pre> */}
        </div>
        <div className="flex items-center justify-end space-x-2 py-4">
          {isEdit && (
            <div className="space-x-2">
              {isDataEdit && (
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => { }}
                >
                  ยืนยัน
                </Button>
              )}
              <Button
                variant="outline"
                size="lg"
                onClick={handleCancel}
              >
                ยกเลิก
              </Button>
            </div>
          )}
        </div>
        {/* line end */}
        <Skeleton className="m-3 w-full h-[2px]" />
      </div>
    </DndContext>
  )
}
