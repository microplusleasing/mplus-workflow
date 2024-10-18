import { CSSProperties, forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, useTransition } from "react";
import * as z from "zod"
import { Form, useForm, FormProvider } from "react-hook-form";
import { CreateLoaSubjectSchema, InsertLoaSubjectSchema } from "@/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { X_SUBJECT_LOA_LIST } from "@prisma/client";
import { IOracleUser } from "@/lib/oracle-mapping";
import { Label } from "../ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Button } from "../ui/button";
import { MoveIcon, PersonIcon, TrashIcon } from "@radix-ui/react-icons";
import { Input } from "../ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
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
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { BeatLoader } from "react-spinners";
import { FormError } from "./form-error";
import { FormSuccess } from "./form-success";
import debounce from "lodash.debounce";
import { createsubjectloalist, maporacleuserbyusername } from "@/lib/setting-loa-service";
import { IReqmaporacleuserbyusername } from "@/interfaces/apis/loa-setting/maporacleuserbyusername/i-req-maporacleuserbyusername";
import { AuthDialog } from "../dialog/auth-dialog";


interface CreateLoaSubjectProps {
    onFormvalidityChange: (isValid: boolean) => void;
    onFormCreateSuccess: (success: boolean, successMessage: string) => void;
    onLoading: (loading: boolean) => void;
}

