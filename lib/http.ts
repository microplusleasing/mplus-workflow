import { NextResponse } from "next/server"

export const returnResponse = (status: number, message: string, httpStatus: number) => {
    const responseMessage = {
        status,
        message
    }
    return NextResponse.json(responseMessage, { status: httpStatus })
}