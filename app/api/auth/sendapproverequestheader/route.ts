import { NextResponse } from "next/server"
import { getSession } from "@/lib/session"
import { sqldb } from "@/lib/sqldb"
import { returnResponseData } from "@/lib/http"

export const POST = async (request: Request): Promise<NextResponse> => {
    try {

        const session = await getSession()

        if (!session) {
            // return NextResponse.json({ errror: 'Unauthorized' }, { status: 403 })
            return returnResponseData(403, 'Unauthorized', 403, [])
        }

        const body = await request.json()
        const { doc_id } = body

        if (!doc_id) {
            // return NextResponse.json({ error: 'ไม่พบค่า parameter doc_id' }, { status: 400 })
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
                            { REWORK_FLOW: 'desc' },
                            { STAGE_FLOW: 'desc' }
                        ],
                    take: 1, // get only recent comment
                    include: {
                        X_REQUEST_OTHER_DETAIL: true
                    }
                }
            }
        })

        if (!header) {
            // return NextResponse.json({ error: 'ไม่พบข้อมูล x_REQUEST_OTHER_HEADER จาก DOC_ID' }, { status: 400 })
            return returnResponseData(400, 'ไม่พบข้อมูล x_REQUEST_OTHER_HEADER จาก DOC_ID', 400, [])
        }

        if (!header.SUBJECT_ID) {
            // return NextResponse.json({ error: 'ไม่พบข้อมูล SUBJECT_ID จาก DOC_ID' }, { status: 400 })
            return returnResponseData(400, 'ไม่พบข้อมูล SUBJECT_ID จาก DOC_ID', 400, [])
        }

        if (!header.STAGE_FLOW) {
            // return NextResponse.json({ error: 'ไม่พบข้อมูล STAGE_FLOW จาก DOC_ID' }, { status: 400 })
            return returnResponseData(400, 'ไม่พบข้อมูล STAGE_FLOW จาก DOC_ID', 400, [])
        }

        if (header.IS_APPROVED) {
            // return NextResponse.json({ error: 'DOC_ID นี้ได้ผ่านการอนุมัติไปแล้ว ไม่สามารถอนุมัติซ้ำได้' }, { status: 400 })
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
            // return NextResponse.json({ error: 'ไม่พบข้อมูล LOA ใน STAGE นี้' }, { status: 400 })
            return returnResponseData(400, 'ไม่พบข้อมูล LOA ใน STAGE นี้', 400, [])
        }

        if (!(header.X_REQUEST_OTHER_DETAIL_COMMENT && header.X_REQUEST_OTHER_DETAIL_COMMENT.length > 0)) {
            // return NextResponse.json({ error: 'ไม่พบข้อมูล X_REQUEST_OTHER_DETAIL_COMMENT จาก DOC_ID' }, { status: 400 })
            return returnResponseData(400, 'ไม่พบข้อมูล X_REQUEST_OTHER_DETAIL_COMMENT จาก DOC_ID', 400, [])
        }

        if (header.STAGE_FLOW === 0) {
            // return NextResponse.json({ error: 'ไม่สามารถอนุมัติได้เนื่องจากไม่มี comment ใน STAGE นี้' }, { status: 400 })
            return returnResponseData(400, 'ไม่สามารถอนุมัติได้เนื่องจากไม่มี comment ใน STAGE นี้', 400, [])
        }

        if (header.X_REQUEST_OTHER_DETAIL_COMMENT[0].STAGE_FLOW !== header.STAGE_FLOW) {
            // return NextResponse.json({ error: 'ไม่สามารถอนุมัติได้เนื่องจากไม่มี comment ใน STAGE นี้' }, { status: 400 })
            return returnResponseData(400, 'ไม่สามารถอนุมัติได้เนื่องจากไม่มี comment ใน STAGE นี้', 400, [])
        }

        if (!loalist.some(loa => loa.LOA_ID === header.X_REQUEST_OTHER_DETAIL_COMMENT[0].UPD_USER)) {
            // return NextResponse.json({ error: 'ยังไม่มีการ comment จากผู้อนุมัติใน STAGE นี้' }, { status: 400 })
            return returnResponseData(400, 'ยังไม่มีการ comment จากผู้อนุมัติใน STAGE นี้', 400, [])
        }

        if (!loalist.some(loa => loa.LOA_ID === session.userdata.username)) {
            // return NextResponse.json({ error: 'ไม่มีสิทธิ์ในการอนุมัติใน STAGE นี้' }, { status: 400 })
            return returnResponseData(400, 'ไม่มีสิทธิ์ในการอนุมัติใน STAGE นี้', 400, [])
        }

        /* ... สร้างตัวแปร IS_LAST_LOA เก็บค่า boolean โดยเงื่อนไขเป็น x_REQEUST_OTHER_HEADER.STAGE_LOA ต้องเท่ากับ x_SUBJECT_LOA_LIST.LOA_STAGE ล่าสุด ... */
        const is_last_loa = header.STAGE_FLOW === loalist[0].LOA_STAGE
        const current_stage = header.STAGE_FLOW
        const rewokrk_id = header.X_REQUEST_OTHER_DETAIL_COMMENT[0].REWORK_ID
        /* ... อัพเดทข้อมูลใน x_REQUEST_OTHER_HEADER ... */
        const updateresult = await sqldb.$transaction(async (transaction) => {
            const updateheader = await transaction.x_REQUEST_OTHER_HEADER.update({
                where: { DOC_ID: doc_id },
                data: { STAGE_FLOW: current_stage + 1, IS_APPROVED: is_last_loa ?? null }
            })

            return [updateheader]
        })

        if (!updateresult) {
            // return NextResponse.json({ error: 'ไม่สามารถอัพเดทข้อมูลใน x_REQUEST_OTHER_HEADER ได้' }, { status: 500 })
            return returnResponseData(500, 'ไม่สามารถอัพเดทข้อมูลใน x_REQUEST_OTHER_HEADER ได้', 500, [])
        }

        // return NextResponse.json({ message: 'อนุมัติคำขอเรียบร้อย' }, { status: 200 })
        return returnResponseData(200, 'อนุมัติคำขอเรียบร้อย', 200, [])
    } catch (e: any) {
        // return NextResponse.json({ error: `ERROR: ${e.message ?? 'No error message'}` }, { status: 500 })
        return returnResponseData(500, `ERROR: ${e.message ?? 'No error message'}`, 500, [])
    }
}