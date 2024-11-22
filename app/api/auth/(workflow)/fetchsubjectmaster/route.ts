import { sqldb } from "@/lib/sqldb";
import { NextResponse } from "next/server";

/* Route Configuration */
export const dynamic = "force-dynamic"; // Ensure the route is treated as dynamic

/* GET Handler */
export const GET = async (): Promise<NextResponse> => {
    const subjectArray = await sqldb.x_SUBJECT_LOA.findMany({
        where: {
            IS_ACTIVE: true,
        },
    });

    if (subjectArray.length === 0) {
        return NextResponse.json({ error: "No data found" }, { status: 404 });
    }

    return NextResponse.json(subjectArray, {
        status: 200,
        headers: {
            "Cache-Control": "no-store", // Disable caching
        },
    });
};