
import { sqldb } from '@/lib/sqldb';
import { X_REQUEST_OTHER_DETAIL_COMMENT } from '@prisma/client';

import { IResFetchdetailownedcommenthistorybyid } from "@/interfaces/apis/workflow-history/fetchdetailownedcommenthistorybyid/i-res-fetchdetailownedcommenthistorybyid"
import { getSession } from "@/lib/session"
import { NextResponse } from "next/server"
import { maporacleuser } from '@/lib/oracle-mapping';

export const GET = async (req: Request): Promise<NextResponse> => {
    try {

        let session = await getSession()

        if (!session) {

            return returnResponse(403, `Unauthorized`, {})
        }

        if (!session?.userdata.username) {

            return returnResponse(401, `ไม่พบข้อมูลผู้ใช้งาน`, {})
        }

        /* ... check params ... */
        const url = new URL(req.url)
        const doc_id = url.searchParams.get(`doc_id`)

        if (!doc_id) {
            return returnResponse(400, `ไม่พบข้อมูล doc_id`, {})
        }

        /* ... ดึงข้อมูลจาก x_REQUEST_OTHER_DETAIL_COMMENT ... */
        const detailCommentHistory = await sqldb.x_REQUEST_OTHER_DETAIL_COMMENT.findMany({
            where: {
                DOC_ID: doc_id
            },
            include: {
                X_REQUEST_OTHER_DETAIL: {
                    select: {
                        FILE_COUNT_ATTACHED: true,
                        DETAIL_ID: true
                    }
                }
            },
            orderBy: [
                {
                    REWORK_ID: {
                        sort: 'desc',
                        nulls: 'last'
                    }
                },
                {
                    STAGE_FLOW: {
                        sort: 'desc',
                        nulls: 'last'
                    }
                }
            ],
        })


        /* ... check permission user ... */
        /* ... condition is can read only self record ... */
        const request_header = await sqldb.x_REQUEST_OTHER_HEADER.findUnique({
            where: {
                DOC_ID: doc_id
            }
        })

        if (!request_header) {
            return returnResponse(400, `ไม่พบรายการ x_REQEUST_OTHER_HEADER ภายใต้ DOC_ID`, {})
        }

        // if (request_header.REQUESTER !== session.userdata.username) {
        //     return returnResponse(401, `ไม่มีสิทธิ์ในการดูรายการประวัติคำขอนี้`, {})
        // }
        /* ... ปรับเพื่มเงื่อนไขให้นอกจากเจ้าของ request สามารถเข้าถึงข้อมูลประวัติ (workflow-history) ได้ ให้ approver ทุก stage ที่เป็นสมาชิกของหัวข้อนั้นๆ สามารถดูรายการ history ได่้ (ยกเลิกการเช็คสิทธิ์ใน API นี้แล้วไปเช็คที่ fetchownedhistoryrequestheaderlist แทน) (14/05/2025)... */


        /* ... maporacleuser ... */
        let detailownedcommenthistory_map = await maporacleuser(detailCommentHistory, 'UPD_USER')

        if (!Array.isArray(detailownedcommenthistory_map)) {
            return returnResponse(400, `ข้อมูลไม่ถูกต้องสำหรับทำรายการ`, {})
        }

        if (detailownedcommenthistory_map.length == 0) {
            return returnResponse(400, `NO DATA FOUND`, {})
        }

        return returnResponse(200, `success`, detailownedcommenthistory_map)


    } catch (e: any) {
        const errorMessage = e.message ?? `no Error message`

        return returnResponse(500, `Error : (fetchdetailonwedcommenthistorybyid) : ${errorMessage}`, {})
    }
}

const returnResponse = (
    status: number,
    message: string,
    data: IResFetchdetailownedcommenthistorybyid | {}
) => {
    const responseData = {
        status: status,
        message: message,
        data: data || {}
    }

    return NextResponse.json(responseData, { status: status })
}