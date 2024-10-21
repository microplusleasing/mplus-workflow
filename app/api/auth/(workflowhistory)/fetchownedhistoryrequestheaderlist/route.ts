import { sqldb } from '@/lib/sqldb';
import { IReqfetchownedhistoryrequestheaderlist } from "@/interfaces/apis/workflow-history/fetchownedhistoryrequestheaderlist/i-req-fetchownedhistoryrequestheaderlist"
import { IResFetchownedhistoryrequestheaderlist } from "@/interfaces/apis/workflow-history/fetchownedhistoryrequestheaderlist/i-res-fetchownedhistoryrequestheaderlist"
import { getSession } from "@/lib/session"
import { NextResponse } from "next/server"


/* ... เป็น api ที่นำ code ของ fetchapproverequestheaderlist มาปรับให้ return เป็นรายการเดี่ยวโดยเพื่ม param doc_id เข้าไป ... */
export const POST = async (req: Request): Promise<NextResponse> => {
    try {

        let session = await getSession()

        if (!session) {
            return returnResponse(403, `Unauthorized`, {})
        }

        /* ... check username in session ... */
        if (!session.userdata.username) {
            return returnResponse(401, `ไม่พบข้อมูลผู้ใช้งาน`, {})
        }

        /* ... check param ... */

        const body = await req.json() as IReqfetchownedhistoryrequestheaderlist
        const { doc_id } = body

        if (!doc_id) {
            return returnResponse(400, `missing parameter doc_id`, {})
        }

        const request_header = await sqldb.x_REQUEST_OTHER_HEADER.findUnique({
            where: {
                DOC_ID: doc_id
            },
            include: {
                X_SUBJECT_LOA: {
                    select: {
                        SUBJECT_NAME: true
                    }
                }
            }
        })

        if (!request_header) {
            return returnResponse(400, `ไม่พบรายการคำขอภายใต้ DOC_ID : ${doc_id}`, {})
        }

        return returnResponse(200, `ดึงค่าข้อมูลคำขอสำเร็จ !`, request_header)

    } catch (e: any) {

        const errorMessage = e.message ?? `No error message`

        return returnResponse(500, `Error (fetchownedhistoryrequestheaderlist) : ${errorMessage}`, {})
    }
}

const returnResponse = (
    status: number,
    message: string,
    data: IResFetchownedhistoryrequestheaderlist | {}
) => {
    const responseData = {
        status: status,
        message: message,
        data: data || {}
    }

    return NextResponse.json(responseData, { status: status })
}