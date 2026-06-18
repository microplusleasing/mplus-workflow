import { NextResponse } from "next/server"
import { sqldb } from "@/lib/sqldb"
import * as z from "zod"
import { getSession } from "@/lib/session"
import { UpdateLoaSubjectSchema } from "@/schemas"
import { getCurrentDateFromServer } from "@/lib/date-db"
import { X_SUBJECT_LOA_LIST } from "@prisma/client"
import { IOracleUser, maporacleuser } from "@/lib/oracle-mapping"

/* ... updateloalist ... */
export const POST = async (req: any): Promise<NextResponse> => {

    try {

        const session = await getSession();

        if (!session) {
            return returnResponse(false, null, `Unauthorized`, 403)
        }

        const body = await req.json()

        const validatedField = UpdateLoaSubjectSchema.safeParse(body);

        if (!validatedField.success) {
            return returnResponse(false, null, `invalid request format : ${validatedField.error}`, 400)
        }

        const {
            subject_id_field,
            is_line_oa,
            subject_loa_list_field
        } = validatedField.data

        if (!subject_id_field) {
            return returnResponse(false, null, `ไม่พบ subject_id_field`, 400)
        }

        /* ... check permission for setting loa ... */

        const mssql_permission = process.env.MSSQL_PERMISSION === 'Y' ? true : false;

        if (mssql_permission) {
            const userpermission = await sqldb.x_SETTING_PERMISSION.findUnique({
                where: {
                    USER_LIST_ID: 'LOA_S_01',
                    PAGE_NAME: 'LOA_SETTING'
                },
                include: {
                    X_SETTING_USER_LIST: true
                }
            })

            if (!userpermission) {
                return returnResponse(false, null, `ไม่พบการกำหนดสิทธิ์ในการทำรายการ`, 400)
            }

            if (!userpermission.X_SETTING_USER_LIST) {
                return returnResponse(false, null, `ไม่พบรายการกำหนดสิทธิ์ผู้ใช้งานภายใต้หน้านี้`, 400)
            }

            const matchpermissionuser = userpermission.X_SETTING_USER_LIST.some((item) => item.USER_ID == session.userdata.username)
            const crud_perm = userpermission.X_SETTING_USER_LIST.find((item) => item.USER_ID == session.userdata.username)

            if (!matchpermissionuser) {
                return returnResponse(false, null, `username : ${session.userdata.username} ไม่มีการกำหนดค่าสิทธิ์ในการทำรายการในหน้านี้`, 400)
            }
            if (!crud_perm) {
                return returnResponse(false, null, `username : ${session.userdata.username} ไม่มีการกำหนดค่าสิทธิ์ในการทำรายการในหน้านี้`, 400)
            }

            if (!crud_perm.IS_UPDATE) {
                return returnResponse(false, null, `username : ${session.userdata.username} ไม่มีสิทธิ์ update`, 400)
            }
        }

        /*... ตรวจสอบว่าถ้ามีเคสรายการที่ยัง active อยู่ไม่อนุญาตให้ลบรายการ ... */

        const header = await sqldb.x_REQUEST_OTHER_HEADER.findMany({
            where: {
                SUBJECT_ID: subject_id_field,
                IS_ACTIVE: true,
                OR: [
                    { IS_APPROVED: null },
                    { IS_APPROVED: false }
                ]
            }
        })


        if (header.length !== 0) {
            return returnResponse(false, null, `ยังมีรายการคำขอที่ยัง Active อยู่ ไม่สามารถแก้ไขรายการได้`, 400)
        }

        /* ... อัพเดท x_subject_loa (loa_count, updated_time) , และลบ x_subject_loa_list และสร้างใหม่ ... */
        let current_date = await getCurrentDateFromServer()

        if (!current_date) {
            return returnResponse(false, null, `ไม่สามารถดึงข้อมูลเวลาจาก server ได้`, 400)
        }
        const result_update = await sqldb.$transaction(async (transaction) => {
            /*.... update x_SUBJECT_LOA .... */
            const update_loa = await transaction.x_SUBJECT_LOA.update({
                where: {
                    SUBJECT_ID: subject_id_field
                },
                data: {
                    LOA_COUNT: subject_loa_list_field.length,
                    UPDATED_TIME: current_date
                }
            })

            /* ... ลบรายการ x_SUBJECT_LOA_LIST ... */
            const delete_loa_list = await transaction.x_SUBJECT_LOA_LIST.deleteMany({
                where: {
                    SUBJECT_ID: subject_id_field
                }
            })

            /* ... สร้างรายการ x_SUBJECT_LOA_LIST ... */

            const dataLoaListArray = await Promise.all(
                subject_loa_list_field.map((item) => {
                    return {
                        SUBJECT_ID: item.subject_id,
                        LOA_STAGE: item.loa_stage_field,
                        LOA_ID: item.loa_id_field ?? null,
                        UPD_USER: session.userdata.username,
                        CREATED_TIME: current_date
                    }
                })
            )

            const create_loa_list = await transaction.x_SUBJECT_LOA_LIST.createMany({
                data: dataLoaListArray
            })

            return { update_loa, delete_loa_list, create_loa_list }

        })


        if (!result_update) {
            return returnResponse(false, null, `อัพเดทข้อมูลไม่สำเร็จ`, 400)
        }

        if (
            !result_update.update_loa ||
            !result_update.create_loa_list ||
            !result_update.delete_loa_list
        ) {
            return returnResponse(false, null, `ข้อมูลในการแก้ไขไม่ถูกต้องตามเงื่อนไข`, 400)
        }

        /* ... select loa list form database ... */
        const loa_list = await sqldb.x_SUBJECT_LOA_LIST.findMany({
            where: {
                SUBJECT_ID: subject_id_field
            }
        })

        const loa_list_mapuser = await maporacleuser(loa_list, "LOA_ID")

        if (!Array.isArray(loa_list_mapuser)) {
            return returnResponse(false, null, `ข้อมูลในการ map oracle user ไม่ตรง format`, 400)
        }

        /* ... finish ... */

        return returnResponse(true, loa_list_mapuser, `อัพเดทรายการสำเร็จ`, 200)
    } catch (e: any) {

        return returnResponse(false, null, `Error (updateloalist) : ${e.message ?? 'No error message'}`, 400)
    }

}

/* ... base return value ... */
const returnResponse = (
    update_status: boolean,
    data: (X_SUBJECT_LOA_LIST & { oracle_user: IOracleUser })[] | null,
    message: string,
    status: number
) => {
    const responseData = {
        update_status: update_status,
        message: message,
        listLoa: data
    }

    return NextResponse.json(responseData, { status: status })
}