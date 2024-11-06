import { getDbConnection } from "@/lib/db"
import { maporacleuserArray } from "@/lib/oracle-mapping";
import { sqldb } from "@/lib/sqldb";
import { NextResponse } from "next/server"

export const GET = async (req: Request): Promise<NextResponse> => {

    let connectiondb = await getDbConnection();

    if (!connectiondb.success) {
        const responseData = {
            status: 500,
            message: `Can't connect database : ${connectiondb.error}`,
            data: []
        };
        return NextResponse.json(responseData, { status: 500 });
    }

    let connection = connectiondb.data

    const oracleuserdetail = await connection.execute(
        `
            SELECT
                *
            FROM
                USERS
            WHERE
                USERNAME = '10654004'

        `)

    if (oracleuserdetail.rows?.length === 0) {
        return NextResponse.json({ data: `Not found user` }, { status: 200 })
    }

    /*.... mssql ... */


    const header = await sqldb.x_REQUEST_OTHER_HEADER.findUnique({
        where: {
            DOC_NO: 'RQ202410000005'
        }
    })

    if (!header) {
        return NextResponse.json({ data: `Not found x_REQUEST_OTHER_HEADER record` }, { status: 200 })
    }

    /* ... try maporacleuserArray ... */

    const map_oracle_header = await maporacleuserArray(header, [
        { obj_name: 'usermap1', fieldname: 'REQUESTER' },
        { obj_name: 'usermap2', fieldname: 'LOA_ID'},
        { obj_name: 'testobj', fieldname: 'LOA_ID'}
    ])

    if (Array.isArray(map_oracle_header)) {
        return NextResponse.json({ data: `header is array`})
    }

    console.log(`usermap1`, map_oracle_header.usermap1)
    console.log(`usermap2`, map_oracle_header.usermap2)
    console.log(`testobj`, map_oracle_header.testobj)    


    return NextResponse.json(map_oracle_header, { status: 200})

    return NextResponse.json(header, { status: 200 })

    return NextResponse.json(oracleuserdetail.rows, { status: 200 })



}