import { sqldb } from "@/lib/sqldb";
import { getSession } from "@/lib/session";
import { NextResponse } from "next/server";

export const POST = async (request: Request): Promise<NextResponse> => {

    try {

        let session = await getSession()

        if (!session) {
            const responsedata = {
                status: 401,
                message: 'Unauthorized',
                data: []
            }
            return NextResponse.json(responsedata, { status: 200 })
        }

        const body = await request.json()
        const { pagesize, pageno } = body

        if (!pagesize || !pageno) {
            return NextResponse.json({ error: 'Invalid request (missing parameter pagesize or pageno' }, { status: 400 })
        }

        const historyRequestHeader = await sqldb.x_REQUEST_OTHER_HEADER.findMany({
            take: pagesize,
            skip: pagesize * (pageno - 1),
            orderBy: {
                DOC_ID: 'desc'
            }, where: {
                REQUESTER: session.userdata.username,
                STAGE_FLOW: {
                    // not: null
                }
            },include: {
                X_SUBJECT_LOA: {
                    select: {
                        SUBJECT_NAME: true
                    }
                }
            }
        })

        if (historyRequestHeader.length === 0) {
            return NextResponse.json({ error: 'No data found' }, { status: 404 })
        }

        return NextResponse.json(historyRequestHeader, { status: 200 })

    } catch (e: any) {
        const responseData = {
            status: 500,
            message: `Error : ${e.message ?? 'No error message'}`,
            data: []
        }

        return NextResponse.json(responseData, { status: 500 })
    }
}