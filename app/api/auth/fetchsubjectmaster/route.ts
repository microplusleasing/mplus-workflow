import { sqldb } from "@/lib/sqldb";
import { NextResponse } from "next/server";

export const GET = async (): Promise<NextResponse> => {

    const subjectArray = await sqldb.x_SUBJECT_LOA.findMany()

    if (subjectArray.length === 0) {
        return NextResponse.json({ error: "No data found" }, { status: 404 })
    }

    return NextResponse.json(subjectArray, { status: 200 })

}