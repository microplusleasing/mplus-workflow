import { IReqdeletesubjectloa } from "@/interfaces/apis/loa-setting/deletesubjectloa/i-req-deletesubjectloa";
import { getSession } from "@/lib/session";
import { sqldb } from "@/lib/sqldb";
import { NextResponse } from "next/server";

/* ... deletesubjectloa ... */
export const POST = async (request: Request): Promise<NextResponse> => {
    try {

        const session = await getSession()

        if (!session) {
            return returnResponse(false, `Unauthorized`, 403)
        }

        if (!session.userdata.username) {
            return returnResponse(false, `username not found (invalid session)`, 400)
        }

        const body = await request.json()

        const { subject_id } = body as IReqdeletesubjectloa

        if (!subject_id) {
            return returnResponse(false, `ไม่พบ parameter subject_id`, 400)
        }

        /*... ตรวจสอบว่าถ้ามีเคสรายการที่ยัง active อยู่ไม่อนุญาตให้ลบรายการ ... */

        const header = await sqldb.x_REQUEST_OTHER_HEADER.findMany({
            where: {
                SUBJECT_ID: subject_id,
                OR: [
                    { IS_APPROVED: null },
                    { IS_APPROVED: false }
                ]
            }
        })

        console.log(`subject_id : ${subject_id}`)
        console.log(`header : ${JSON.stringify(header)}`)

        if (header.length !== 0) {
            return returnResponse(false, `ยังมีรายการคำขอที่ยัง Active อยู่ ไม่สามารถลบรายการได้`, 400)
        }

        /* ... delete x_SUBJECT_LOA ( update flag IS_ACTIVE === true) ... */

        const deleteSubjectLoa = await sqldb.x_SUBJECT_LOA.update({
            where: {
                SUBJECT_ID: subject_id
            },
            data: {
                IS_ACTIVE: false
            }
        })

        if (!deleteSubjectLoa) {
            return returnResponse(false, `ลบรายการคำขอไม่สำเร็จ !`, 400)
        }

        return returnResponse(true, `ลบรายการคำขอสำเร็จ !`, 200)
    } catch (e: any) {
        return returnResponse(false, `Error: (checkdeletesubjectloa) : ${e.message ?? `No error message`}`, 400)
    }
}


const returnResponse = (
    delete_status: boolean,
    message: string,
    status: number
) => {
    const responseData = {
        delete_status: delete_status,
        message: message,
    }

    return NextResponse.json(responseData, { status: status })
}