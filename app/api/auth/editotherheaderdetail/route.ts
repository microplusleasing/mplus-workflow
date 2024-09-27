import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { returnResponse } from "@/lib/http";

export async function POST(req: any): Promise<NextResponse> {
    try {
        let session = await getSession()

        if (!session) {
            return returnResponse(401, 'Unauthorized', 401)
        }

        /* ... api สำหรับการ update ข้อมูลในตาราง x_REQUEST_OTHER_DETAIL ... */

        return returnResponse(500, 'Not implemented', 500)

    } catch (e: any) {
        return returnResponse(500, e.message, 500)
    }
}