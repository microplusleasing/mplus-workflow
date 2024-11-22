import { getSession } from "@/lib/session";
import { NextResponse } from "next/server";

/* ... fetchuserinfo ... */
export const GET = async (req: Request): Promise<NextResponse> => {
    const session = await getSession()

    if (!session) {
        const responseData = {
            status: 403,
            message: 'Unauthorized',
            data: []
        }
        return NextResponse.json(responseData, { status: 200 })
    }
    const userdata = session.userdata
    const responseData = {
        status: 200,
        message: 'Authorized',
        data: userdata
    }

    return NextResponse.json(responseData, { status: 200 })
}