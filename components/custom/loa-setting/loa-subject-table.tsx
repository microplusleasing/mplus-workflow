"use client"

import { CSSProperties, useCallback, useRef } from "react"
import * as React from "react"
import * as z from "zod"
import {
  MoveIcon,
  PersonIcon,
  TrashIcon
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
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { useForm } from "react-hook-form"
import { InsertLoaSubjectSchema, UpdateLoaSubjectSchema } from "@/schemas"
import { zodResolver } from "@hookform/resolvers/zod"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { BeatLoader } from "react-spinners"
import { checkinsertloalistbyusername, updateloalist } from "@/lib/setting-loa-service"
import { IReqcheckinsertloabyusername } from "@/interfaces/apis/loa-setting/checkinsertloabyusername/i-req-checkinsertloabyusername"
import { FormSuccess } from "@/components/forms/form-success"
import { FormError } from "@/components/forms/form-error"
import debounce from 'lodash.debounce'
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import { AuthDialog } from "@/components/dialog/auth-dialog"


interface LoaSubjectTableProps {
  data: (X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[],
  originalData: (X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[],
  subject_id: string,
  currentpage: number,
  index: number,
  isEdit: boolean,
  isDataEdit: boolean,
  closeEdit: (
    close: boolean,
    status: 'success' | 'error' | 'close' | 'close_from_other_tab',
    currentpage: number,
    resultUpdate: (X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[] | null,
    message: string,
    index: number
  ) => void,
  onDataEditChange: (editstate: boolean, index: number) => void,
  onDataChange: (data: (X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[], index: number) => void
}

export function LoaSubjectTable(
  {
    data,
    originalData,
    subject_id,
    currentpage,
    index,
    isEdit,
    isDataEdit,
    closeEdit,
    onDataEditChange,
    onDataChange
  }: LoaSubjectTableProps
) {

  /* ... auth Dialog ... */
  const [openAuthDialog, setOpenAuthDialog] = useState(false);

  const { toast } = useToast();
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})
  const [isOpenInsertLoa, setIsOpenInsertLoa] = useState<boolean>(false)

  // Store the original data (this will not change)
  // const [originalData] = useState<(X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[]>(data)

  const [tempDataTable, setTempDataTable] = useState<(X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[]>(data)
  const tempDataTableRef = useRef(tempDataTable);
  const [tempRemoveLoa, setTempRemoveLoa] = useState<(X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[] | null>(null)
  const tempRemoveLoaRef = useRef(tempRemoveLoa);
  const dataIds = React.useMemo<UniqueIdentifier[]>(
    () => tempDataTable?.map(({ LOA_ID }) => LOA_ID ?? ''),
    [tempDataTable]
  )
  const isLineOaStatus = data.some((loalist, i) => i == 0 && !loalist.oracle_user.full_name)

  /* ... Form Update loa list message state ... */
  const [loadingUpdateLoa, setLoadingUpdateLoa] = useState<boolean>(false)

  /* ... update form ... */
  const formUpdateLoa = useForm<z.infer<typeof UpdateLoaSubjectSchema>>({
    resolver: zodResolver(UpdateLoaSubjectSchema),
    mode: 'onChange',
    defaultValues: {
      subject_id_field: subject_id,
      is_line_oa: isLineOaStatus,
      subject_loa_list_field: tempDataTable ?
        tempDataTable.map(item => ({
          subject_id: item.SUBJECT_ID ?? '',
          loa_stage_field: item.LOA_STAGE ?? null,
          loa_id_field: item.LOA_ID ?? ''
        }))
        : []
    }
  })

  const {
    formState: { isValid: isValidUpdateLoaSubject, errors: UpdateLoaSubjectError },
    trigger: triggerUpdateLoa
  } = formUpdateLoa

  /* ... Form insert loa message state ... */
  const [insertLoaFormSuccess, setInsertLoaFormSuccess] = useState<string>('')
  const [insertLoaFormError, setInsertLoaFormError] = useState<string>('')
  const [loadingCheckLoaValid, setLoadingCheckLoaValid] = useState<boolean>(false)
  const [loaSelectName, setLoaSelectName] = useState<string>('')

  /* ... insert loa form ... */
  const formInsertLoa = useForm<z.infer<typeof InsertLoaSubjectSchema>>({
    resolver: zodResolver(InsertLoaSubjectSchema),
    mode: 'onChange',
    defaultValues: {
      is_valid: false,
      loa_id_field: '',
      full_name_field: '',
      first_name_field: '',
      last_name_field: '',
      email_field: ''
    }
  })

  const {
    formState: { isValid: isValidInsertLoaSubjcet },
    trigger: triggerInsertLoa
  } = formInsertLoa

  /* .... useEffect .... */

  useEffect(() => {
    setTempDataTable(data)
    formUpdateLoa.setValue(`is_line_oa`, isLineOaStatus)
  }, [])

  // Detect changes to the tempDataTable to toggle the edit state
  useEffect(() => {

    const compare_data_equal_result = JSON.stringify(tempDataTable) === JSON.stringify(originalData)
    onDataEditChange(!compare_data_equal_result, index)
    onDataChange(tempDataTable, index)
    tempDataTableRef.current = tempDataTable;

    /* ... set data to from ... */
    formUpdateLoa.setValue('subject_loa_list_field',
      tempDataTable ?
        tempDataTable.map(item => ({
          subject_id: item.SUBJECT_ID ?? '',
          loa_stage_field: item.LOA_STAGE ?? null,
          loa_id_field: item.LOA_ID ?? ''
        }))
        : []
    )
    triggerUpdateLoa()
  }, [tempDataTable])

  useEffect(() => {
    tempRemoveLoaRef.current = tempRemoveLoa
  }, [tempRemoveLoa])

  useEffect(() => {
    setTempDataTable(data)
    formUpdateLoa.setValue('is_line_oa', isLineOaStatus)
  }, [data])

  useEffect(() => {

    if (isDataEdit) {
      /* ... set index stage by sequence ... */
      setTempDataTable((tempdata) => {
        tempdata.map((item, index) => {
          item.LOA_STAGE = index + 1
          return item
        })
        return tempdata
      })
    }
  }, [isDataEdit])

  // Cell Component
  const RowDragHandleCell = ({ rowId }: { rowId: string }) => {
    const { attributes, listeners } = useSortable({
      id: rowId,
    })
    return (
      // Alternatively, you could set these attributes on the rows themselves
      <Button  {...attributes} {...listeners} variant="outline" size="icon" type="button">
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


  const columnsLoa: ColumnDef<(X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })>[] = [
    {
      accessorKey: "LOA_STAGE",
      header: () => <div className="ml-5">Stage.</div>,
      cell: ({ row }) => (
        <div className="ml-5">{row.getValue("LOA_STAGE")}</div>
      ),
    },
    {
      accessorKey: "FULL_NAME",
      header: () => <div>ชื่อ-นามสกุล</div>,
      cell: ({ row }) => (
        <div className={`${!row.original.oracle_user.full_name && row.index == 0 ? 'text-emerald-400' : ''} min-w-[150px]`}>
          {!row.original.oracle_user.full_name && row.index == 0
            ? 'Line OA'
            : row.original.oracle_user.full_name}
        </div>
      )
    },
    {
      accessorKey: "USERNAME",
      header: () => <div>Username.</div>,
      cell: ({ row }) => <div >{row.original.LOA_ID}</div>,
    },
    {
      accessorKey: "EMAIL",
      header: () => <div>Email</div>,
      cell: ({ row }) => <div>{row.original.oracle_user.email}</div>
    },
  ]

  const columnsLoaEdit: ColumnDef<(X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })>[] = [
    {
      id: 'drag-handle',
      header: 'Move',
      cell: ({ row }) => <RowDragHandleCell rowId={row.id} />,
      size: 60,
    },
    ...columnsLoa.filter((item, i) => {
      return item
    }),
    {
      header: 'Remove',
      cell: ({ row }) => (
        <div>
          <Button
            variant="outline"
            size="icon"
            type="button"
            onClick={() => {
              handleRemoveLoa(row)
            }}
          >
            <TrashIcon className="h-4 w-4" />
          </Button>
        </div>
      )
    }
  ]


  const table = useReactTable({
    data: tempDataTable,
    columns: isEdit && !loadingUpdateLoa ? columnsLoaEdit : columnsLoa,
    getRowId: row => row.LOA_ID ?? '',
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    defaultColumn: {
      size: 200,
      minSize: 50,
      maxSize: 200
    },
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

        // Prevent dragging into the first row if the first item doesn't have a username
        if (!(newIndex === 0 && !data[0].LOA_ID)) {

          let dataarray = arrayMove(data, oldIndex, newIndex); // Reorder the items
          let restatedata = dataarray.map((item, index_j) => {
            item.LOA_STAGE = index_j + 1
            return item
          })
          return restatedata
        }

        return data; // No changes if the condition is met
      })
    }
  }

  /* .... ยืนยันการอัพเดท Loa  ... */
  const onSubmitUpdateLoaList = async (
    formdata: z.infer<typeof UpdateLoaSubjectSchema>
  ) => {
    /* ... update loa through api ... */
    setLoadingUpdateLoa(true)
    const result = await updateloalist(formdata)

    if (result.responseData.status === 403) {
      setOpenAuthDialog(true)
    }

    if (result.isError) {
      setLoadingUpdateLoa(false)
      closeEdit(true, 'error', currentpage, null, result.responseData.message ?? `อัพเดทรายการคำขอไม่สำเร็จ !`, index)
    }

    /* ... success update loa list ... */

    if (!result.isError) {
      setLoadingUpdateLoa(false)
      closeEdit(true, 'success', currentpage, result.responseData.data ?? null, result.responseData.message ?? `อัพเดทรายการคำขอสำเร็จ !`, index)
    }


  }

  const handleToggleInsertLoa = () => {
    setIsOpenInsertLoa(true)
  }

  const onSubmitInsertLoa = (
    data: z.infer<typeof InsertLoaSubjectSchema>
  ) => {
    /* ... add Loa id to tempDataTable ... */
    const validatedFields = InsertLoaSubjectSchema.safeParse(data)

    if (!validatedFields.success) {
      return;
    }

    const {
      loa_id_field,
      full_name_field,
      first_name_field,
      last_name_field,
      email_field
    } = validatedFields.data

    /* ... สร้างรายการ loa เพื่อเพิ่มใน list tempDataTable ... */

    /* ... ถ้ารายการมี loa นี้อยู่แล้วให้ skip ไป ... */

    const isDupLoa = tempDataTable.some((item) => item.LOA_ID == loa_id_field)

    if (isDupLoa) {
      toast({
        variant: 'destructive',
        title: 'เพิ่มรายการผู้อนุมัติไม่สำเร็จ !',
        description: `มีรายการผู้อนุมัตินี้อยู่แล้ว`
      })

      return;
    }

    const addLoaid: X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser } = {
      SUBJECT_ID: subject_id,
      LOA_STAGE: tempDataTable.length + 1,
      LOA_ID: loa_id_field,
      CREATED_TIME: null,
      UPD_USER: '',
      UPDATED_TIME: null,
      oracle_user: {
        email: email_field ?? '',
        first_name: first_name_field ?? '',
        full_name: full_name_field ?? '',
        last_name: last_name_field ?? ''
      }
    }

    /* ... clear data in popup (formInsertLoa , any state) and close popup ... */
    setIsOpenInsertLoa(false)
    setLoaSelectName('')
    setInsertLoaFormError('')
    setInsertLoaFormSuccess('')
    triggerInsertLoa()
    setTempDataTable((prev) => [...prev, addLoaid])
    /* ... remove temp remove loa ... */
    setTempRemoveLoa((prev) => {
      if (!prev) return prev
      return prev.filter((item) => item.LOA_ID !== addLoaid.LOA_ID)
    })
    formInsertLoa.reset({
      loa_id_field: ''  // Reset loa_id_field or the entire form
    }, {
      keepDirty: false  // Ensure the form is not marked as dirty after reset
    });

  }

  /* ... handle active loa ... */

  const handleToggleSwitchLineOA = async (isActive: boolean) => {
    /* .... set TempData ... */
    const isLoa = tempDataTable.some((item, i) => !item.LOA_ID)
    if (isActive) {
      /* ... switch = true ... */
      /* ... add loa ... */ {

        if (isLoa) return;

        /* ... สร้างรายการ loa เพื่อเพิ่มใน list tempDataTable ... */
        const addLoa: X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser } = {
          SUBJECT_ID: subject_id,
          LOA_STAGE: 1,
          LOA_ID: null,
          CREATED_TIME: null,
          UPD_USER: '',
          UPDATED_TIME: null,
          oracle_user: {
            email: '',
            first_name: '',
            full_name: '',
            last_name: ''
          }
        }

        setTempDataTable(() => {

          const newloalist = [addLoa, ...tempDataTable]
          newloalist.map((item, i) => {
            item.LOA_STAGE = i + 1
            return item
          })
          return newloalist
        })
      }
    } else {
      /* ... switch = false ... */
      setTempDataTable((prev) => {

        const newloalist = prev.filter((item) => item.LOA_ID)

        if (newloalist.length !== 0) {
          newloalist.map((item, i) => {
            item.LOA_STAGE = i + 1
            return item
          })
        }

        return newloalist
      })
    }
  }

  // Handle reset when clicking "ยกเลิก"
  const handleCancleEdit = () => {
    // Reset to the original data
    const reState = originalData.map((item, i) => { item.LOA_STAGE = i + 1; return item })
    setTempDataTable(reState)
    onDataEditChange(false, index)
    const isLineOaStatus = data.some((loalist, i) => i == 0 && !loalist.oracle_user.full_name)
    formUpdateLoa.setValue('is_line_oa', isLineOaStatus)
    closeEdit(true, 'close', currentpage, null, 'close', index)
  }

  /* ... handle insert new loa to list ... */


  /* ... checkinput is call api to check valid of insert status of subject_id and loa_id with handle wait for 1 sec for call request ... */
  const checkInputLoaValid = async (
    insertLoaInputSearch: string,
    tempData: (X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[],
    tempRemoveData: (X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[] | null
  ) => {

    console.log(`waiting 1 sec`)
    /* ... ตรวจสอบ input loa ว่ายังไม่มีการ add เข้าไปใน list ผ่านทาง client มาก่อน ... */
    const isContainLoa = tempData.some((item) => item.LOA_ID === insertLoaInputSearch)
    /* ... ตรวจสอบ temp remove loa list ว่าเคยลบไปแล้วหรือเปล่า ... */
    let isEverRemove: boolean = false
    if (tempRemoveData) {
      isEverRemove = tempRemoveData.some((item) => item.LOA_ID === insertLoaInputSearch) ?? false
    }


    if (isContainLoa) {
      setInsertLoaFormSuccess(``)
      setInsertLoaFormError(`มีการเพิ่ม Username : ${insertLoaInputSearch} นี้ไปยังรายการหัวข้อคำขอแล้ว`)
      formInsertLoa.setValue('full_name_field', '')
      formInsertLoa.setValue('first_name_field', '')
      formInsertLoa.setValue('last_name_field', '')
      formInsertLoa.setValue('email_field', '')
      formInsertLoa.setValue('is_valid', false)
      triggerInsertLoa();
      return;
    }

    /* ... handle input '' ... */
    if (!insertLoaInputSearch) {
      setLoaSelectName('')
      setInsertLoaFormError('')
      setInsertLoaFormSuccess('')
      return;
    }

    if (isEverRemove && !isContainLoa) {
      /* ... กรณีมีการลบ loa นี้ไปแล้ว แล้วทำการเลือกใหม่ ... */
      setInsertLoaFormError('')

      const selectloa = tempRemoveData?.find((item) => item.LOA_ID === insertLoaInputSearch)
      if (!selectloa) {
        setInsertLoaFormError('ผิดพลาด ไม่สามารถเลือก username นี้ได้')
        return;
      }
      setLoaSelectName(selectloa.oracle_user.full_name)
      setInsertLoaFormSuccess(`username loa ผ่านเงื่อนไข !`)
      formInsertLoa.setValue('full_name_field', selectloa.oracle_user.full_name)
      formInsertLoa.setValue('first_name_field', selectloa.oracle_user.first_name)
      formInsertLoa.setValue('last_name_field', selectloa.oracle_user.last_name)
      formInsertLoa.setValue('email_field', selectloa.oracle_user.email)
      formInsertLoa.setValue('is_valid', true)
      triggerInsertLoa();
      return;
    }

    const reqData: IReqcheckinsertloabyusername = {
      loa_id: insertLoaInputSearch,
      subject_id: subject_id
    }

    setLoadingCheckLoaValid(true)
    const results = await checkinsertloalistbyusername(reqData)

    if (results.responseData.status === 403) {
      setOpenAuthDialog(true)
    }

    /* ... waiting implement ... */

    if (results.isError) {
      setLoadingCheckLoaValid(false)
      setInsertLoaFormSuccess('')
      setLoaSelectName(`ไม่พบชื่อผู้ใช้งานในระบบ`)
      setInsertLoaFormError(results.responseData.message ?? 'Error call api')
      formInsertLoa.setValue('full_name_field', '')
      formInsertLoa.setValue('first_name_field', '')
      formInsertLoa.setValue('last_name_field', '')
      formInsertLoa.setValue('email_field', '')
      formInsertLoa.setValue('is_valid', false)
      triggerInsertLoa();
    }

    if (results.isError == false) {
      /* ... success check valid insert loa id ... */
      setLoadingCheckLoaValid(false)
      setInsertLoaFormError('')
      setLoaSelectName(results.responseData.data.full_name)
      setInsertLoaFormSuccess(results.responseData.message ?? `ตรวจสอบแล้วสามารถเพิ่ม LOA ได้`)
      formInsertLoa.setValue('full_name_field', results.responseData.data.full_name)
      formInsertLoa.setValue('first_name_field', results.responseData.data.first_name)
      formInsertLoa.setValue('last_name_field', results.responseData.data.last_name)
      formInsertLoa.setValue('email_field', results.responseData.data.email)
      formInsertLoa.setValue('is_valid', true)
      triggerInsertLoa();
    }

  }

  const debounceInsertLoaInput = useCallback(
    debounce((insertLoaInputSearch: string) => {
      checkInputLoaValid(insertLoaInputSearch, tempDataTableRef.current, (tempRemoveLoaRef ? tempRemoveLoaRef.current : null))
    }, 1000), []
  )

  const handleInsertLoaChange = (value: string) => {
    formInsertLoa.setValue('loa_id_field', value)
    formInsertLoa.setValue('is_valid', false)
    triggerInsertLoa();
    setLoaSelectName('')
    setInsertLoaFormError('')
    setInsertLoaFormSuccess('')
    debounceInsertLoaInput(value)
  }

  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {})
  )

  /* ... Remove LOA from list ... */
  const handleRemoveLoa = (
    row: Row<
      {
        SUBJECT_ID: string;
        LOA_STAGE: number;
        LOA_ID: string | null;
        UPD_USER: string | null;
        CREATED_TIME: Date | null;
        UPDATED_TIME: Date | null
      } & { oracle_user: IOracleUser }>) => {

    /* ... add remove record to temp remove ... */
    setTempRemoveLoa((prev) => {
      if (prev) {
        const isBeenRemove = prev.some((item) => item.LOA_ID === row.original.LOA_ID);

        // If item exists in the array, remove it
        if (isBeenRemove) {
          return prev.filter((item) => item.LOA_ID !== row.original.LOA_ID);
        }
        // If it doesn't exist, add it (optional, depends on your use case)
        else {
          return [...prev, row.original];
        }
      } else {
        return [row.original]
      }
    });


    /* ... remove row from temp data ... */
    setTempDataTable((prev) => {
      const isLineOA = prev.some((item) => (item.LOA_ID === row.original.LOA_ID) && (row.original.LOA_ID === '' || row.original.LOA_ID === null))
      if (isLineOA) {
        formUpdateLoa.setValue('is_line_oa', false)
      }
      const newloalist = prev.filter((item) => item.LOA_ID !== row.original.LOA_ID)
      newloalist.map((item, i) => {
        item.LOA_STAGE = i + 1
        return item;
      })
      return newloalist
    })

  };

  return (
    <>
      <DndContext
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis]}
        onDragEnd={handleDragEnd}
        sensors={sensors}
      >
        <div className="w-full mt-5">
          <Form {...formUpdateLoa}>
            <form
              className="w-full space-y-6"
              onSubmit={formUpdateLoa.handleSubmit(onSubmitUpdateLoaList)}
            >
              {isEdit && (
                <div className="flex flex-col sm:flex-row justify-between space-x-4 py-4 mt-4">
                  <div className="space-y-4 w-full">
                    <FormField
                      control={formUpdateLoa.control}
                      name="is_line_oa"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                          <div className="space-y-0.5">
                            <FormLabel>Line OA</FormLabel>
                            <FormDescription className={field.value ? `text-emerald-500` : `text-rose-500`}>
                              {field.value ? 'ACTIVE' : 'INACTIVE'}
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={async (e) => {
                                await handleToggleSwitchLineOA(e)
                                field.onChange(e);  // Update the form's is_line_oa field
                              }}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    {/* ปุ่มเพิ่มรายชื่อผู้อนุมัติ */}

                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                      <div className="space-y-0.5">
                        <Label>ผู้อนุมัติ</Label>
                        <FormDescription >
                          จำนวนผู้อนุมัติทั้งหมด {tempDataTable.length} คน
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Popover
                          open={isOpenInsertLoa}
                          onOpenChange={(open) => {
                            setIsOpenInsertLoa(open);
                            if (!open) {
                              // Reset the form to initial state, ensuring it is not marked as dirty
                              setLoaSelectName('')
                              setInsertLoaFormError('')
                              setInsertLoaFormSuccess('')
                              formInsertLoa.reset({
                                loa_id_field: ''  // Reset loa_id_field or the entire form
                              }, {
                                keepDirty: false  // Ensure the form is not marked as dirty after reset
                              });
                            }
                          }}
                        >
                          <PopoverTrigger asChild>
                            <Button
                              type="button"
                              onClick={handleToggleInsertLoa}
                            >
                              <PersonIcon className="w-4 h-4 mr-3" />
                              เพื่มรายชื่อผู้อนุมัติ
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-80">
                            <Form {...formInsertLoa}>
                              <form
                                onSubmit={(e) => {
                                  e.preventDefault();   // Prevent default submission
                                  e.stopPropagation();  // Stop the event from bubbling up
                                  formInsertLoa.handleSubmit(onSubmitInsertLoa)(e); // Continue with form submission
                                }}
                              >
                                <div className="grid gap-4">
                                  <div className="space-y-2">
                                    <h4 className="font-medium leading-none">
                                      กรอก Username พนักงานผู้อนุมัติ
                                    </h4>
                                    <p className="text-sm text-muted-foreground">
                                      ตัวอย่าง 10654xxx
                                    </p>
                                  </div>
                                  <FormField
                                    control={formInsertLoa.control}
                                    name="loa_id_field"
                                    render={({ field }) => (
                                      <FormItem>
                                        <div className="grid gap-2">
                                          <div className="grid grid-cols-3 items-center gap-4">
                                            <FormLabel>Username</FormLabel>
                                            <FormControl>
                                              <Input
                                                {...field}
                                                onChange={(e) => {
                                                  const value = e.target.value
                                                  field.onChange(value)
                                                  handleInsertLoaChange(value)
                                                }}
                                                className="col-span-2 h-8"
                                              />
                                            </FormControl>
                                          </div>
                                        </div>
                                        <FormMessage />
                                        {/* processing loading */}
                                        {loadingCheckLoaValid && (
                                          <div className="flex justify-center">
                                            <BeatLoader className="mt-2" />
                                          </div>
                                        )}
                                        {/* ชื่อ loa */}
                                        {loaSelectName && (
                                          <p className="text-emerald-700 text-base">
                                            {loaSelectName}
                                          </p>
                                        )}
                                        {/* card Form Mesasge */}
                                        <FormError message={insertLoaFormError} />
                                        <FormSuccess message={insertLoaFormSuccess} />

                                      </FormItem>
                                    )}
                                  />
                                  {/* ปุ่มเพิ่ม LOA */}
                                  <Button
                                    type="submit"
                                    disabled={!isValidInsertLoaSubjcet}
                                  >
                                    เพื่มผู้อนุมัติ
                                  </Button>
                                </div>
                              </form>
                            </Form>
                          </PopoverContent>
                        </Popover>
                      </FormControl>
                    </FormItem>
                  </div>
                </div>
              )}
              {/* Table */}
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
                            )
                            )}
                          </TableRow>
                        ))
                      )
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={isEdit ? columnsLoaEdit.length : columnsLoa.length}
                          className="h-24 text-center"
                        >
                          ไม่มีรายการผู้อนุมัติ
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
                {/* <pre>{JSON.stringify(tempDataTable, null, 2)}</pre> */}
              </div>
              {/* Form Message */}
              <div className="flex justify-end">
                <FormMessage>
                  {UpdateLoaSubjectError.subject_loa_list_field?.message}
                </FormMessage>
              </div>
              <div className="flex items-center justify-end space-x-2 py-4">
                {isEdit && (
                  <div className="space-y-2">
                    {/* Loading */}
                    {loadingUpdateLoa && (
                      <>
                        <div className="flex flex-col items-center justify-center">
                          <div>
                            <BeatLoader />
                          </div>
                          <div className="text-sm">
                            Loading ...
                          </div>
                        </div>
                      </>
                    )}
                    {/* Button */}
                    <div className="space-x-2">
                      {isDataEdit && (
                        <Button
                          type="submit"
                          variant="outline"
                          size="lg"
                          disabled={loadingUpdateLoa || !isValidUpdateLoaSubject}
                        >
                          ยืนยัน
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        onClick={handleCancleEdit}
                        disabled={loadingUpdateLoa}
                      >
                        ยกเลิก
                      </Button>
                    </div>
                  </div>
                )}
              </div>
              {/* line end */}
              <Skeleton className="w-full h-[2px]" />
              <div className="m-3" />
            </form>
          </Form>
        </div>
      </DndContext>
      {/* Auth Dialog */}
      <AuthDialog isOpen={openAuthDialog} />
    </>
  )
}

