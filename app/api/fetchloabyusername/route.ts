import { loa_getDbConnection } from "@/lib/loa-db";
import { obj_key_tolowercase } from "@/util/apiutility";
import { NextResponse } from "next/server";

export const GET = async (req: Request): Promise<NextResponse> => {

    try {

        let connectiondb = await loa_getDbConnection();

        if (!connectiondb.success) {
            const responseData = {
                status: 500,
                message: `Can't connect database : ${connectiondb.error}`,
                data: []
            };
            return NextResponse.json(responseData, { status: 500 });
        }

        let connection = connectiondb.data

        /* ... check query params ... */
        const url = new URL(req.url);
        const username = url.searchParams.get('username');

        if (!username) {
            const responseData = {
                status: 500,
                message: `missing parameter username`,
                data: []
            }

            return NextResponse.json(responseData, { status: 200 })
        }
        const account_id = `A01-${username}`
        console.log(`account_id : ${account_id}`)

        const queryresult = await connection.execute(
            `
            SELECT 
                *
            FROM
                MPLUS_TIMEA.TIMEA_REVIEWER_APPROVER_LIST
            WHERE
                ACCOUNT_ID = :account_id
            `, {
            account_id: account_id
        }, { outFormat: 4002 })

        if (queryresult.rows?.length == 0) {
            /*... no record query ... */
            const responseData = {
                status: 500,
                message: `ไม่พบข้อมูล`,
                data: []
            }

            return NextResponse.json(responseData, { status: 200 })
        }
        const lowerResdata = obj_key_tolowercase(queryresult.rows ? queryresult.rows[0] : {})
        const responseData = {
            status: 200,
            message: `success`,
            data: lowerResdata
        }

        return NextResponse.json(responseData, { status: 200 })

    } catch (e: any) {
        const responseData = {
            status: 500,
            message: `Error : ${e.message ?? 'No error message'}`,
            data: []
        }

        return NextResponse.json(responseData, { status: 200 })
    }
}