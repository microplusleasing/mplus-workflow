import { sqldb } from "@/lib/sqldb";
import { NextResponse } from "next/server";

/* ... fetchsubjectmaster ... */

export const GET = async (): Promise<NextResponse> => {

    const subjectArray = await sqldb.x_SUBJECT_LOA.findMany({
        where: {
            IS_ACTIVE: true
        }
    })

    if (subjectArray.length === 0) {
        return NextResponse.json({ error: "No data found" }, { status: 404 })
    }

    return NextResponse.json(subjectArray, { status: 200 })

}