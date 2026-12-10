import { publishWorkflowChange } from "@/lib/notification"
import { getSession } from "@/lib/session"
import { sqldb } from "@/lib/sqldb"
import { NextResponse } from "next/server"


/* ... canclerequestheader ... */
export const POST = async (reqeust: Request): Promise<NextResponse> => {

    try {
        let session = await getSession()
        if (!session) {
            const responseData = {
                status: 403,
                message: `Unauthorized`
            }

            return NextResponse.json(responseData, { status: 200 })
        }

        const body = await reqeust.json()
        const { doc_id } = body

        if (!doc_id) {
            return NextResponse.json({ error: `ไม่พบค่า parameter doc_id` }, { status: 400 })
        }

        const header = await sqldb.x_REQUEST_OTHER_HEADER.findUnique({
            where: {
                DOC_ID: doc_id
            }
        })

        if (!header) {
            const responseData = {
                status: 500,
                message: `ไม่พบรายการ header !`
            }

            return NextResponse.json(responseData, { status: 200 })
        }

        /* ... เช็คว่าผู้ยกเลิกตรงกันกับผู้สร้างคำขอ ... */

        if (session.userdata.username !== header.REQUESTER) {
            const responseData = {
                status: 500,
                message: `คุณไม่ใช่ผู้สร้างคำขอนี้ ไม่สามารถยกเลิกรายการได้`
            }

            return NextResponse.json(responseData, { status: 200 })
        }

        /* ... flag สถานะ is_active = 0 (false) into x_REQUEST_OTHER_HEADER ... */

        const cancleHeader = await sqldb.x_REQUEST_OTHER_HEADER.update({
            where: {
                DOC_ID: doc_id
            },
            data: {
                IS_ACTIVE: false
            }
        })

        if (!cancleHeader) {
            const responseData = {
                status: 500,
                message: `ไม่สามารถยกเลิกรายการได้`
            }

            return NextResponse.json(responseData, { status: 200 })
        }

        await publishWorkflowChange(doc_id, header.STAGE_FLOW)

        /* ... finish ... */

        const responseData = {
            status: 200,
            message: `ยกเลิกรายการคำขอสำเร็จ ! ✅`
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