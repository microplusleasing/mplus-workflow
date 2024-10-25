// pages/api/create-request-header.ts
import { sqldb } from '@/lib/sqldb';
import { getSession } from '@/lib/session';
import { v4 as uuidv4 } from 'uuid';
import { NextResponse } from 'next/server'
import { IReqCreatecommentapproverrequestother } from '@/interfaces/apis/workflow/createcommentapproverrequestother/i-req-createcommentapproverrequestother';


// API route handler
export async function POST(req: Request): Promise<NextResponse> {
    try {
        // Get session
        const session = await getSession();
        if (!session) {
            const responseData = {
                status: 403,
                message: 'Unauthorized',
                data: []
            }
            return NextResponse.json(responseData, { status: 403 });
        }

        // Parse and validate the request body
        const body = await req.json();
        const { comment, doc_id, doc_no } = body as IReqCreatecommentapproverrequestother

        if (!comment) {
            const responseData = {
                status: 400,
                message: 'ไม่พบ parameter comment',
                data: []
            }
            return NextResponse.json(responseData, { status: 400 });
        }

        if (!doc_id || !doc_no) {
            const responseData = {
                status: 400,
                message: 'ไม่พบ parameter doc_id / doc_no',
                data: []
            }
            return NextResponse.json(responseData, { status: 400 });
        }

        /* ... เช็คว่าสถานะ DOC_ID ของ X_REQUEST_OTHER_HEADER ว่าอยู่ในสถานะที่สามารถทำ comment ได้หรือไม่ 

        /* ... เช็คว่า doc_id และ doc_no มีอยู่ในระบบหรือไม่ ... */
        const header = await sqldb.x_REQUEST_OTHER_HEADER.findUnique({
            where: {
                DOC_ID: doc_id,
                DOC_NO: doc_no,
                OR: [
                    { IS_APPROVED: false },
                    { IS_APPROVED: null }
                ]
            }
        })

        if (!header) {
            const responseData = {
                status: 400,
                message: 'ไม่พบ DOC_ID ในระบบ',
                data: []
            }
            return NextResponse.json(responseData, { status: 400 });
        }

        /* ... กำหนด variable เพื่อรับค่า stage_flow ของ x_REQUEST_OTHER_HEADER ... */
        const current_stage_flow = header.STAGE_FLOW;

        if (!current_stage_flow) {
            const responseData = {
                status: 400,
                message: 'ไม่พบการกำหนดค่า STAGE_FLOW ภายใต้ DOC_ID',
                data: []
            }
            return NextResponse.json(responseData, { status: 400 });
        }

        /* ... กำหนด variable เพื่อรับค่า subject_id ของ x_REQUEST_OTHER_HEADER ... */
        const subject_id = header.SUBJECT_ID;

        if (!subject_id) {
            const responseData = {
                status: 400,
                message: 'ไม่พบ SUBJECT_ID ภายใต้ DOC_ID',
                data: []
            }
            return NextResponse.json(responseData, { status: 400 });
        }

        /* ... เช็คค่า loa ว่า user มีสิทธิ์ comment ใน stage นั้นๆ หรือไม่ 
        โดยดูจาก schema x_SUBJECT_LOA_LIST โดยดูจากค่า subject_id, loa_stage, loa_id ... */
        const loa = await sqldb.x_SUBJECT_LOA_LIST.findFirst({
            where: {
                SUBJECT_ID: subject_id,
                LOA_STAGE: current_stage_flow,
                LOA_ID: session.userdata.username
            }
        })

        /* ... เช็คว่าเป็น line oa หรือไม่ แล้วถ้าเป็น user ตรงกับ loa_id ที่กำหนดหรือเปล่า ... */

        const isLineoa = header.STAGE_FLOW === 1 && (header.LOA_ID === session.userdata.username)

        if (!loa && !isLineoa) {
            const responseData = {
                status: 400,
                message: 'LOA ไม่ตรงกับ user ที่มีสิทธิ์ comment ใน stage นี้',
                data: []
            }
            return NextResponse.json(responseData, { status: 400 });
        }

        /* ดึงข้อมูลจากฐานข้อมูล X_REQUEST_OTHER_DETAIL_COMMENT */

        let detailCommentHistory = await sqldb.x_REQUEST_OTHER_DETAIL_COMMENT.findFirst({
            where: {
                DOC_ID: doc_id
            },
            include: {
                X_REQUEST_OTHER_DETAIL: {
                    select: {
                        FILE_COUNT_ATTACHED: true,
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
                    },
                }
            ]
        })

        /* ... เช็คว่าต้องมีรายการ Request (x_REQUEST_OTHER_DETAIL) อยู่ก่อนถึงจะสามารถทำ comment ได้ ... */
        if (!detailCommentHistory) {
            const resposneData = {
                status: 400,
                message: 'ไม่พบข้อมูล Request ในระบบ',
                data: []
            }
            return NextResponse.json(resposneData, { status: 400 });
        }

        /* ... เช็คว่า comment ค่า stage_flow ตรงกับ header stage_flow หรือไม่ ... */
        const isRequestiscommentMatchtoStage = header.STAGE_FLOW === detailCommentHistory.STAGE_FLOW

        /* ... ถ้าเกิดรายการล่าสุดของ x_REQUEST_OTHER_DETAIL_COMMENT.UPD_USER ตรงกับ session.userdata.username แสดงว่าไม่สามารถทำ comment ได้ ... */
        if ((detailCommentHistory && detailCommentHistory.UPD_USER === session.userdata.username) && isRequestiscommentMatchtoStage) {
            const responseData = {
                status: 400,
                message: 'ไม่สามารถเพิ่ม comment ได้เนื่องจาก comment ล่าสุดเป็นของคุณแล้ว',
                data: []
            }
            return NextResponse.json(responseData, { status: 400 });
        }

        /* ... สร้างข้อมูลเพื่อทำการ insert ลงใน X_REQUEST_OTHER_DETAIL_COMMENT ... */
        const comment_id = uuidv4();
        const upd_user = session.userdata.username;

        await sqldb.x_REQUEST_OTHER_DETAIL_COMMENT.create({
            data: {
                COMMENT_ID: comment_id,
                DOC_NO: doc_no,
                DOC_ID: doc_id,
                STAGE_COMMENT: comment,
                UPD_USER: upd_user,
                REWORK_ID: detailCommentHistory.REWORK_ID,
                STAGE_FLOW: header.STAGE_FLOW
            },
        });

        const responseData = {
            status: 200,
            message: 'เพื่มรายการ comment สำเร้จ ! ✅',
            data: []
        }
        return NextResponse.json(responseData, { status: 200 });
        // return NextResponse.json({ success: 'Request created successfully' }, { status: 200 });
    } catch (error: any) {

        console.error('Error:', error);
        const responseData = {
            status: 500,
            message: `ERROR : ${error.message ?? 'No error message'}`,
            data: []
        }
        return NextResponse.json(responseData, { status: 500 });
    }

}
