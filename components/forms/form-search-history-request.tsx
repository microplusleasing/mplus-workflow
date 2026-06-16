"use client"
import * as React from "react"
import * as z from "zod"
import { X_SUBJECT_LOA } from "@prisma/client";
import { Check, ChevronsUpDown, ChevronDownIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Label } from "@/components/ui/label"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { IconSearch } from "@tabler/icons-react"
import { IconRefresh } from "@tabler/icons-react"

import { Input } from "@/components/ui/input"
import { th } from "date-fns/locale"
import { format } from "date-fns"
import { useForm } from "react-hook-form"
import { SearchRequestHistorySchema } from "@/schemas"
import { zodResolver } from "@hookform/resolvers/zod"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form"

type SearchHistoryRequstProps = {
  subject: X_SUBJECT_LOA[]
  onsearch: (values: z.infer<typeof SearchRequestHistorySchema>) => void
  onclear: () => void
}

const SearchHistoryRequestForm = React.forwardRef<
  HTMLFormElement,
  SearchHistoryRequstProps
>(({ subject, onsearch, onclear }, ref) => {

  React.useEffect(() => {
    if (subject) {
      setSubjects(subject)
    }
  }, [subject])

  /* ... search Request History Form ... */
  const formSearchRequestHistory = useForm<z.infer<typeof SearchRequestHistorySchema>>({
    resolver: zodResolver(SearchRequestHistorySchema),
    mode: `onChange`,
    defaultValues: {
      create_date_field: undefined,
      request_type_list_field: undefined,
      request_no_field: null
    }
  })

  const [subjects, setSubjects] = React.useState<SearchHistoryRequstProps["subject"]>([]);

  const onSubmit = async (
    values: z.infer<typeof SearchRequestHistorySchema>
  ) => {
    onsearch(values)
  }

  return (
    <Form {...formSearchRequestHistory}>
      <form
        onSubmit={formSearchRequestHistory.handleSubmit(onSubmit)}
        className="w-full"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

          {/* วันที่สร้างรายการ */}
          <FormField
            control={formSearchRequestHistory.control}
            name="create_date_field"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-3">
                <FormLabel className="px-1">วันที่สร้างรายการ</FormLabel>

                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full justify-between font-normal"
                      >
                        {field.value
                          ? format(field.value, "d MMMM yyyy", { locale: th }).replace(
                            /\d{4}$/,
                            (y) => String(Number(y) + 543)
                          )
                          : "เลือกวัน"}
                        <ChevronDownIcon />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>

                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      locale={th}
                      mode="single"
                      captionLayout="dropdown"
                      selected={field.value}
                      onSelect={field.onChange}
                    />
                  </PopoverContent>
                </Popover>

                <FormMessage />
              </FormItem>
            )}
          />

          {/* ประเภทคำขอ */}
          <FormField
            control={formSearchRequestHistory.control}
            name="request_type_list_field"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-3">
                <FormLabel>ประเภทคำขอ</FormLabel>

                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant="outline"
                        role="combobox"
                        className="w-full justify-between"
                      >
                        {field.value
                          ? subjects.find(
                            (f) => f.SUBJECT_ID === field.value
                          )?.SUBJECT_NAME
                          : "เลือกประเภทคำขอ..."}
                        <ChevronsUpDown className="opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>

                  <PopoverContent className="w-[200px] p-0">
                    <Command>
                      <CommandInput placeholder="ค้นหาประเภทคำขอ ..." />
                      <CommandList>
                        <CommandEmpty>ไม่พบประเภทคำขอ</CommandEmpty>
                        <CommandGroup>
                          {subjects.map((item) => (
                            <CommandItem
                              key={item.SUBJECT_ID}
                              value={item.SUBJECT_ID}
                              onSelect={(value) =>
                                field.onChange(
                                  value === field.value ? undefined : value
                                )
                              }
                            >
                              {item.SUBJECT_NAME}
                              <Check
                                className={cn(
                                  "ml-auto",
                                  field.value === item.SUBJECT_ID
                                    ? "opacity-100"
                                    : "opacity-0"
                                )}
                              />
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>

                <FormMessage />
              </FormItem>
            )}
          />

          {/* เลขที่คำขอ */}
          <FormField
            control={formSearchRequestHistory.control}
            name="request_no_field"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-3">
                <FormLabel>เลขที่คำขอ</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={field.value ?? ''}
                    placeholder="กรอกเลขที่คำขอ"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* ปุ่ม */}
          <div className="flex flex-col gap-3 justify-end">
            <div className="flex flex-row gap-3">
              <Button type="submit">
                <IconSearch /> ค้นหา
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  formSearchRequestHistory.reset({
                    create_date_field: undefined,
                    request_type_list_field: undefined,
                    request_no_field: null,
                  })
                  onclear()
                }}
              >
                <IconRefresh /> ล้างค่า
              </Button>
            </div>
          </div>
        </div>
      </form>
    </Form>
  )
})

export default SearchHistoryRequestForm