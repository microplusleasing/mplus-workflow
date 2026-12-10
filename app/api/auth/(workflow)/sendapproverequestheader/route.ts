import { publishWorkflowChange } from "@/lib/notification"
import { NextResponse } from "next/server"
import { getSession } from "@/lib/session"
import { sqldb } from "@/lib/sqldb"
import { returnResponseData } from "@/lib/http"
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

        /* ... เช็คเงื่อนไขการอนุมัติ ... */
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
            return returnResponseData(400, 'DOC_ID นี้ได้ผ่านการอนุมัติไปแล้ว ไม่สามารถอนุมัติซ้ำได้', 400, [])
        }

        /* ... ดึงค่า LOA user ที่มีสิทธื์ในการอนุมัติ ... */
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
            return returnResponseData(400, 'ไม่สามารถอนุมัติได้เนื่องจากไม่มี comment ใน STAGE นี้', 400, [])
        }

        if (header.X_REQUEST_OTHER_DETAIL_COMMENT[0].STAGE_FLOW !== header.STAGE_FLOW) {
            return returnResponseData(400, 'ไม่สามารถอนุมัติได้เนื่องจากไม่มี comment ใน STAGE นี้', 400, [])
        }

        /* ... เช็คว่าเป็น line oa หรือไม่ แล้วถ้าเป็น user ตรงกับ loa_id ที่กำหนดหรือเปล่า ... */

        const isLineOa = header?.STAGE_FLOW === 1 && (header.LOA_ID === session.userdata.username)

        if ((!loalist.some(loa => loa.LOA_ID === header.X_REQUEST_OTHER_DETAIL_COMMENT[0].UPD_USER)) && !isLineOa) {
            return returnResponseData(400, 'ยังไม่มีการ comment จากผู้อนุมัติใน STAGE นี้', 400, [])
        }

        if ((!loalist.some(loa => loa.LOA_ID === session.userdata.username)) && !isLineOa) {
            return returnResponseData(400, 'ไม่มีสิทธิ์ในการอนุมัติใน STAGE นี้', 400, [])
        }

        /* ... สร้างตัวแปร IS_LAST_LOA เก็บค่า boolean โดยเงื่อนไขเป็น x_REQEUST_OTHER_HEADER.STAGE_LOA ต้องเท่ากับ x_SUBJECT_LOA_LIST.LOA_STAGE ล่าสุด ... */
        const is_last_loa = header.STAGE_FLOW === header.STAGE_LOA
        const current_stage = header.STAGE_FLOW


        /* ... skip send email when last approver ... */

        /* ... check is onlyline oa in list ... */
        const isOnlyLineOA = (await sqldb.x_SUBJECT_LOA_LIST.findMany({where: {SUBJECT_ID: header.SUBJECT_ID}})).length ===  1 && isLineOa

        const isLastApprover = (((loalist[0].LOA_ID === session.userdata.username) && (loalist[0].LOA_STAGE === header.STAGE_LOA)) || isOnlyLineOA)

        if (!isLastApprover) {

            /* ... ดึงค่า email ของ approver ใน stage ถัดไป ... */
            /* ... ในกรณีนี้ยังไม่ได้ design ให้แต่ละ stage มี approver / reject หลายคน ให้ทำการส่ง email ไปยัง loa  ... */

            /* ... ดึงค่า LOA user ที่มีสิทธื์ในการอนุมัติ ... */
            const loa = await sqldb.x_SUBJECT_LOA_LIST.findUnique({
                where: {
                    SUBJECT_ID_LOA_STAGE: {
                        SUBJECT_ID: header.SUBJECT_ID,
                        LOA_STAGE: header.STAGE_FLOW + 1
                    }
                }
            })

            if (!loa) {

                /* เช็คว่ามีการกำหนด loa ที่ฝั่ง oracle (TIMEA) ไหม ... */
                console.log(`trigger loa !`)
                return returnResponseData(400, `ไม่เจอข้อมูลของ approver ใน stage ถัดไป`, 400, [])

            }

            const loa_maporacle = await maporacleuser(loa, `LOA_ID`)

            if (!loa_maporacle) {
                return returnResponseData(400, `ไม่เจอข้อมูล LOA_ID ในระบบ oracle`, 400, [])
            }

            if (Array.isArray(loa_maporacle)) {
                return returnResponseData(400, `ข้อมูลในการ maporacleuser (loa) ผิดพลาด (type invalid)`, 400, [])
            }

            if (!loa_maporacle.oracle_user.email) {
                return returnResponseData(400, `ไม่พบข้อมูล Email ของ user ในระบบ oracle`, 400, [])
            }

            const loa_email = loa_maporacle.oracle_user.email

            /* ... waiting send email flow ... */
            /* ... send Email ... */
            const mailOptions: IEmailcontext = {
                to: loa_email,
                subject: `Workflow คุณมีรายการคำขอ ${header.DOC_NO}`,
                text: `You have a new request for approval. Please check the system.`,
                html: `<b> คุณมีคำขอรอการพิจารณา ${header.DOC_NO} <br><br> อีเมลนี้ส่งด้วยระบบอัตโนมัติกรุณาอย่าตอบกลับ (no reply)</b>`
            }

            const emailsendtoapprover = await sendemail(mailOptions)

            if (emailsendtoapprover.status !== 200) {
                return returnResponseData(400, `ส่ง Email ไปยัง approver ไม่สำเร็จ : ${emailsendtoapprover.message ?? `no error message`}`, 400, [])
            }

        } else {
            /* ... send email to request if is_last_loa === true (requirement add at 31/10/2024) ... */

            const header_maporacle = await maporacleuser(header, `REQUESTER`)

            if (!header_maporacle) {
                return returnResponseData(400, `ไม่เจอข้อมูล REQEUSTER ในระบบ oracle`, 400, [])
            }

            if (Array.isArray(header_maporacle)) {
                return returnResponseData(400, `ข้อมูลในการ maporacleuser (header) ผิดพลาด (type invalid)`, 400, [])
            }

            if (!header_maporacle.oracle_user.email) {
                return returnResponseData(400, `ไม่พบข้อมูล Email ของ user ในระบบ oracle`, 400, [])
            }

            const requester_email = header_maporacle.oracle_user.email

            const mailtorequesterOptions: IEmailcontext = {
                to: requester_email,
                subject: `Workflow รายการคำขอ ${header.DOC_NO} ได้รับการอนุมัติเรียบร้อยแล้ว`,
                text: `Workflow รายการคำขอ ${header.DOC_NO} ได้รับการอนุมัติเรียบร้อยแล้ว`,
                html: `<b> Workflow รายการคำขอ ${header.DOC_NO} ได้รับการอนุมัติเรียบร้อยแล้ว <br><br> อีเมลนี้ส่งด้วยระบบอัตโนมัติกรุณาอย่าตอบกลับ (no reply)</b>`
            }

            const emailsendtorequester = await sendemail(mailtorequesterOptions)

            if (emailsendtorequester.status !== 200) {
                return returnResponseData(400, `ส่ง Email ไปยัง requester ไม่สำเร็จ : ${emailsendtorequester.message ?? `no error message`}`, 400, [])
            }
        }

        /* ... อัพเดทข้อมูลใน x_REQUEST_OTHER_HEADER ... */
        const updateresult = await sqldb.$transaction(async (transaction) => {
            const updateheader = await transaction.x_REQUEST_OTHER_HEADER.update({
                where: { DOC_ID: doc_id },
                data: {
                    STAGE_FLOW: is_last_loa ? current_stage : current_stage + 1,
                    IS_APPROVED: is_last_loa ? true : null
                }
            })

            return [updateheader]
        })



        if (!updateresult) {
            return returnResponseData(500, 'ไม่สามารถอัพเดทข้อมูลใน x_REQUEST_OTHER_HEADER ได้', 500, [])
        }

        await publishWorkflowChange(doc_id, current_stage)

        return returnResponseData(200, 'อนุมัติคำขอเรียบร้อย', 200, [])
    } catch (e: any) {
        return returnResponseData(500, `ERROR: ${e.message ?? 'No error message'}`, 500, [])
    }
}
