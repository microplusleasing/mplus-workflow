import { sqldb } from "@/lib/sqldb";
import { getSession } from "@/lib/session";
import { NextResponse } from "next/server";
import { maporacleuser } from "@/lib/oracle-mapping";

/*... fetchdetailapprovercommenthistorybyid ... */
export const GET = async (req: Request): Promise<NextResponse> => {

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

        /* ... map use oracle ... */
        let detailCommentHistory_map = await maporacleuser(detailCommentHistory, 'UPD_USER')

        if (!Array.isArray(detailCommentHistory_map)) {
            return NextResponse.json({ error: 'ข้อมูลไม่ถูกต้องสำหรับทำรายการ' }, { status: 400 })
        }

        if (detailCommentHistory_map.length === 0) {
            return NextResponse.json({ error: 'NO DATA FOUND' }, { status: 404 })
        }

        /* .... เพื่ม field can_add_comment (BOOLEAN) และ field can_edit (BOOLEAN) ในข้อมูลที่ดึงมา 

        โดยเงื่อนไข can_add_comment ดูจาก x_REQUEST_OTHER_DETAIL_COMMENT.DOC_ID = x_REQUEST_OTHER_HEADER.DOC_ID
        และ x_REQUEST_OTHER_HEADER.SUBJECT_ID = X_SUBJECT_LOA.SUBJECT_ID 
        และ x_SUBJECT_LOA.SUBJECT_ID = x_SUBJECT_LOA_LIST.SUBJECT_ID 
        ให้ดูที่สมาชิกของ x_SUBJECT_LOA_LIST.LOA_ID ทุกตัว ต้องไม่เท่ากับ สมาชิกตัวสุดท้ายของ detailCommentHistory โดยดูที่ค่า
        detailCommentHistory.UPD_USER  

        และเงื่อนไข can_edit ดูจาก x_REQUEST_OTHER_DETAIL_COMMENT.DOC_ID = x_REQUEST_OTHER_HEADER.DOC_ID
        และ x_REQUEST_OTHER_HEADER.SUBJECT_ID = X_SUBJECT_LOA.SUBJECT_ID 
        และ x_SUBJECT_LOA.SUBJECT_ID = x_SUBJECT_LOA_LIST.SUBJECT_ID 
        ให้ดูที่ session.userdata.username  ต้องเท่ากับสมาชิกตัวสุดท้ายของ detailCommentHistory โดยดูที่ค่า
        detailCommentHistory.UPD_USER  ... */

        /* ... หาค่า upd_user ของ comment ล่าสุด ... */
        let lastUpdUser = detailCommentHistory.length > 0
            ? detailCommentHistory[0].UPD_USER
            : null;

        if (!lastUpdUser) {
            return NextResponse.json({ error: 'ไม่พบข้อมูล UPD_USER ของ comment ล่าสุด' }, { status: 400 })
        }
        /* ... ดึงค่า subject_id จาก x_REQUEST_OTHER_HEADER ... */
        let header = await sqldb.x_REQUEST_OTHER_HEADER.findFirst({
            where: {
                DOC_ID: doc_id,
            },
            include: {
                X_SUBJECT_LOA: true,
            },
        });

        let subjectId = header?.SUBJECT_ID;

        if (!subjectId) {
            return NextResponse.json({ error: 'ไม่พบข้อมูล SUBJECT_ID จาก x_REQUEST_OTHER_HEADER' }, { status: 400 })
        }

        /* แสดงรายชื่อ UPD_USER ของ x_REQUEST_OTHER_DETAIL_COMMENT */
        let loaList = await sqldb.x_SUBJECT_LOA_LIST.findMany({
            where: {
                SUBJECT_ID: subjectId,
            },
            select: {
                LOA_ID: true,
                LOA_STAGE: true
            },
        });

        // ตรวจสอบว่า LOA_ID ทั้งหมดไม่ตรงกับ `lastUpdUser` หรือถ้า LOA_ID หนึ่งตรงกับชื่อผู้ใช้ใน session และ stage_flow ตรงกัน
        const isUserNotLastUpdater = loaList.every((loa) => loa.LOA_ID !== lastUpdUser);

        const isUserAuthorizedToComment = loaList.some(
            (loa) =>
                loa.LOA_ID === session.userdata.username &&
                header?.STAGE_FLOW === loa.LOA_STAGE &&
                lastUpdUser !== session.userdata.username
        );

        const isRequestisCommentMatchtoStage = header?.STAGE_FLOW === detailCommentHistory[0].STAGE_FLOW

        /* ... เช็คว่าเป็น line oa หรือไม่ แล้วถ้าเป็น user ตรงกับ loa_id ที่กำหนดหรือเปล่า ... */

        const isLineOa = header?.STAGE_FLOW === 1 && (header.LOA_ID === session.userdata.username)

        const isLineOaComment = isLineOa && (lastUpdUser === session.userdata.username)

        /* ... เช็คว่าเป็นการส่ง case มาหาตัวเองหรือเปล่าในกรณีที่ ผู้ขอกับผู้อนุมัติคนแรกเป็นคนเดียวกัน  ... */

        const isRequestToSelf = (!detailCommentHistory[0].STAGE_FLOW && (lastUpdUser == session.userdata.username))

        const canAddComment = ((((isUserNotLastUpdater || isUserAuthorizedToComment) || !isRequestisCommentMatchtoStage) && !isLineOaComment) || isRequestToSelf)
        const canEditComment = (lastUpdUser === session.userdata.username) && isRequestisCommentMatchtoStage;

        // Add the `can_add_comment` field to each item in detailCommentHistory
        let returndata = { data: detailCommentHistory_map, can_add_comment: canAddComment, can_edit_comment: canEditComment }


        return NextResponse.json(returndata, { status: 200 })

    } catch (e: any) {
        const responseData = {
            status: 500,
            message: `Error : ${e.message ?? 'No error message'}`,
            data: []
        }

        return NextResponse.json(responseData, { status: 500 })
    }
}