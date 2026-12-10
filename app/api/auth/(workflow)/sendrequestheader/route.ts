import { publishWorkflowChange } from "@/lib/notification"
import { sqldb } from "@/lib/sqldb"
import { getDbConnection } from "@/lib/db"
import { getSession } from "@/lib/session"
import { NextResponse } from "next/server"
import { IEmailcontext } from "@/interfaces/email/IEmailcontext"
import { sendemail } from "@/lib/email"

/* ... sendrequestheader ... */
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
        const { doc_id } = body

        if (!doc_id) {
            return NextResponse.json({ error: 'ไม่พบค่า parameter doc_id' }, { status: 400 })
        }
        /* อัพเดท stage_flow ของ X_REQUEST_OTHER_HEADER เป็น 1 
        ส่ง Email แจ้งเตือนไปยัง LOA
        
        เมือ loa เข้าระบบจะเห็นรายการในหน้ารายการรออนุมัติ
        */

        /* ... ตรวจสอบว่า DOC_ID นี้มีเงือนไขถูกต้องในการส่ง request หรือไม่ ... */
        /* ... ต้องไม่มีค่า stage_flow และ requester ตรงกับ session.userdata.username ... */
        const requestheadercheck = await sqldb.x_REQUEST_OTHER_HEADER.findUnique({
            where: {
                DOC_ID: doc_id
            }
        })
        if (!requestheadercheck || requestheadercheck.STAGE_FLOW !== null || (requestheadercheck.REQUESTER !== session.userdata.username)) {
            return returnError(500, 'DOC_ID ไม่ได้อยู่ในเงื่อนไขที่จะส่งคำขอได้', 500)
        }


        /* ... ตรวจสอบ SUBEJCT_ID ว่ามีการกำหนด LOA หรือไม่ ... */
        const requestheader = await sqldb.x_REQUEST_OTHER_HEADER.findUnique({
            where: {
                DOC_ID: doc_id
            }
        })

        if (!requestheader || !requestheader.SUBJECT_ID) {
            return returnError(500, 'ไม่พบข้อมูลหรือไม่มีการกำหนด LOA', 500)
        }

        /* ... ตรวจสอบว่า request ภายใต้ subject_id นี้มีการกำหนด LOA หรือไม่ 
        โดยดูจาก X_SUBJECT_LOA_LIST.LOA_STAGE == 0 ... */
        const loa = await sqldb.x_SUBJECT_LOA_LIST.findUnique({
            where: {
                SUBJECT_ID_LOA_STAGE: {
                    SUBJECT_ID: requestheader.SUBJECT_ID,
                    LOA_STAGE: 1
                }
            }
        })

        let connectiondb = await getDbConnection();

        if (!connectiondb.success) {
            return returnError(500, connectiondb.error, 500)
        }

        let connection = connectiondb.data

        /* ... ตรวจสอบว่ามีการ comment โดย requester ตรงตาม REWORK_ID ล่าสุดภายใต้ x_REQUEST_OTHER_HEADER หรือไม่ ดูจากรายการใน x_REQUEST_OTHER_DETAIL , x_REQEUST_OTHER_DETAIL_COMMENT ต้องมี UPD_USER === session.userdata.username และ
        x_REQUEST_OTHER_HEADER.REWORK_ID == x_REQUEST_OTHER_DETAIL_COMMENT.REWORK_ID ... */
        const header = await sqldb.x_REQUEST_OTHER_HEADER.findUnique({
            where: {
                DOC_ID: doc_id
            }
        })
        if (!header) {
            return returnError(500, 'ไม่พบข้อมูล header', 500)
        }

        const rework_id = header.REWORK_ID ?? null
        const lastCommentRequester = await sqldb.x_REQUEST_OTHER_DETAIL_COMMENT.findFirst({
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
                    STAGE_FLOW: {
                        sort: 'desc',
                        nulls: 'last'
                    }
                }
            ]
        })

        if (!lastCommentRequester) {
            return returnError(500, 'ไม่พบข้อมูล comment จาก requester ใน STAGE นี้', 500)
        }

        /* ... กำหนดการแจ้งเตือนไปยัง LOA (ถ้ามี) / ถ้าไม่พบ loa ให้ทำการส่ง request ไปยัง X_SUBJECT_LOA_LIST.LOA_STAGE: 1 ... */
        let loa_id: string;
        /* ... กำหนดตัวแปร stage_loa_0 ให้เป็น โดย stage 0 คือให้ไปหาค่าใน TIMEA : stage 1 ให้ใช้ค่าจาก table X_SUBJECT_LOA_LIST ... */
        let is_loa: boolean;
        if (loa && !loa.LOA_ID) {
            /*... กรณีที่มีการกำหนด LOA (LOA_STAGE: 0) ให้ส่ง request ไปยัง LOA ที่กำหนดโดยหาจาก oracle database (MPLUS_TIMEA.TIMEA_REVIEWER_APPROVER_LIST) ... */

            /* ... create account_id to find loa ... */
            const account_id = `A01-${session.userdata.username}`

            interface Iretrieveloaquery {
                USER_ID: string
            }

            const retrieveloaquery = await connection.execute(
                `
                SELECT 
                    *
                FROM
                    MPLUS_TIMEA.TIMEA_REVIEWER_APPROVER_LIST
                WHERE
                    ACCOUNT_ID = :account_id
                ORDER BY
                    UPD_DATE DESC
            `, {
                account_id: account_id
            }, { outFormat: 4002 })

            if (!retrieveloaquery || !retrieveloaquery.rows || retrieveloaquery.rows.length === 0) {
                return returnError(500, 'ไม่พบข้อมูล', 500)
            }
            /* ... กรณีพบ record ภายใน MPLUS_TIMEA.TIMEA_REVIEWER_APPROVER_LIST มากกว่า 1 record ให้เลือก record ล่าสุด ... */
            const loa_record = retrieveloaquery.rows[0] as Iretrieveloaquery
            const loa_username = loa_record.USER_ID

            /* ... ตรวจสอบ loa_username ถ้ามีให้ตั้งค่า loa_id เป็นค่านี้ ถ้าไม่ให้ return error ... */
            if (!loa_username) {
                return returnError(500, 'ไม่พบข้อมูล LOA', 500)
            }

            loa_id = loa_username
            is_loa = true

        } else {
            /* ... ถ้าเกิดไม่พบ loa ให้ส่ง request ไปยัง X_SUBJECT_LOA_LIST.LOA_STAGE: 1 ... */
            const loa_stage1 = await sqldb.x_SUBJECT_LOA_LIST.findUnique({
                where: {
                    SUBJECT_ID_LOA_STAGE: {
                        SUBJECT_ID: requestheader.SUBJECT_ID,
                        LOA_STAGE: 1
                    }
                }
            })

            if (!loa_stage1 || !loa_stage1.LOA_ID) {
                return returnError(500, 'ไม่พบข้อมูล LOA หรือไม่มีการกำหนด REQUEST STAGE: 1', 500)
            }

            loa_id = loa_stage1.LOA_ID
            is_loa = false
        }

        /* ... ขั้นตอนต่อไป ให้ทำการตรวจสอบ email ของ loa_id และส่ง email ไปยัง loa_id ... */
        /* ... ค้นหา email ใน oracle database โดยใช้ username ... */
        interface IEmailqueryoracle {
            EMAIL: string
        }
        const emailquery = await connection.execute(
            `
            SELECT 
                B.EMAIL
            FROM
                BTW.USERS A,
                BTW.EMP B
            WHERE
                A.USERID = B.EMP_ID
                AND A.USERNAME = :username
            `, {
            username: loa_id
        }, { outFormat: 4002 })

        if (!emailquery || !emailquery.rows || emailquery.rows.length === 0) {
            return returnError(500, 'ไม่พบข้อมูล email ของ User', 500)
        }

        const requestEmail = emailquery.rows[0] as IEmailqueryoracle

        if (!requestEmail.EMAIL) {
            returnError(500, 'ไม่มีการกำหนดค่า email ของ User', 500)
        }

        const requestEmailValue = requestEmail.EMAIL

        /* ... ส่ง email ไปยัง loa_id และ update stage_flow ใน X_REQUEST_OTHER_HEADER ... */

        // send email
        const mailOptions: IEmailcontext = {
            to: requestEmailValue,
            subject: `Workflow คุณมีรายการคำขอ ${header.DOC_NO}`,
            text: `You have a new request for approval. Please check the system.`,
            html: `<b> คุณมีคำขอรอการพิจารณา ${header.DOC_NO} <br><br> อีเมลนี้ส่งด้วยระบบอัตโนมัติกรุณาอย่าตอบกลับ (no reply)</b>`
        }

        const emailsend = await sendemail(mailOptions)

        if (emailsend.status !== 200) {
            throw new Error(emailsend.message)
        }

        let updaterequestheadertransaction;
        try {
            updaterequestheadertransaction = await sqldb.$transaction(async (transaction) => {
                const updateRecordRequestHeader = await transaction.x_REQUEST_OTHER_HEADER.update({
                    where: { DOC_ID: doc_id },
                    data: {
                        STAGE_FLOW: 1,
                        LOA_ID: loa_id,
                        IS_LOA: is_loa
                    }
                });


                return updateRecordRequestHeader
            })

        } catch (e: any) {
            console.error(e.message)
            return returnError(500, e.message, 500)
        }

        await publishWorkflowChange(doc_id, null)

        const repsonseData = {
            status: 200,
            message: `ส่งรายการคำขอสำเร็จ`
        }
        return NextResponse.json(repsonseData, { status: 200 })

    } catch (e: any) {
        const responseData = {
            status: 500,
            message: `Error : ${e.message ?? 'No error message'}`,
            data: []
        }

        return NextResponse.json(responseData, { status: 500 })
    }

}

const returnError = (status: number, message: string, httpStatus: number) => {
    const responseError = {
        status,
        message
    }
    return NextResponse.json(responseError, { status: httpStatus })
}