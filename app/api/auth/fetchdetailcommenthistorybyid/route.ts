import { sqldb } from "@/lib/sqldb";
import { getSession } from "@/lib/session";
import { NextResponse } from "next/server";
import { maporacleuser } from "@/lib/oracle-mapping";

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

        let detailCommentHistory = await sqldb.x_REQUEST_OTHER_DETAIL_COMMENT.findMany({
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
            orderBy: 
                { CREATED_TIME: 'desc' }
            
        })


        /* ... ตรวจสอบว่ามีรายการ request (comment) ล่าสุดจาก requester หรือไม่ ภายใต้ rework_id ของ header นั้นๆ 
        โดยมีเงื่อนไขเป็น rework_id ที่มีค่ามากสุด... */

        /* ... ดึงค่า rework_id จาก x_REQUEST_OTHER_HEADER ... */
        const header = await sqldb.x_REQUEST_OTHER_HEADER.findFirst({
            where: {
                DOC_ID: doc_id
            }
        })

        if (!header) {
            return NextResponse.json({ error: 'ไม่พบข้อมูลของเอกสารนี้' }, { status: 404 })
        }

        const rework_id = header.REWORK_ID ?? null

        const lastCommentRequester = await sqldb.x_REQUEST_OTHER_DETAIL_COMMENT.findFirst({
            include: {
                X_REQUEST_OTHER_DETAIL: {
                    select: {
                        FILE_COUNT_ATTACHED: true,
                        DETAIL_ID: true
                    }
                }
            },
            where: {
                UPD_USER: session.userdata.username,
                DOC_ID: doc_id,
                REWORK_ID: rework_id
            },
            orderBy: [
                {
                    REWORK_ID: {
                        sort: 'desc',
                        nulls: 'last'
                    }
                },
                {
                    REWORK_FLOW: {
                        sort: 'desc',
                        nulls: 'last'
                    },
                }
            ]
        })

        console.log(`lastCommentRequester : ${JSON.stringify(lastCommentRequester)}`)

        /* ... เช็คว่าเป็นคำขอสร้างใหม่หรือไม่ โดยดูจาก x_REQUEST_OTHER_HEADER.REWORK_ID == null และ STAGE_FLOW == null ... */


        let canAddRequest: boolean = false
        let canEditRequest: boolean = false

        if (header?.REWORK_ID === null) {
            canAddRequest = false
            canEditRequest = true
        } else {
            if (!lastCommentRequester) {
                canAddRequest = true
                canEditRequest = false
            } else {
                canAddRequest = false
                canEditRequest = true
            }
        }

        /* ... map use oracle ... */
        const detailCommentHistory_map = await maporacleuser(detailCommentHistory, 'UPD_USER')

        if (!Array.isArray(detailCommentHistory_map)) {
            return NextResponse.json({ error: 'ข้อมูลไม่ถูกต้องสำหรับทำรายการ' }, { status: 400 })
        }

        if (detailCommentHistory_map.length === 0) {
            return NextResponse.json({ error: 'NO DATA FOUND' }, { status: 404 })
        }

        let returnData = { data: detailCommentHistory_map, can_add_request: canAddRequest, can_edit_request: canEditRequest }

        return NextResponse.json(returnData, { status: 200 })

    } catch (e: any) {
        const responseData = {
            status: 500,
            message: `Error : ${e.message ?? 'No error message'}`,
            data: []
        }

        return NextResponse.json(responseData, { status: 500 })
    }
}