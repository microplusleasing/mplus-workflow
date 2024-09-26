import { NextResponse } from "next/server"

export const returnError = (status: number, message: string, httpStatus: number) => {
    const responseError = {
        status,
        message
    }
    return NextResponse.json(responseError, { status: httpStatus })
}