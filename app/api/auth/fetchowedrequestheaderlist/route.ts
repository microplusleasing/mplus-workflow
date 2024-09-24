import { NextResponse } from "next/server";
import { sqldb } from "@/lib/sqldb";
import { getSession } from "@/lib/session";
import { maporacleuser } from '@/lib/oracle-mapping';

export const POST = async (req: Request): Promise<NextResponse> => {

    const session = await getSession()

    const username = session?.userdata.username

    if (!username) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    /* ดึงข้อมูลจากฐานข้อมูล X_REQUEST_OTHER_HEADER */
    const requestOtherHeaderList = await sqldb.x_REQUEST_OTHER_HEADER.findMany({
        where: {
            REQUESTER: username,
            STAGE_FLOW: null,
            CANCEL_DATE: null
        },
        orderBy: {
            DOC_NO: 'desc'
        },
        include: {
            X_SUBJECT_LOA: {
                select: {
                    SUBJECT_NAME: true,
                }
            }
        }
    })

    // ex
    const addonfild = await maporacleuser(requestOtherHeaderList, 'REQUESTER')

    if (requestOtherHeaderList.length === 0) {
        return NextResponse.json({ error: 'No data found' }, { status: 404 })
    }

    return NextResponse.json(addonfild, { status: 200 })
}