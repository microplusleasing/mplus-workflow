import { NextResponse } from "next/server";
import { sqldb } from "@/lib/sqldb";
import { getSession } from "@/lib/session";
import { maporacleuser } from '@/lib/oracle-mapping';

/* ... fetchownedrequestheaderlist ... */
export const POST = async (req: Request): Promise<NextResponse> => {

    const session = await getSession()

    const username = session?.userdata.username

    if (!username) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    /* ดึงข้อมูลจากฐานข้อมูล X_REQUEST_OTHER_HEADER */
    const requestOtherHeaderList = await sqldb.x_REQUEST_OTHER_HEADER.findMany({
        where: {
            REQUESTER: username,
            STAGE_FLOW: null,
            CANCEL_DATE: null,
            IS_ACTIVE: true
        },
        orderBy: {
            DOC_NO: 'desc'
        },
        include: {
            X_SUBJECT_LOA: {
                select: {
                    SUBJECT_NAME: true,
                }
            }
        }
    })

    /* ... เพิ่ม field CAN_APPROVED ไปยัง approvedRequestHeaderList ... */
    const requestOtherHeaderListWithCanApproved = requestOtherHeaderList.map((item) => ({
        ...item,
        CAN_REQUEST: false
    }))

    /* ... เพื่ม field ที่บอกสถานะของรายการว่าอยู่ในสถานะอนุมัติหรือไม่ 
    โดยแต่ละ row ให้เราดูจากค่า subject_id ของ approveRequestOtherHeaderList แล้วนำ subject_id มาเช็คกับ x_SUBJECT_LOA_LIST 
    และ x_REQUEST_OTHER_DETAIL_COMMENT โดยถ้า x_REQUEST_OTHER_DETAIL_COMMENT.UPD_USER ตรงกับ x_SUBJECT_LOA_LIST.LOA_ID ใดก็ได้ (some) ให้อนุมัตได้ */
    for (let i = 0; i < requestOtherHeaderListWithCanApproved.length; i++) {
        const requestOtherDetailComment = await sqldb.x_REQUEST_OTHER_DETAIL_COMMENT.findMany({
            where: {
                DOC_NO: requestOtherHeaderListWithCanApproved[i].DOC_NO,
                UPD_USER: username,
                REWORK_ID: requestOtherHeaderListWithCanApproved[i].REWORK_ID
            }
        })

        if (requestOtherDetailComment.length > 0) {
            requestOtherHeaderListWithCanApproved[i].CAN_REQUEST = true
        } else {
            requestOtherHeaderListWithCanApproved[i].CAN_REQUEST = false
        }
    }

    const addonfild = await maporacleuser(requestOtherHeaderListWithCanApproved, 'REQUESTER')

    if (requestOtherHeaderList.length === 0) {
        return NextResponse.json({ error: 'No data found' }, { status: 404 })
    }

    return NextResponse.json(addonfild, { status: 200 })
}