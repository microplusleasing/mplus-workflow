import { NextResponse } from "next/server";
import { sqldb } from "@/lib/sqldb";
import { getSession } from "@/lib/session";
import { CreateLoaSubjectSchema } from "@/schemas";
import { getCurrentDateFromServer } from "@/lib/date-db";


/* ... createsubjectloalist ... */
export const POST = async (req: any): Promise<NextResponse> => {

    try {

        const session = await getSession()

        if (!session) {
            return returnResponse(false, `Unauthorized`, 403)
        }

        if (!session.userdata.username) {
            return returnResponse(false, `username not found (invalid session)`, 400)
        }

        const body = await req.json()

        const validatedField = CreateLoaSubjectSchema.safeParse(body)

        if (!validatedField.success) {
            return returnResponse(false, `invalid request format (CraeteLoaSubjectSchema)`, 400)
        }

        const {
            is_line_oa_field,
            subject_name_field,
            subject_loa_list_field
        } = validatedField.data

        if (!subject_name_field || subject_loa_list_field.length == 0) {
            return returnResponse(false, `missing subject_name_field, subject_loa_list_field parameter`, 400)
        }


        /* ... get max value of subject_id in x_SUBJECT_LOA ... */
        const maxSubject = await sqldb.x_SUBJECT_LOA.findFirst({
            orderBy: {
                SUBJECT_ID: `desc`,
            },
            select: {
                SUBJECT_ID: true
            }
        })

        let newSubjectId;
        if (maxSubject) {
            const numericId = parseInt(maxSubject.SUBJECT_ID, 10)
            newSubjectId = (numericId + 1).toString().padStart(3, '0')
        } else {
            newSubjectId = '001'
        }

        /* ... อัพเดท x_subject_loa (loa_count, updated_time) , และลบ x_subject_loa_list และสร้างใหม่ ... */
        let current_date = await getCurrentDateFromServer()

        if (!current_date) {
            return returnResponse(false, `ไม่สามารถดึงข้อมูลเวลาจาก server ได้`, 400)
        }

        const upd_user = session.userdata.username

        /* ... create x_SUBJECT_LOA, x_SUBJECT_LOA_LIST ... */
        /* ... (optional) may be update x_SUBJECT_LOA_TAIL later ... */

        const result_create = await sqldb.$transaction(async (transaction) => {

            const create_subject_loa = await transaction.x_SUBJECT_LOA.create({
                data: {
                    SUBJECT_ID: newSubjectId,
                    SUBJECT_NAME: subject_name_field,
                    LOA_COUNT: subject_loa_list_field.length,
                    UPD_USER: upd_user,
                    IS_ACTIVE: true,
                    CREATED_TIME: current_date,
                    UPDATED_TIME: current_date
                }
            })

            /* ... สร้างรายการ x_SUBJECT_LOA_LIST ... */
            const dataLoaListArray = subject_loa_list_field.map((item) => {
                return {
                    SUBJECT_ID: newSubjectId,
                    LOA_STAGE: item.loa_stage_field,
                    LOA_ID: item.loa_id_field,
                    UPD_USER: upd_user,
                    CREATED_TIME: current_date
                }
            })

            const create_subject_loa_list = await transaction.x_SUBJECT_LOA_LIST.createMany({ data: dataLoaListArray })

            return { create_subject_loa, create_subject_loa_list }
        })

        if (!result_create) {
            return returnResponse(false, `สร้างรายการประเภทคำขอไม่สำเร็จ`, 400)
        }

        if (
            !result_create.create_subject_loa || 
            !result_create.create_subject_loa_list
        ) {
            return returnResponse(false, `ข้อมูลในการสร้างรายการประเภทคำขอไม่ถูกต้องตามเงื่อนไข`, 400)
        }

        /* ... select loa and loa_list (x_SUBJECT_LOA , x_SUBJECT_LOA_LIST) ... */
        const loa = await sqldb.x_SUBJECT_LOA.findUnique({
            where: {
                SUBJECT_ID: newSubjectId
            },
            include: {
                X_SUBJECT_LOA_LIST: true
            }
        })

        if (!loa) {
            return returnResponse(false, `ไม่พบรายการคำขอที่สร้าง`, 400)
        }

        return returnResponse(true, `สร้างรายการสำเร็จ !`, 200)
    } catch (e: any) {
        return returnResponse(false, `Error (createsubjectloalist) : ${e.msessage ?? `No error message`}`, 400)
    }
}

const returnResponse = (
    create_status: boolean,
    message: string,
    status: number
) => {
    const responseData = {
        create_status: create_status,
        message: message,
    }

    return NextResponse.json(responseData, { status: status })
}