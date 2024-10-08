import { sqldb } from "@/lib/sqldb";
import { getSession } from "@/lib/session";
import { NextResponse } from "next/server";

export const POST = async (req: Request): Promise<NextResponse> => {
    try {

        const session = await getSession()

        if (!session) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 403 })
        }

        const loasubject = await sqldb.x_SUBJECT_LOA.findMany({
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

        const responseData = {
            status: 200,
            message: 'ดึงข้อมูลสำเร็จ',
            data: loasubject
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