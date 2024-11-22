import { sqldb } from "@/lib/sqldb";
import { getSession } from "@/lib/session";
import { NextResponse } from "next/server";
import { maporacleuser } from "@/lib/oracle-mapping";
import { IReqfetchloasubjectlist } from "@/interfaces/apis/loa-setting/fetchloasubjectlist/i-req-fetchloasubjectlist";


/* ... fetchloasubjectlist ... */

export const dynamic = "force-dynamic"; // Ensure the route is treated as dynamic

export const POST = async (req: Request): Promise<NextResponse> => {
    try {

        const session = await getSession()

        if (!session) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 403 })
        }

        const body = await req.json() as IReqfetchloasubjectlist

        const { page_no, page_size } = body

        if (!page_no || !page_size) {
            const responseData = {
                status: 400,
                message: 'missing parameter page_no, page_size',
                data: []
            }
            return NextResponse.json(responseData, { status: 400 })
        }

        const loasubject = await sqldb.x_SUBJECT_LOA.findMany({
            where: {
                IS_ACTIVE: true
            },
            take: page_size,
            skip: page_size * (page_no - 1),
            include: {
                X_SUBJECT_LOA_LIST: true
            },
            orderBy: {
                SUBJECT_ID: 'asc'
            }
        })

        // Get total number of rows (rowcount)
        const rowcount = await sqldb.x_SUBJECT_LOA.count({where: {IS_ACTIVE: true}});

        // Calculate the total number of pages (pagecount)
        const pagecount = Math.ceil(rowcount / page_size);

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
            data: {
                data: loasubjectmaporacleuser,
                pagesize: page_size,
                currentpage: page_no,
                rowcount: rowcount,
                pagecount: pagecount,
            }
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