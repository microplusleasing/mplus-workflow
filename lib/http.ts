import { NextResponse } from "next/server"

export const returnResponse = (status: number, message: string, httpStatus: number) => {
    const responseMessage = {
        status,
        message
    }
    return NextResponse.json(responseMessage, { status: httpStatus })
}

export const returnResponseData = (status: number, message: string, httpStatus: number, data: any[]) => {
    const responseMessage = {
        status,
        message,
        data
    }
    return NextResponse.json(responseMessage, { status: httpStatus })
}