import { getDbConnection } from "@/lib/db";
import { NextResponse } from "next/server";
import { array_key_tolowercase, obj_key_tolowercase } from "@/util/apiutility";
import { IResCheckoraclepermissionmenuidData } from "@/interfaces/apis/loa-setting/checkoraclepermissionmenuid/i-res-checkoraclepermissionmenuid";
import { getSession } from "@/lib/session";

/* Route Configuration */
export const dynamic = "force-dynamic"; // Ensure the route is treated as dynamic

/* ... checkoraclepermissionmenuid ... */
/* ...*** this api route is call API oracle database ***... */
export const GET = async (req: Request): Promise<NextResponse> => {

    try {        

        /* ... check paremerter username ...*/
        const url = new URL(req.url)

        const menuid = url.searchParams.get(`menuid`);

        /* ... check parameter menuid... */
        if (!menuid) {
            const responseData = {
                status: 500,
                message: `ไม่พบ parameter menuid`,
                data: []
            }

            return NextResponse.json(responseData, { status: 200 })
        }

        let session = await getSession()

        const username = session?.userdata.username


        let connectiondb = await getDbConnection();

        if (!connectiondb.success) {
            const responseData = {
                status: 500,
                message: `ไม่สามารถเชื่อมต่อ Database Oracle ได้`,
                data: []
            }

            return NextResponse.json(responseData, { status: 200 })
        }

        let connection = connectiondb.data

        const query_checkoraclepermission = await connection.execute(
            `
            SELECT 
                USER_NAME,
                MENU_ID,
                AU_OPEN,
                AU_EDIT,
                AU_DELE,
                AU_ADMIN,
                AU_PRN,
                AU_ADD,
                BR_CODE,
                UPD_USER,
                UPD_DATETIME 
            FROM
                BTW.X_MENU_CONTROL_U
            WHERE
                USER_NAME = :username
                AND MENU_ID = :menuid
            `, {
            username: username,
            menuid: menuid
        }, {
            outFormat: 4002
        })

        if (query_checkoraclepermission.rows?.length === 0) {
            const responseData = {
                status: 500,
                message: `ไม่พบรายการตามเมนูการกำหนดสิทธิ์ในระบบ oracle`,
                data: []
            }

            return NextResponse.json(responseData, { status: 200 })
        }

        if (query_checkoraclepermission.rows?.length !== 1) {
            const responseData = {
                status: 500,
                message: `ไม่สามารถกำหนดสิทธิ์ตามรายการใน Database ได้ ( rowsEffected : ${query_checkoraclepermission.rowsAffected ? query_checkoraclepermission.rowsAffected : '0'})`,
                data: []
            }

            return NextResponse.json(responseData, { status: 200 })
        }

        /* ... build return permission value ... */

        const lowerResData = obj_key_tolowercase(query_checkoraclepermission.rows ? query_checkoraclepermission.rows[0] : {}) as IResCheckoraclepermissionmenuidData

        const responseData = {
            status: 200,
            message: `เรียกดูข้อมูลสิทธิ์ของ user สำเร็จ !`,
            data: lowerResData
        }

        return NextResponse.json(responseData, { status: 200 })

    } catch (e: any) {
        const responseData = {
            status: 500,
            message: `ERROR : ${e.message ?? 'No error message'}`,
        }
        return NextResponse.json(responseData, { status: 200 })
    }
}