const CreateLoaSubjectForm = forwardRef((props: CreateLoaSubjectProps, ref) => {

    /* ... loadng create request header ... */
    const [loaList, setLoaList] = useState<(X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[]>()
    const loaListRef = useRef(loaList)
    const [removeloaList, setRemoveLoaList] = useState<(X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[]>()
    const removeloaListRef = useRef(removeloaList)

    const [error, setError] = useState<string | undefined>("");
    const [success, setSuccess] = useState<string | undefined>("");
    const [isPending, startTransition] = useTransition();
    const isSubmitting = useRef(false); // Track submission status
    const [loadingCreateRequestHeader, setLoadingCreateRequestHeader] = useState(false);

    /* ... auth Dialog ... */
    const [openAuthDialog, setOpenAuthDialog] = useState(false);

    /* .... Form ... */
    /* ... create loa list form ... */

    const formCreateListSubjectLoa = useForm<z.infer<typeof CreateLoaSubjectSchema>>({
        resolver: zodResolver(CreateLoaSubjectSchema),
        mode: `onChange`,
        defaultValues: {
            is_line_oa_field: false,
            subject_name_field: '',
            subject_loa_list_field: []
        }
    })

    const {
        formState: { isValid: isValidCreateListSubjectLoa },
        trigger: triggerCreateListSubjectLoa
    } = formCreateListSubjectLoa

    /*... insert loa form ... */
    const [insertLoaFormSuccess, setInsertLoaFormSuccess] = useState<string>('')
    const [insertLoaFormError, setInsertLoaFormError] = useState<string>('')
    const [loadingCheckLoaValid, setLoadingCheckLoaValid] = useState<boolean>(false)
    const [loaSelectName, setLoaSelectName] = useState<string>('')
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

    /* ... handle any interactive ... */
    /* ... Form Create List LOA... */

    const checkInputLoaValid = async (
        insertLoaInputSearch: string,
        tempData: (X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[],
        tempRemoveData: (X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[] | null
    ) => {

        /* ... after debounce (waiting 1 sec) ... */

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

        const reqData: IReqmaporacleuserbyusername = {
            loa_id: insertLoaInputSearch
        }

        setLoadingCheckLoaValid(true)

        // ไม่ต้องเรียก api เช็ค จาก loaList และ removeloaList แทน
        const results = await maporacleuserbyusername(reqData)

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
            checkInputLoaValid(
                insertLoaInputSearch,
                loaListRef.current ?? [],
                removeloaListRef.current ?? null
            )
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

    const handleToggleInsertLoa = () => {
        setIsOpenInsertLoa(true)
    }

    /* ... submit insert loa user ... */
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

        const isDupLoa = loaList?.some((item) => item.LOA_ID == loa_id_field)

        if (isDupLoa) {

            console.log(`เพิ่มรายการผู้อนุมัติไม่สำเร็จ มีรายการผู้อนุมัตินี้อยู่แล้ว`)

            return;
        }

        const addLoaid: X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser } = {
            SUBJECT_ID: '',
            LOA_STAGE: loaList?.length ? loaList?.length + 1 : 1,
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
        setLoaList((prev) => {
            if (!prev) return;
            return [...prev, addLoaid]
        })
        /* ... remove temp remove loa ... */
        setRemoveLoaList((prev) => {
            if (!prev) return prev
            return prev.filter((item) => item.LOA_ID !== addLoaid.LOA_ID)
        })
        formInsertLoa.reset({
            loa_id_field: ''  // Reset loa_id_field or the entire form
        }, {
            keepDirty: false  // Ensure the form is not marked as dirty after reset
        });

    }

    /* ... submit create list subject loa ... */
    const onSubmitCreateListSubjectLoa = (
        values: z.infer<typeof CreateLoaSubjectSchema>
    ) => {
        if (isSubmitting.current) return; // Prevent duplicate submissions

        isSubmitting.current = true;
        setLoadingCreateRequestHeader(true)
        setError('')
        setSuccess('')
        startTransition(async () => {
            try {

                /* ... call server (api) create subject loa list ... */
                const response = await createsubjectloalist(values)

                if (response.isError) {
                    setError(response.responseData.message)
                }

                if (response.responseData.status === 403) {
                    setOpenAuthDialog(true)
                }

                if (response.responseData.status === 200) {
                    setSuccess(response.responseData.message)
                }

            } catch (e: any) {
                setError(`Error (createsubjectloalist) : ${e.message ?? `no error message`}`)
            } finally {
                isSubmitting.current = false
                setLoadingCreateRequestHeader(false)
            }
        })
    }

    const handleToggleSwitchLineOA = async (isActive: boolean) => {
        /* .... set TempData ... */
        const isLoa = loaList?.some((item, i) => !item.LOA_ID)
        if (isActive) {
          /* ... switch = true ... */
          /* ... add loa ... */ {

                if (isLoa) return;

                /* ... สร้างรายการ loa เพื่อเพิ่มใน list tempDataTable ... */
                const addLoa: X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser } = {
                    SUBJECT_ID: '',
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

                setLoaList((prev) => {

                    if (!prev) return [];

                    const newloalist = [addLoa, ...prev]
                    newloalist.map((item, i) => {
                        item.LOA_STAGE = i + 1
                        return item
                    })
                    return newloalist
                })
            }
        } else {
            /* ... switch = false ... */
            setLoaList((prev) => {

                if (!prev) return [];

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


    /* ... Form insert LOA ... */
    const handleSubmitInsertLoa = () => {

    }

    /* ... Table ... */

    const [sorting, setSorting] = useState<SortingState>([])
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
    const [rowSelection, setRowSelection] = useState({})
    const dataIds = useMemo<UniqueIdentifier[]>(
        () => loaList?.map(({ LOA_ID }) => LOA_ID ?? '') || [], // fallback to an empty array
        [loaList]
    );
    const [isOpenInsertLoa, setIsOpenInsertLoa] = useState<boolean>(false)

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
            id: 'drag-handle',
            header: 'Move',
            cell: ({ row }) => <RowDragHandleCell rowId={row.id} />,
            size: 60,
        },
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
        data: loaList ?? [],
        columns: columnsLoa,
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
            setLoaList(data => {

                if (!data) return;

                const oldIndex = dataIds.indexOf(active.id)
                const newIndex = dataIds.indexOf(over.id)

                // Prevent dragging into the first row if the first item doesn't have a username
                if (!(newIndex === 0 && !data[0].LOA_ID)) {

                    let dataarray = arrayMove(data, oldIndex, newIndex); // Reorder the items
                    let restatedata = dataarray.map((item, j) => {
                        item.LOA_STAGE = j + 1
                        return item
                    })
                    return restatedata
                }

                return data; // No changes if the condition is met
            })
        }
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
        setRemoveLoaList((prev) => {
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
        setLoaList((prev) => {

            if (!prev) return;

            const isLineOA = prev.some((item) => (item.LOA_ID === row.original.LOA_ID) && (row.original.LOA_ID === '' || row.original.LOA_ID === null))
            if (isLineOA) {
                formCreateListSubjectLoa.setValue('is_line_oa_field', false)
            }
            const newloalist = prev.filter((item) => item.LOA_ID !== row.original.LOA_ID)
            newloalist.map((item, i) => {
                item.LOA_STAGE = i + 1
                return item;
            })
            return newloalist
        })

    };

    /* ... useEffect ... */

    /* ... intialize ... */
    useEffect(() => {
        setLoaList([])
    }, [])

    useEffect(() => {

        loaListRef.current = loaList;

        /* ... set data to from ... */
        formCreateListSubjectLoa.setValue('subject_loa_list_field',
            loaList ?
                loaList.map(item => ({
                    subject_id: item.SUBJECT_ID ?? '',
                    loa_stage_field: item.LOA_STAGE ?? null,
                    loa_id_field: item.LOA_ID ?? ''
                }))
                : []
        )
        triggerCreateListSubjectLoa()
    }, [loaList])

    useEffect(() => {
        removeloaListRef.current = removeloaList
    }, [removeloaList])

    /* ... handle prop ... */

    // ใช้ส่งค่ากลับไปยัง workflow/page.tsx เพื่อแสดง toast และปิด dialog
    useEffect(() => {
        if (success) {
            // Notify parent component of success
            props.onFormCreateSuccess(true, success);
        }
    }, [success]);

    // ใช้สำหรับการแสดงผล loading ปุ่มสร้าง ในหน้า workflow/page.tsx
    useEffect(() => {
        props.onLoading(loadingCreateRequestHeader)
    }, [loadingCreateRequestHeader])

    // ใช้สำหรับการแสดงผล enable/disable ปุ่ม submit ในหน้า workflow/page.tsx ด้วยค่า valid จากหน้านี้
    useEffect(() => {
        props.onFormvalidityChange(formCreateListSubjectLoa.formState.isValid);
    }, [formCreateListSubjectLoa.formState.isValid, props]);

    // ใช้สำหรับเรียกใช้ function ในหน้านี้ จากหน้า workflow/page.tsx ผ่านปุ่ม submit ในหน้า workflow/page.tsx
    useImperativeHandle(ref, () => ({
        handleSubmitForm: () => {
            formCreateListSubjectLoa.handleSubmit(onSubmitCreateListSubjectLoa)();
        },
        isValid: formCreateListSubjectLoa.formState.isValid,
    }));

    return (
        <>
            <DndContext
                collisionDetection={closestCenter}
                modifiers={[restrictToVerticalAxis]}
                onDragEnd={handleDragEnd}
                sensors={sensors}
            >
                <div className="w-full mt-5">
                    {/* panel setting */}
                    <FormProvider {...formCreateListSubjectLoa}>
                        <Form {...formCreateListSubjectLoa}>
                            <form
                                onSubmit={async (e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    formCreateListSubjectLoa.handleSubmit(onSubmitCreateListSubjectLoa)(e);
                                }}
                            >
                                <div className="space-y-4 w-full">
                                    {/* ชือหัวข้อคำขอ */}
                                    <FormField
                                        control={formCreateListSubjectLoa.control}
                                        name="subject_name_field"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>ชื่อหัวข้อคำขอ</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        {...field}
                                                        disabled={isPending || loadingCreateRequestHeader}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    {/* Swithc Line OA Active */}
                                    <FormField
                                        control={formCreateListSubjectLoa.control}
                                        name="is_line_oa_field"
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
                                </div>
                            </form>
                        </Form>
                    </FormProvider>

                    {/* เพิ่มผู้อนุมัติ */}
                    <FormProvider {...formInsertLoa}>
                        <Form {...formInsertLoa}>
                            <form
                                onSubmit={async (e) => {
                                    e.preventDefault();   // Prevent default submission
                                    e.stopPropagation();  // Stop the event from bubbling up
                                    formInsertLoa.handleSubmit(onSubmitInsertLoa)(e); // Continue with form submission
                                }}
                            >
                                <div className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm mt-4">
                                    <div className="space-y-0.5">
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
                                        </div>
                                    </div>
                                    {/* ปุ่มเพิ่ม LOA */}
                                    <Button
                                        type="button"
                                        disabled={!isValidInsertLoaSubjcet}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            formInsertLoa.handleSubmit(onSubmitInsertLoa)()
                                        }}
                                    >
                                        เพื่มผู้อนุมัติ
                                    </Button>
                                </div>
                            </form>
                        </Form>
                    </FormProvider>
                    {/* Table */}
                    <div className="rounded-md border mt-4">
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
                                    <TableRow>
                                        <TableCell
                                            colSpan={columnsLoa.length}
                                            className="h-24 text-center"
                                        >
                                            ไม่มีรายการผู้อนุมัติ
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </DndContext>
            {/* Auth dialog */}
            <AuthDialog isOpen={openAuthDialog} />
        </>
    )
})

export default CreateLoaSubjectForm