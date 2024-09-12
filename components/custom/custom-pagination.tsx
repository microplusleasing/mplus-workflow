import { useMediaQuery } from "react-responsive"

import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious
} from "@/components/ui/pagination"
import { ChevronLeftIcon, ChevronRightIcon } from "@radix-ui/react-icons"

interface CustomPaginationProps {
    data: any | undefined
    currentPage: number
    pageArraycount: any[]
    presetEllipsis: number
    onClickPrevious: (() => {})
    onClickNext: (() => {})
    onClickPage: ((page_no: number) => {})

}


export const CustomPagination = ({
    data,
    currentPage,
    pageArraycount,
    presetEllipsis,
    onClickPrevious,
    onClickNext,
    onClickPage
}: CustomPaginationProps) => {


    const isMobile = useMediaQuery({ query: `(max-width: 640px)` })
    const isTablet = useMediaQuery({ query: `(max-width: 768px)` })


    // const dynamicEllipsis = (isMobile && presetEllipsis > 2) ? 2 : presetEllipsis


    /* ... dynamic presetEllipsis ... */
    let dynamicEllipsis = presetEllipsis;
    if (isMobile && presetEllipsis > 2) {
        dynamicEllipsis = 2;
    } else if (isTablet && presetEllipsis > 3) {
        dynamicEllipsis = 3;
    }

    /*... dynamic show text next/previous button ... */
    let showTextButtonLabel = isTablet ? false : true

    const startIndex = Math.max(0, currentPage - dynamicEllipsis - 1)
    const endIndex = Math.min(pageArraycount.length, currentPage + dynamicEllipsis);

    if (pageArraycount.length == 1) {
        return null
    }
    return (
        <div>
            {data && (
                <Pagination>
                    <PaginationContent>
                        {/* Previous Button */}
                        {(data?.currentpage !== 1 && data.data.length !== 0) && (
                            <>
                                <PaginationItem>
                                    {showTextButtonLabel && (
                                        <PaginationPrevious
                                            onClick={onClickPrevious}
                                        />
                                    )}
                                    {!showTextButtonLabel && (
                                        <PaginationLink
                                            aria-label="Go to previous page"
                                            size="default"
                                            className={"gap-1 pl-2.5"}
                                            onClick={onClickPrevious}

                                        >
                                            <ChevronLeftIcon className="h-4 w-4" />
                                        </PaginationLink>
                                    )}
                                </PaginationItem>
                            </>
                        )}
                        {/* First Page (when Ellipsis show) */}
                        {(data.currentpage > dynamicEllipsis + 1) && (
                            <PaginationItem>
                                <PaginationLink
                                    onClick={() => {
                                        onClickPage(1)
                                    }}
                                >
                                    1
                                </PaginationLink>
                            </PaginationItem>
                        )}
                        {/* First Ellipsis */}
                        {data.currentpage > dynamicEllipsis + 2 && (
                            <PaginationItem>
                                <PaginationEllipsis />
                            </PaginationItem>
                        )}
                        {/* main pagniation */}
                        {pageArraycount.slice(startIndex, endIndex).map((data, i) => (
                            <Pagination key={i}>
                                <PaginationItem >
                                    <PaginationLink
                                        isActive={currentPage == startIndex + i + 1}
                                        onClick={() => {
                                            onClickPage(startIndex + i + 1)
                                        }}>
                                        {(startIndex + i + 1).toLocaleString('en-US')}
                                    </PaginationLink>
                                </PaginationItem>
                            </Pagination>
                        ))}
                        {/* Last Ellipsis */}
                        {((data.pagecount > dynamicEllipsis) && (data.pagecount - currentPage > dynamicEllipsis + 1)) && (
                            <PaginationItem>
                                <PaginationEllipsis />
                            </PaginationItem>
                        )}
                        {/* Last Page */}
                        {data.pagecount > (currentPage + dynamicEllipsis) && (
                            <PaginationItem>
                                <PaginationLink
                                    onClick={() => {
                                        onClickPage(data.pagecount)
                                    }}>
                                    {data.pagecount.toLocaleString('en-US')}
                                </PaginationLink>
                            </PaginationItem>
                        )}
                        {/* Next button */}
                        {data.pagecount !== data.currentpage && (
                            <>
                                {showTextButtonLabel && (
                                    <PaginationItem>
                                        <PaginationNext onClick={onClickNext} />
                                    </PaginationItem>
                                )}
                                {!showTextButtonLabel && (
                                    <PaginationLink
                                        aria-label="Go to previous page"
                                        size="default"
                                        className={"gap-1 pl-2.5"}
                                        onClick={onClickNext}

                                    >
                                        <ChevronRightIcon className="h-4 w-4" />
                                    </PaginationLink>
                                )}
                            </>
                        )}
                    </PaginationContent>
                </Pagination>
            )}
        </div>
    )
}