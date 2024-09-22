import { sqldb } from "@/lib/sqldb";
import { getSession } from "@/lib/session";
import { NextResponse } from "next/server";

export const GET = async (req: Request): Promise<NextResponse> => {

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

        /* ... check username in session ... */
        if (!session.userdata.username) {
            const responsedata = {
                status: 401,
                message: 'ไม่พบข้อมูลผู้ใช้งาน',
                data: []
            }
            return NextResponse.json(responsedata, { status: 200 })
        }

        /* ... check params ...*/
        const url = new URL(req.url)
        const doc_id = url.searchParams.get('doc_id')
        
        if (!doc_id) {
            const responsedata = {
                status: 400,
                message: 'ไม่พบข้อมูล doc_id',
                data: []
            }
            return NextResponse.json(responsedata, { status: 200 })
        }
        

        /* ดึงข้อมูลจากฐานข้อมูล X_REQUEST_OTHER_DETAIL_COMMENT */

        const detailCommentHistory = await sqldb.x_REQUEST_OTHER_DETAIL_COMMENT.findMany({
            where: {
                DOC_ID: doc_id
            },
            include: {
                X_REQUEST_OTHER_DETAIL: {
                    select: {
                        FILE_COUNT_ATTACHED: true
                    }
                }
            },
            orderBy: {
                REWORK_ID: 'asc'
            }
        })

        if (detailCommentHistory.length === 0) {
            return NextResponse.json({ error: 'NO DATA FOUND' }, { status: 404 })
        }
    
        return NextResponse.json(detailCommentHistory, { status: 200 })

    } catch (e: any) {
        const responseData = {
            status: 500,
            message: `Error : ${e.message ?? 'No error message'}`,
            data: []
        }

        return NextResponse.json(responseData, { status: 500 })
    }
}