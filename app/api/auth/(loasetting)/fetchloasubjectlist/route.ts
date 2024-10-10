import { sqldb } from "@/lib/sqldb";
import { getSession } from "@/lib/session";
import { NextResponse } from "next/server";
import { maporacleuser } from "@/lib/oracle-mapping";

export const POST = async (req: Request): Promise<NextResponse> => {
    try {

        const session = await getSession()

        if (!session) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 403 })
        }

        const loasubject = await sqldb.x_SUBJECT_LOA.findMany({
            include: {
                X_SUBJECT_LOA_LIST: true
            },
            orderBy: {
                SUBJECT_ID: 'asc'
            }
        })

        if (!loasubject) {
            const responsedata = {
                status: 404,
                message: 'No data found',
                data: []
            }

            return NextResponse.json(responsedata, { status: 404 })
        }

        /* ... ดึงข้อมูล username ของ loa ทั้งหมดโดย loa_id ไม่ซ้ำกัน ... */

        const loauserlist = await sqldb.x_SUBJECT_LOA_LIST.findMany({
            distinct: ['LOA_ID'],
            select: {
                LOA_ID: true
            }
        })

        /* ... maporacleuser to loauserlist ... */
        const loauserlistmap = await maporacleuser(loauserlist, 'LOA_ID')

        /* ... map oracle user ไปที่ loasubject.X_SUBJECT_LOA_LIST.LOA_ID ... */

        const loasubjectmaporacleuser = loasubject.map((item) => ({
            ...item,
            X_SUBJECT_LOA_LIST: item.X_SUBJECT_LOA_LIST.map((subitem) => {
              const foundUser = Array.isArray(loauserlistmap) 
                ? loauserlistmap.find((user) => user.LOA_ID === subitem.LOA_ID) 
                : undefined;
          
              return {
                ...subitem,
                oracle_user: foundUser ? foundUser.oracle_user : undefined // Assign oracle_user directly
              };
            })
          }));


        const responseData = {
            status: 200,
            message: 'ดึงข้อมูลสำเร็จ',
            data: loasubjectmaporacleuser
        }

        return NextResponse.json(responseData, { status: 200 })

    } catch (e: any) {
        const responseData = {
            status: 500,
            message: `Error : ${e.message ?? 'No error message'}`,
            data: []
        }

        return NextResponse.json(responseData, { status: 500 })
    }
}