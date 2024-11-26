import { sqldb } from "@/lib/sqldb";
import { getSession } from "@/lib/session";
import { NextResponse } from "next/server";

/* ... fetchhistoryrequestheaderlist ... */

export const POST = async (request: Request): Promise<NextResponse> => {

    try {

        let session = await getSession()

        if (!session) {
            const responsedata = {
                status: 403,
                message: 'Unauthorized',
                data: []
            }
            return NextResponse.json(responsedata, { status: 200 })
        }

        const body = await request.json()
        const { page_no, page_size } = body

        if (!page_no || !page_size) {
            return NextResponse.json({ error: 'Invalid request (missing parameter page_size or page_no' }, { status: 400 })
        }

        const historyRequestHeader = await sqldb.x_REQUEST_OTHER_HEADER.findMany({
            take: page_size,
            skip: page_size * (page_no - 1),
            orderBy: {
                DOC_ID: 'desc'
            }, where: {
                REQUESTER: session.userdata.username,
                STAGE_FLOW: {
                    not: null
                }
            }, include: {
                X_SUBJECT_LOA: {
                    select: {
                        SUBJECT_NAME: true
                    }
                }
            }
        })

        // Get total number of rows (rowcount)
        const rowcount = await sqldb.x_REQUEST_OTHER_HEADER.count({where: {
            REQUESTER: session.userdata.username,
            STAGE_FLOW: {
                not: null
            }
        }});

        // Calculate the total number of pages (pagecount)
        const pagecount = Math.ceil(rowcount / page_size);

        if (historyRequestHeader.length === 0) {
            return NextResponse.json({ error: 'No data found' }, { status: 404 })
        }

        const responseData = {
            status: 200,
            message: 'ดึงข้อมูลสำเร็จ',
            data: {
                data: historyRequestHeader,
                pagesize: page_size,
                currentpage: page_no,
                rowcount: rowcount,
                pagecount: pagecount,
            }
        }

        return NextResponse.json(responseData, { status: 200 })

    } catch (e: any) {
        const responseData = {
            status: 500,
            message: `Error : ${e.message ?? 'No error message'}`,
            data: []
        }

        return NextResponse.json(responseData, { status: 500 })
    }
}