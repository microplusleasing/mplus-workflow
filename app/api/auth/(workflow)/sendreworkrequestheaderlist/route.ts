import { publishWorkflowChange } from "@/lib/notification"
import { returnResponseData } from "@/lib/http"
import { NextResponse } from "next/server"
import { getSession } from "@/lib/session"
import { sqldb } from "@/lib/sqldb"
import { maporacleuser } from "@/lib/oracle-mapping"
import { IEmailcontext } from "@/interfaces/email/IEmailcontext"
import { sendemail } from "@/lib/email"

export const POST = async (request: Request): Promise<NextResponse> => {
    try {

        const session = await getSession()

        if (!session) {
            return returnResponseData(403, 'Unauthorized', 403, [])
        }

        const body = await request.json()
        const { doc_id } = body

        if (!doc_id) {
            return returnResponseData(400, 'ไม่พบค่า parameter doc_id', 400, [])
        }

        /* ... เช็คเงื่อนไขการRework ... */
        /* ... ตรวจสอบว่า DOC_ID นี้มีเงือนไขถูกต้องในการส่ง request หรือไม่ ... */
        const header = await sqldb.x_REQUEST_OTHER_HEADER.findUnique({
            where: {
                DOC_ID: doc_id
            },
            include: {
                X_REQUEST_OTHER_DETAIL_COMMENT: {
                    orderBy:
                        [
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
                    take: 1, // get only recent comment
                    include: {
                        X_REQUEST_OTHER_DETAIL: true
                    }
                }
            }
        })

        if (!header) {
            return returnResponseData(400, 'ไม่พบข้อมูล x_REQUEST_OTHER_HEADER จาก DOC_ID', 400, [])
        }

        if (!header.SUBJECT_ID) {
            return returnResponseData(400, 'ไม่พบข้อมูล SUBJECT_ID จาก DOC_ID', 400, [])
        }

        if (!header.STAGE_FLOW) {
            return returnResponseData(400, 'ไม่พบข้อมูล STAGE_FLOW จาก DOC_ID', 400, [])
        }

        if (header.IS_APPROVED) {
            return returnResponseData(400, 'DOC_ID นี้ได้ผ่านการ Rework ไปแล้ว ไม่สามารถ Rework ซ้ำได้', 400, [])
        }

        /* ... ดึงค่า LOA user ที่มีสิทธื์ในการ Rework ... */
        const loalist = await sqldb.x_SUBJECT_LOA_LIST.findMany({
            where: {
                SUBJECT_ID: header.SUBJECT_ID,
                LOA_STAGE: header.STAGE_FLOW
            }, orderBy: {
                LOA_STAGE: 'desc'
            }
        })

        if (!loalist || loalist.length === 0) {
            return returnResponseData(400, 'ไม่พบข้อมูล LOA ใน STAGE นี้', 400, [])
        }

        if (!(header.X_REQUEST_OTHER_DETAIL_COMMENT && header.X_REQUEST_OTHER_DETAIL_COMMENT.length > 0)) {
            return returnResponseData(400, 'ไม่พบข้อมูล X_REQUEST_OTHER_DETAIL_COMMENT จาก DOC_ID', 400, [])
        }

        if (header.STAGE_FLOW === 0) {
            return returnResponseData(400, 'ไม่สามารถ Reworkได้เนื่องจากไม่มี comment ใน STAGE นี้', 400, [])
        }

        if (header.X_REQUEST_OTHER_DETAIL_COMMENT[0].STAGE_FLOW !== header.STAGE_FLOW) {
            return returnResponseData(400, 'ไม่สามารถ Reworkได้เนื่องจากไม่มี comment ใน STAGE นี้', 400, [])
        }

        /* ... เช็คว่าเป็น line oa หรือไม่ แล้วถ้าเป็น user ตรงกับ loa_id ที่กำหนดหรือเปล่า ... */

        const isLineoa = header.STAGE_FLOW === 1 && (header.LOA_ID === session.userdata.username)

        if ((!loalist.some(loa => loa.LOA_ID === header.X_REQUEST_OTHER_DETAIL_COMMENT[0].UPD_USER)) && !isLineoa) {
            return returnResponseData(400, 'ยังไม่มีการ comment จากผู้Reworkใน STAGE นี้', 400, [])
        }

        if ((!loalist.some(loa => loa.LOA_ID === session.userdata.username)) && !isLineoa) {
            return returnResponseData(400, 'ไม่มีสิทธิ์ในการReworkใน STAGE นี้', 400, [])
        }

        /* ... ดึงค่า REWORK_ID จาก x_REQUEST_OTHER_DETAIL_COMMENT ... */
        const REWORK_ID = header.REWORK_ID ?? 0

        /* ... ดึงข้อมูลล่าสุดจาก x_REQUEST_OTHER_DETAIL_COMMENT 
        โดยมีเงื่อนไขคือ header.REWORK_ID === comment.REWORK_ID และค่า STAGE_FLOW ต้องมีค่ามากสุด ... */
        const lastcomment = await sqldb.x_REQUEST_OTHER_DETAIL_COMMENT.findFirst({
            where: {
                DOC_ID: doc_id,
                REWORK_ID: header.X_REQUEST_OTHER_DETAIL_COMMENT[0].REWORK_ID ?? null
            },
            orderBy: {
                STAGE_FLOW: 'desc'
            }
        })

        if (!lastcomment) {
            return returnResponseData(400, 'ไม่พบข้อมูล comment ล่าสุดจาก DOC_ID', 400, [])
        }

        if (loalist.every(loa => loa.LOA_ID !== lastcomment.UPD_USER)) {
            return returnResponseData(400, 'ไม่สามารถ Rework ได้เนื่องจากยังไม่มีการ comment จากผู้ Rework ใน STAGE นี้', 400, [])
        }

        /* ... ดึงค่า email ของ requester ... */

        const request_username = header.REQUESTER

        if (!request_username) {
            return returnResponseData(400, `ไม่พบ username (requester) ภายใต้ x_REQUEST_OTHER_HEADER`, 400, [])
        }

        const request_maporacle = await maporacleuser(header, `REQUESTER`)

        if (!request_maporacle) {
            return returnResponseData(400, `ไม่เจอข้อมูลในระบบ oracle`, 400, [])
        }

        if (Array.isArray(request_maporacle)) {
            return returnResponseData(400, `ข้อมูลในการ maporacleuser ผิดพลาด (type invalid)`, 400, [])
        }

        if (!request_maporacle.oracle_user.email) {
            return returnResponseData(400, `ไม่พบข้อมูล Email ของ user ในระบบ oracle`, 400, [])
        }

        const request_email = request_maporacle.oracle_user.email

        /* ... waiting send email flow (send email to requester when rework request) ... */
        /* ... send Email ... */
        const mailOptions: IEmailcontext = {
            to: request_email,
            subject: `Workflow คุณมีรายการคำขอ ${header.DOC_NO}`,
            text: `You have a new request for approval. Please check the system.`,
            html: `<b> คุณมีคำขอรอการพิจารณา ${header.DOC_NO} <br><br> อีเมลนี้ส่งด้วยระบบอัตโนมัติกรุณาอย่าตอบกลับ (no reply)</b>`
        }

        const emailsend = await sendemail(mailOptions)

        if (emailsend.status !== 200) {
            return returnResponseData(400, `ส่ง Email ไม่สำเร็จ : ${emailsend.message ?? `no error message`}`, 400, [])
        }

        /* ... อัพเดทข้อมูลใน x_REQUEST_OTHER_HEADER ... */
        const updateresult = await sqldb.$transaction(async (transaction) => {
            const updateheader = await transaction.x_REQUEST_OTHER_HEADER.update({
                where: { DOC_ID: doc_id },
                data: { STAGE_FLOW: null, REWORK_ID: REWORK_ID + 1 }
            })

            const updatecomment = await transaction.x_REQUEST_OTHER_DETAIL_COMMENT.update({
                where: { COMMENT_ID: lastcomment.COMMENT_ID },
                data: { IS_REWORK: true }
            })


            return { updateheader, updatecomment }
        });

        if (!updateresult || !updateresult.updateheader || !updateresult.updatecomment) {
            return returnResponseData(500, 'ไม่สามารถอัพเดทข้อมูลใน x_REQUEST_OTHER_HEADER หรือ x_REQUEST_OTHER_DETAIL_COMMENT ได้', 500, [])
        }

        await publishWorkflowChange(doc_id, header.STAGE_FLOW)

        return returnResponseData(200, 'Reworkคำขอเรียบร้อย', 200, [])
    } catch (e: any) {
        return returnResponseData(500, `ERROR: ${e.message ?? 'No error message'}`, 500, [])
    }
}
