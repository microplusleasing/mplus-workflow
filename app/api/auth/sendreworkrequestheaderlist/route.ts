import { returnResponseData } from "@/lib/http"
import { NextResponse } from "next/server"
import { getSession } from "@/lib/session"

export const POST = async (request: Request): Promise<NextResponse> => {

    try {

        const session = await getSession()

        if (!session) {
            returnResponseData(403, 'Unauthorized', 403, [])
        }

        const body = await request.json()
        const { doc_id } = body

        if (!doc_id) {
            return returnResponseData(400, 'No doc_id parameter found', 400, [])
        }

        return returnResponseData(200, 'Success', 200, [])
    } catch (e: any) {
        return returnResponseData(500, e.message, 500, [])
    }
}